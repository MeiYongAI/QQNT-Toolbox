'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const rendererSource = fs.readFileSync(
    path.join(__dirname, '..', 'src', 'renderer.js'),
    'utf8'
);

const applyFn = rendererSource.slice(
    rendererSource.indexOf('function applyInterfaceTweaks()'),
    rendererSource.indexOf('function scheduleInterfaceTweaksRefresh()')
);

test('topbar padding-right is only applied for short efficiency-view title bars', () => {
    assert.match(applyFn, /topbarContent\.offsetHeight\s*<=\s*64/);
    assert.match(applyFn, /removeProperty\(['"]padding-right['"]\)/);
    assert.doesNotMatch(
        applyFn,
        /if \(controlWidth\) \{\s*document\.querySelector\(['"]\.topbar\.container-topbar \.topbar-content['"]\)\?\.style\.setProperty\(['"]padding-right['"]/
    );
});

test('efficiency-view padding still uses window-control-area width', () => {
    assert.match(applyFn, /window-control-area/);
    assert.match(applyFn, /controlWidth\s*-\s*10/);
});
