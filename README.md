# README.md
---
This project transforms Jorge Luis Borges' "Library of Babel" into an interactive collection of webtexts, combinatorial tools, and algorithmic compositions. Each project leverages both literary devices and algorithmic schemes to remix passages from the story into experimental works of electronic literature. 

Bridging creative writing with forms of algorithmic play, **Babylon Redux** draws inspiration from the literary experiments of Oulipo, the stochastic poetics of Johanna Drucker, and the "uncreative writing" of Kenneth Goldsmith and other practitioners of electronic literature. From these influences, these works explore how computational and literary frameworks can together make creative writing more interactive, engaging, and adaptable to digital environs.

## Links
- [Homepage](https://zmuhls.github.io/babylon-redux)
- [Mood Ring](https://zmuhls.github.io/babylon-redux/ring.html)
- [Star Signal](https://zmuhls.github.io/babylon-redux/signal.html)
- [Tower Fragments](https://zmuhls.github.io/babylon-redux/fragments.html)
- [Index Loop](https://zmuhls.github.io/babylon-redux/loop.html)
- [Cipher Text](https://zmuhls.github.io/babylon-redux/cipher.html)

## Experimental Webtexts

- **Mood Ring**: A dynamic poem generator that restyles lines of verse based on cursor position, looping over nonlinear versions of a decade-old personal poem. [Try it](https://zmuhls.github.io/babylon-redux/ring.html)
- **Star Signal**: Encodes The Library of Babel passages in Morse code, displayed in a Fibonacci spiral of animated stars. [Try it](https://zmuhls.github.io/babylon-redux/signal.html)
- **Tower Fragments**: Selects and filters passages from The Library of Babel into philosophical, literary, or descriptive categories using a weighted probability distribution. [Try it](https://zmuhls.github.io/babylon-redux/fragments.html)
- **Index Loop**: A 26-word index of Borgesian terms interwoven with AI-generated neologisms, shifting alphabetically at the rhythm of a heartbeat. [Try it](https://zmuhls.github.io/babylon-redux/loop.html)
- **Cipher Text**: Encrypts The Library of Babel using classical ciphers, displayed as interactive blocks containing a coded message from the future. [Try it](https://zmuhls.github.io/babylon-redux/cipher.html)

## Quick Start
1. Open index.html in any modern browser
2. Navigate between experiments via the floating menu
3. Pure HTML/CSS/JS – no build process or dependencies required

## Project Structure
- **`styles.css`** – the shared design system (color/typography/spacing/radius/shadow tokens in `:root`, plus components and per-webtext sections).
- **`nav.js`** – single source of truth for the site header. Each page includes an empty `<header class="header" data-nav></header>` placeholder and `<script src="nav.js" defer></script>`; the script renders the nav, marks the current page, and wires the dropdown/keyboard menu. Edit navigation in one place here rather than per page.
- **`*.html`** – one webtext per page. Page-specific styles live in a `<style>` block in that page's `<head>`; page-specific behavior in a `<script>` at the end of the body.
- No build step is required to develop or deploy. Optional, contributor-only formatting/linting can be run on demand (e.g. `npx prettier --write .`, `npx stylelint "**/*.css"`); these are never part of the GitHub Pages deploy.

## Sources & Inspiration
- The Library of Babel: [Jonathan Basile's digital adaptation](https://libraryofbabel.info)
- Full Text of Borges' The Library of Babel
-  Oulipo Constraints: combinatoriality, N+7 substitutions, lipograms, the Graeco-Latin bisquares in Life: A User's Manual, and more
- Johanna Drucker: Theories of stochastic poetics and emergent meaning

## Technical Notes

I used several code-based LLMs to generate and fine-tune these projects including ChatGPT-3.5/4o, Claude-3.5 Sonnet, and company. I would often generate first drafts in a chatbot conversation, then moved the code to Visual Code Studio to refine it by hand and with Colab versions of ChatGPT-4o.

## License

GNU General Public License v3.0

**Presented at MLA 2025**: "[Prompt Engineering as Rhetoric, Literary Criticism, & Creative Writing](https://mla.confex.com/mla/2025/meetingapp.cgi/Session/20998)."
