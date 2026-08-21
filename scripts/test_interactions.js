#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const navSource = fs.readFileSync(path.join(root, 'nav.js'), 'utf8');
const ringSource = fs.readFileSync(path.join(root, 'ring.html'), 'utf8');
const signalSource = fs.readFileSync(path.join(root, 'signal.html'), 'utf8');

function extractFunction(source, name) {
    const normalStart = source.indexOf(`function ${name}(`);
    const asyncStart = source.indexOf(`async function ${name}(`);
    const start = asyncStart === -1 ? normalStart : asyncStart;
    assert.notEqual(start, -1, `missing function ${name}`);
    const bodyStart = source.indexOf('{', start);
    let depth = 0;
    for (let index = bodyStart; index < source.length; index++) {
        if (source[index] === '{') depth++;
        if (source[index] === '}' && --depth === 0) return source.slice(start, index + 1);
    }
    throw new Error(`unterminated function ${name}`);
}

for (const [pathname, expected] of [
    ['/babylon-redux', 'index.html'],
    ['/babylon-redux/', 'index.html'],
    ['/babylon-redux/ring.html', 'ring.html']
]) {
    const context = { window: { location: { pathname } } };
    vm.createContext(context);
    vm.runInContext(extractFunction(navSource, 'currentFile'), context);
    assert.equal(context.currentFile(), expected);
}
assert.match(navSource, /!host\.contains\(e\.target\)/);
assert.doesNotMatch(navSource, /closest\('\.nav'\)/);

const ringContext = {};
vm.createContext(ringContext);
vm.runInContext([
    extractFunction(ringSource, 'normalizeCoordinates'),
    extractFunction(ringSource, 'indexForPercent')
].join('\n'), ringContext);

const bounds = { left: 100, top: 200, width: 400, height: 200 };
assert.deepEqual(
    { ...ringContext.normalizeCoordinates(100, 200, bounds) },
    { xPercent: 0, yPercent: 0 }
);
assert.deepEqual(
    { ...ringContext.normalizeCoordinates(300, 300, bounds) },
    { xPercent: 0.5, yPercent: 0.5 }
);
assert.deepEqual(
    { ...ringContext.normalizeCoordinates(500, 400, bounds) },
    { xPercent: 1, yPercent: 1 }
);
assert.deepEqual(
    { ...ringContext.normalizeCoordinates(-50, 900, bounds) },
    { xPercent: 0, yPercent: 1 }
);
assert.equal(ringContext.indexForPercent(0, 29), 0);
assert.equal(ringContext.indexForPercent(1, 29), 28);
assert.equal(ringContext.indexForPercent(0, 8), 0);
assert.equal(ringContext.indexForPercent(1, 8), 7);

const navigationBlock = ringSource.slice(
    ringSource.indexOf('MoodRing.Navigation ='),
    ringSource.indexOf('// Initialize all modules')
);
assert.equal((navigationBlock.match(/interactionArea\.addEventListener\('click'/g) || []).length, 1);
assert.equal((navigationBlock.match(/document\.addEventListener\('click'/g) || []).length, 0);
assert.match(ringSource, /MoodRing\.Poetry\.init\(\)/);
const trackingBlock = ringSource.slice(
    ringSource.indexOf('MoodRing.Tracking ='),
    ringSource.indexOf('MoodRing.Navigation =')
);
assert.doesNotMatch(trackingBlock, /activePoem/);

const timingSource = signalSource.match(/const MORSE_TIMING = \{[\s\S]*?\n\};/)[0];
const codeSource = signalSource.match(/const MORSE_CODE = \{[\s\S]*?\n\};/)[0];
const signalContext = {};
vm.createContext(signalContext);
vm.runInContext([
    timingSource.replace('const MORSE_TIMING', 'var MORSE_TIMING'),
    codeSource.replace('const MORSE_CODE', 'var MORSE_CODE'),
    extractFunction(signalSource, 'textToMorse'),
    extractFunction(signalSource, 'playMorseOnce')
].join('\n'), signalContext);

assert.equal(signalContext.textToMorse('A B'), '.- / -...');

(async () => {
    const pauses = [];
    const star = { morseInterval: true, style: {} };
    await signalContext.playMorseOnce(star, '.- -... / -.-.', async duration => pauses.push(duration));
    assert.deepEqual(pauses, [
        200, 200, 600, 600,
        600, 200, 200, 200, 200, 200, 200,
        1400,
        600, 200, 200, 200, 600, 200, 200
    ]);

    const stoppedPauses = [];
    const stoppedStar = { morseInterval: true, style: {} };
    await signalContext.playMorseOnce(stoppedStar, '... --- ...', async duration => {
        stoppedPauses.push(duration);
        stoppedStar.morseInterval = false;
    });
    assert.equal(stoppedPauses.length, 1, 'stopping exits the active animation pass');
    console.log('Interaction behavior tests passed.');
})().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
