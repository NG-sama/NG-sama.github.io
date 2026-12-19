# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

This is a GitHub Pages personal site repository (`NG-sama.github.io`): a single-page landing page that links to the owner's other properties (Substack, LinkedIn, Medium, GitHub, Luma). Plain HTML/CSS/JS, no framework, no build system.

Every load shows a random theme. There is no default theme. The 2 pixel themes are never part of the random pick: a visitor must choose them in the theme menu. A choice lasts until the next load.

## Files

- `index.html`: one set of markup and copy for all themes.
- `theme.js`: the theme list and the random pick. It runs in `<head>`, before first paint. `random: false` keeps a theme out of the random pick.
- `styles.css`: shared base and the theme picker. `themes/<name>.css`: one look each, scoped to `html[data-theme="<name>"]`.
- `script.js`: theme switching, and the effects for `noir` and `nomad`.
- `lib/`: curtain transition, globe, chrome. `lib/paper-shaders/` is a copy of `@paper-design/shaders` 0.0.78 (Apache-2.0). Do not edit it.

The looks come from the sibling repo `magpie-css-ui` (`styles/` and `modules/`).

To add a theme: add it to `theme.js`, add `themes/<name>.css` with the `--ui-*` values for the picker, link it in `index.html`, and add a menu button and a `.swatch` rule.

## Getting Started

No build tools or dependencies. Run `python3 -m http.server 8000` and open `http://localhost:8000/`. GitHub Pages serves `index.html` from the repo root.
