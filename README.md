# NG-sama.github.io

```
▓▓▓ SYSTEM ONLINE ▓▓▓
> loading nikhilgnanavel.exe ...
```

My landing page: what I build, 2 projects you can open and run, and where else to find me.

**Live:** [ng-sama.github.io](https://ng-sama.github.io/)

It is one page of plain HTML, CSS and JavaScript. There is no framework, no build step and nothing to install.

## Themes

The page has 8 themes, and every load picks one at random. The markup and the words stay the same.

```
[x] Aurora Day   [x] Aurora Night   [x] Noir Glass
[x] Loud Poster  [x] Colour Chapters  [x] Travel Nomad
[ ] Pixel Light  [ ] Pixel Dark     <- not in the random pick. Choose them in the menu.
```

- `theme.js` picks the theme before the first paint and requests only that theme's stylesheet.
- The buttons at the top right shuffle the theme or open the full menu. A choice lasts until the next load.
- `styles.css` holds what all themes share. Each look is in `themes/`.
- Without JavaScript, the page shows Aurora Night.
- If your system asks for reduced motion, the floating and drifting decoration holds still.

The trade-off: any change to the page needs a check in all 8 themes, on a phone and on a wide screen.

## Run it

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000/>, then press any link to continue →

## Credits

`lib/paper-shaders/` is a copy of [Paper Shaders](https://github.com/paper-design/shaders) under Apache-2.0. Its licence is in that folder.
