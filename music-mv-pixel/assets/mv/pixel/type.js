// Local 12px masks. Title coordinates use the native grid, lyrics use output pixels.
window.PixelType = (() => {
  'use strict';
  const atlas = new Map(), layouts = [];
  const ink = '#132039';
  const ease = x => (x = Math.max(0, Math.min(1, x)), x * x * (3 - 2 * x));
  const blank = ch => /\s/u.test(ch);

  function mask(ctx, ch) {
    ctx.clearRect(0, 0, 24, 24);
    ctx.fillText(ch, 6, 16);
    const rgba = ctx.getImageData(0, 0, 24, 24).data;
    const dots = [];
    for (let i = 0; i < 576; i++) {
      if (rgba[i * 4 + 3] >= 128) dots.push([i % 24 - 6, Math.floor(i / 24) - 6]);
    }
    if (!dots.length) throw Error('Empty glyph U+' + ch.codePointAt(0).toString(16));
    return dots;
  }

  function layout([start, end, text], n, cfg) {
    const fail = msg => { throw Error('Line ' + n + ': ' + msg); };
    const chars = [...text].filter(ch => !blank(ch));
    if (!(end > start && chars.length)) fail('empty cue');
    const groups = cfg.groups || [];
    const cue = [];
    for (const [j, [count, at]] of groups.entries()) {
      const until = groups[j + 1]?.[1] ?? end;
      if (!(Number.isInteger(count) && count > 0 && Number.isFinite(at) &&
            start <= at && at < until && until <= end)) fail('check accent count or timing');
      for (let k = 0; k < count; k++) cue.push({at, until});
    }
    if (groups.length && cue.length !== chars.length) fail('check phrase lengths');
    const scale = cfg.scale ?? 5, center = cfg.x ?? 960, base = cfg.y ?? 970;
    const gap = cfg.gap ?? 0, split = cfg.split ?? 0;
    if (cfg.close && !(Array.isArray(cfg.close) && cfg.close.length === 2 &&
        cfg.close.every(Number.isFinite) && cfg.close[0] < cfg.close[1])) {
      fail('check gap closing interval');
    }
    if (gap && !(Number.isInteger(split) && split > 0 && split < chars.length)) {
      fail('split should be inside the line');
    }
    if (![scale, center, base, gap].every(Number.isInteger) || scale < 1 || gap < 0) {
      fail('use positive integer scale and integer positions');
    }
    const letters = [];
    let cursor = 0;
    for (const ch of text) {
      if (blank(ch)) { cursor += 6 * scale; continue; }
      const i = letters.length;
      letters.push({dots: atlas.get(ch), x: cursor, group: cue[i], left: i < split});
      cursor += 14 * scale;
    }
    const half = Math.ceil((letters.at(-1).x + 12 * scale) / 2);
    const span = half + Math.ceil(gap / 2) + 2 * scale;
    if (center - span < 96 || center + span > 1824 ||
        base - 12 * scale < 54 || base + 10 * scale > 1026) fail('outside wide safe area');
    return {start, end, letters, center, base, half, scale, gap, close: cfg.close,
            lift: {quiet: 1, chorus: 2.4}[cfg.mode] ?? 1.6};
  }

  async function prepare(title, config = {}) {
    if (title && !title.name) throw Error('A title page needs a song title');
    const font = new FontFace('Fusion12', 'url(data:font/woff2;base64,' + FUSION_WOFF2 + ')');
    document.fonts.add(await font.load());
    const g = document.createElement('canvas').getContext('2d', {willReadFrequently:true});
    g.font = '12px Fusion12';
    g.textBaseline = 'alphabetic';
    const labels = title ? [title.name, title.artist, title.credit].filter(Boolean) : [];
    for (const ch of new Set(MV.lyricText() + labels.join(''))) {
      if (!blank(ch)) atlas.set(ch, mask(g, ch));
    }
    layouts.length = 0;
    for (const [i, line] of LYRICS.entries()) {
      if (i && line[0] < LYRICS[i - 1][1]) throw Error('Overlapping lines at ' + (i + 1));
      layouts.push(layout(line, i + 1, config[i + 1] || {}));
    }
    if (Object.keys(config).some(n => !layouts[Number(n) - 1])) throw Error('Missing lyric line');
  }

  function title(p, card) {
    if (!card) return;
    const {R} = p;
    function row(text, y, size, color) {
      if (!text) return;
      let width = 0;
      const dots = [];
      for (const ch of text) {
        if (blank(ch)) { width += 4 * size; continue; }
        const glyph = atlas.get(ch), xs = glyph.map(([x]) => x), l = Math.min(...xs);
        for (const [x, v] of glyph) dots.push([width + size * (x - l), y + v * size]);
        width += size * (Math.max(...xs) - l + 3);
      }
      const x0 = 320 - Math.round((width - 2 * size) / 2);
      if (x0 < 36) throw Error('Recompose the long title or reduce its scale');
      for (const [dy, edge, c] of [[size, 2, 0], [0, 1, 0], [0, 0, color]]) {
        for (const [x, v] of dots) R(x0 + x - edge, v + dy - edge, size + 2 * edge, size + 2 * edge, c);
      }
    }
    row(card.name, 31, card.scale ?? 4, 6);
    row(card.artist, 98, 2, 6);
    row(card.credit, 137, 2, 26);
  }

  function draw(g, t) {
    const line = layouts.find(q => q.start <= t && t < q.end);
    if (!line) return;
    const {start, letters, base, center, half, scale:s, lift, gap, close} = line;
    const room = gap / 2 * (close ? 1 - ease((t - close[0]) / (close[1] - close[0])) : 1);
    const hit = MV.pulse(t, .18);
    const y = base - 6 * s + Math.round(s * (1 - ease((t - start) / .17)));
    g.save();
    g.imageSmoothingEnabled = false;
    for (const {dots, x, group, left} of letters) {
      const active = group && group.at <= t && t < group.until;
      const up = active ? lift * (.3 + .7 * (1 - ease((t - group.at) / .34))) + hit * .6 : 0;
      const px = Math.round(center - half + x + (left ? -room : room));
      const py = y - Math.round(up * s);
      function stamp(dy, pad, color) {
        g.fillStyle = color;
        for (const [u, v] of dots) {
          g.fillRect(px + u * s - pad, py + v * s + dy - pad, s + 1 + 2 * pad, s + 1 + 2 * pad);
        }
      }
      stamp(s, s, ink);
      stamp(0, s, ink);
      stamp(Math.ceil(s / 2), 0, active ? '#C95E29' : '#508797');
      stamp(0, 0, active ? '#FFDC54' : '#FFF7DA');
    }
    g.restore();
  }
  return {prepare, title, draw};
})();
