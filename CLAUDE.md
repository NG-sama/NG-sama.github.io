# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is a GitHub Pages personal site repository (`NG-sama.github.io`): a single-page landing page that says what the owner builds, shows 2 selected projects, and links to the owner's other properties (Substack, LinkedIn, Medium, GitHub, Luma). Plain HTML/CSS/JS, no framework, no build system.

Every load shows a random theme. There is no default theme. The 2 pixel themes are never part of the random pick: a visitor must choose them in the theme menu. A choice lasts until the next load.

## Files

- `index.html`: one set of markup and copy for all themes.
- `theme.js`: the theme list and the random pick. It runs in `<head>`, before first paint, and requests only the stylesheet of the picked theme. `random: false` keeps a theme out of the random pick.
- `styles.css`: shared base and the theme picker. `themes/<name>.css`: one look each, scoped to `html[data-theme="<name>"]`.
- `script.js`: theme switching (it loads the next stylesheet before it changes `data-theme`), and the effects for `noir` and `nomad`.
- `assets/social-card.png`: the 1200x630 link preview. The page does not load it. If the tagline changes, make it again.
- `lib/`: curtain transition, globe, chrome. `lib/paper-shaders/` is a copy of `@paper-design/shaders` 0.0.78 (Apache-2.0). Do not edit it.

The looks come from the sibling repo `magpie-css-ui` (`styles/` and `modules/`).

To add a theme: add it to `theme.js` (`sheet` is the file name in `themes/`, without `.css`), add `themes/<sheet>.css` with the `--ui-*` values for the picker, add a menu button in `index.html`, and add a `.swatch` rule in `styles.css`. Do not link the sheet in `index.html`: `theme.js` loads it. Keep swatch colors in `styles.css`, because the other theme sheets are not loaded when the menu opens.

Without JavaScript, the page shows `aurora-night`: the `data-theme` on `<html>` and the `<noscript>` link in `index.html` set it. `theme.js` must stay after `styles.css`, because the theme sheet must come later in the cascade.

## Getting Started

No build tools or dependencies. Run `python3 -m http.server 8000` and open `http://localhost:8000/`. GitHub Pages serves `index.html` from the repo root.
