#!/usr/bin/env python3
"""Validate the dependency-free Babylon Redux static site."""

from __future__ import annotations

from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit


ROOT = Path(__file__).resolve().parents[1]
SITE_PREFIX = "/babylon-redux"


class PageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.references: list[tuple[str, str]] = []
        self.has_nav_host = False
        self.has_nav_script = False

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        if tag == "header" and "data-nav" in values:
            self.has_nav_host = True
        if tag == "script" and values.get("src") == "nav.js":
            self.has_nav_script = True
        for attribute in ("href", "src"):
            value = values.get(attribute)
            if value:
                self.references.append((attribute, value))


def local_target(page: Path, reference: str) -> Path | None:
    parsed = urlsplit(reference)
    if parsed.scheme or parsed.netloc or not parsed.path:
        return None

    raw_path = unquote(parsed.path)
    if raw_path in (SITE_PREFIX, f"{SITE_PREFIX}/"):
        return ROOT / "index.html"
    if raw_path.startswith(f"{SITE_PREFIX}/"):
        raw_path = raw_path[len(SITE_PREFIX) + 1 :]
        candidate = ROOT / (raw_path or "index.html")
    elif raw_path.startswith("/"):
        raise ValueError("absolute path is outside /babylon-redux")
    else:
        candidate = page.parent / raw_path

    resolved = candidate.resolve()
    if resolved != ROOT and ROOT not in resolved.parents:
        raise ValueError("path escapes the repository")
    if raw_path.endswith("/"):
        resolved /= "index.html"
    return resolved


def main() -> int:
    errors: list[str] = []
    pages = sorted(ROOT.glob("*.html"))
    if not pages:
        errors.append("no root HTML files found")

    for page in pages:
        parser = PageParser()
        try:
            parser.feed(page.read_text(encoding="utf-8"))
        except Exception as exc:
            errors.append(f"{page.name}: HTML parse failed: {exc}")
            continue

        if not parser.has_nav_host:
            errors.append(f"{page.name}: missing shared data-nav header host")
        if not parser.has_nav_script:
            errors.append(f"{page.name}: missing nav.js script")

        for attribute, reference in parser.references:
            try:
                target = local_target(page, reference)
            except ValueError as exc:
                errors.append(f"{page.name}: {attribute}={reference!r}: {exc}")
                continue
            if target is not None and not target.exists():
                errors.append(f"{page.name}: {attribute}={reference!r}: target does not exist")

    if errors:
        print("Static validation failed:")
        for error in errors:
            print(f"- {error}")
        return 1

    print(f"Static validation passed for {len(pages)} root HTML files.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
