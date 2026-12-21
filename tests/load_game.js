/*
 * Shared loader for headless tests: returns the game JS as one string,
 * whether it lives inline in assets/index.html or in assets/js/*.js
 * referenced via <script src>. Src files and inline blocks are read in
 * document order, so partial modularizations load correctly too.
 *
 * Run from flappy/: const { loadGameScript } = require('./load_game.js')
 */
'use strict';

const fs = require('fs');
const path = require('path');

function loadGameScript(root) {
  const htmlPath = path.join(root, 'assets', 'index.html');
  const html = fs.readFileSync(htmlPath, 'utf8');
  const tags = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
  if (tags.length === 0) throw new Error('No <script> found in index.html');
  const parts = [];
  for (const tag of tags) {
    const src = /(?:^|\s)src="([^"]+)"/.exec(tag[1] || '');
    if (src) {
      parts.push(fs.readFileSync(path.join(root, 'assets', src[1]), 'utf8'));
    } else {
      parts.push(tag[2]);
    }
  }
  return parts.join('\n');
}

module.exports = { loadGameScript };
