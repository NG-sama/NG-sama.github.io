// Runs in <head>, before first paint. Picks a random theme on every load.
// Only the picked theme's stylesheet is requested. script.js loads others on a switch.
// The pixel themes have random: false, so only a visitor can choose them.
window.SiteTheme = (function () {
  var F = 'https://fonts.googleapis.com/css2?display=swap&family=';
  var INTER = { href: F + 'Inter:wght@400;500;600;700', face: '700 1em Inter' };
  var PIXEL = { href: F + 'Press+Start+2P&family=VT323', face: '1em "Press Start 2P"' };
  var THEMES = {
    'aurora-day': { sheet: 'aurora', random: true, color: '#eef2fb', curtain: '#8ec5ff', font: INTER },
    'aurora-night': { sheet: 'aurora', random: true, color: '#0b0e1a', curtain: '#4a2fa0', font: INTER },
    'noir': { sheet: 'noir', random: true, color: '#0b0d12', curtain: '#12151c', font: INTER },
    'poster': { sheet: 'poster', random: true, color: '#2436ff', curtain: '#ff3b1f', font: { href: F + 'Epilogue:wght@400;500;900', face: '900 1em Epilogue' } },
    'chapters': { sheet: 'chapters', random: true, color: '#ffff78', curtain: '#a4f6f8', font: { href: F + 'Schibsted+Grotesk:wght@400;800', face: '800 1em "Schibsted Grotesk"' } },
    'nomad': { sheet: 'nomad', random: true, color: '#ffffff', curtain: '#c2694f', font: { href: F + 'Playfair+Display:wght@700&family=Nunito:wght@400;600;800', face: '700 1em "Playfair Display"' } },
    'pixel-light': { sheet: 'pixel', random: false, color: '#f6efe1', curtain: '#b8860b', font: PIXEL },
    'pixel-dark': { sheet: 'pixel', random: false, color: '#0f1b2d', curtain: '#3ddc84', font: PIXEL }
  };
  var root = document.documentElement;
  var KEY = 'last-theme';
  var fonts = {};
  var sheets = {};

  function loadFont(name) {
    var font = THEMES[name].font;
    if (!fonts[font.href]) {
      fonts[font.href] = new Promise(function (done) {
        var link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = font.href;
        link.onload = link.onerror = done;
        document.head.appendChild(link);
      }).then(function () { return document.fonts.load(font.face); }).catch(function () {});
    }
    return fonts[font.href];
  }

  // Resolves when the theme's stylesheet is ready, and rejects if it fails.
  // Theme pairs (day/night, light/dark) share one sheet. Loaded sheets stay:
  // each is scoped to its data-theme.
  function loadSheet(name, firstLoad) {
    var href = 'themes/' + THEMES[name].sheet + '.css';
    if (!sheets[href]) {
      var link;
      if (firstLoad) {
        // A link that the parser inserts blocks the first paint in every browser.
        // A link that a script appends does not, so the page would flash unstyled.
        document.write('<link rel="stylesheet" href="' + href + '">');
        link = document.head.lastElementChild;
      } else {
        link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = href;
      }
      sheets[href] = new Promise(function (done, fail) {
        link.onload = done;
        link.onerror = function () {
          link.remove();
          delete sheets[href]; // the next pick tries again
          fail(new Error('Could not load ' + href));
        };
      });
      if (!firstLoad) document.head.appendChild(link);
    }
    return sheets[href];
  }

  // Any random theme except `last`, which defaults to the one on screen.
  function pick(last) {
    if (last === undefined) last = root.getAttribute('data-theme');
    var pool = Object.keys(THEMES).filter(function (n) { return THEMES[n].random && n !== last; });
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function apply(name) {
    var hour = new Date().getHours();
    root.setAttribute('data-theme', name);
    // Noir Glass gets darker as the night goes on.
    root.setAttribute('data-shade', hour < 6 ? 'void' : hour >= 20 ? 'midnight' : 'dusk');
    document.querySelector('meta[name="theme-color"]').content = THEMES[name].color;
    loadFont(name);
    try { localStorage.setItem(KEY, name); } catch (e) {}
  }

  try { localStorage.removeItem('theme'); } catch (e) {} // left by the old light/dark toggle
  var last = null;
  try { last = localStorage.getItem(KEY); } catch (e) {}
  var first = pick(last);
  var ready = loadSheet(first, true);
  ready.catch(function () {}); // script.js handles a failure
  apply(first);

  return { themes: THEMES, pick: pick, apply: apply, loadFont: loadFont, loadSheet: loadSheet, ready: ready };
})();
