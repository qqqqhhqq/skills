// A timing study, not a storyboard. Replace the setting, marks and action for each song.
(() => {
  'use strict';
  const cut = SONG.beats.find(b => b >= 2.6 && b < SONG.duration - .5);
  window.PLAN = cut === undefined ? [] : [cut];

  function harbor(p, t, titled) {
    const {R, L, O, P, S, wash, ri, pick} = p;
    const pose = Math.floor(t * 12) / 12;
    wash(0, 209, [12, 13, 14, 15, 15]);
    for (let i = 0; i < 15; i++) {
      const x = (ri(824) + t * 4) % 824 - 96, y = 45 + ri(135);
      const hidden = titled && x > 78 && x < 556;
      if (!hidden) R(x - 40, y + 2, 94, 3, 15);
      for (let j = 0; j < 7; j++) {
        const rise = 1 + ri(12);
        const w = 10 + ri(8);
        if (!hidden) R(x - 27 + j * 9, y - rise, w, rise + 1, p.evening ? 7 : 6);
      }
    }
    const sunY = p.evening ? 194 : 148;
    O(505, sunY, 42, 42, p.evening ? 7 : 6);
    for (let i = 0; i < 4; i++) {
      const x = (330 + t * 16 + i * 15) % 730 - 60;
      const y = 158 + 11 * Math.sin(t + i);
      const a = Math.round(Math.cos(pose * 7 + i) * 3);
      S(0, 1, x - 6, y - a, x, y, x + 6, y - a);
    }
    for (let i = 0; i < 2; i++) {
      for (let x = 0; x < 640; x++) {
        const h = 18 + 10 * Math.sin(x / 44 + i * 4) + 5 * Math.cos(x / 17) + ri(3);
        R(x, 204 - h + 13 * i, 1, h + 7, i ? 29 : 30);
      }
    }
    wash(208, 320, [14, 13, 12, 12]);
    for (let i = 0; i < 380; i++) {
      const x = ri(640), y = 208 + ri(94), j = Math.round(4 * Math.sin(t * 3 + y + i));
      R(x + j, y, 3 + ri(15), 1, Math.abs(x - 505) < 6 + .37 * (y - 180) ? 7 : pick([13,14,15]));
    }
    const ship = 468 - 13 * t;
    P(0, ship, 228, ship+50, 228, ship+46, 233, ship+6, 233);
    R(ship+18, 222, 21, 6, 6); R(ship+34, 216, 4, 6, 23);
    L(ship+23, 226, ship+34, 226, 0, 2);
    const slide = Math.round(t * 18);
    for (let i = 0; i < 27; i++) {
      const x = i * 11 - 9 - slide, y = 182 + i * 4 - ri(17);
      R(x, y, 17, 155, pick([3, 4, 5]));
      R(x, y - 3, 18, 4, pick([1, 10, 11]));
      for (let row = 0; row < 6; row++) R(x+2, y+4+row*9, 6, 5, pick([1, 2, 7]));
    }
    for (let i = 0; i < 3; i++) {
      let prev = 46 + i * 9;
      for (let x = 0; x < 640; x++) {
        const y = 46 + i * 9 + .00063 * x * (640-x) - x*.06;
        if (x < 70 || x > 570 || !titled) L(x-1, prev, x, y, 0);
        prev = y;
      }
    }
    for (const x of [63,576]) {
      R(x, 12, 7, 310, 0); R(x+5, 12, 2, 278, 2);
      R(x-16, 27, 39, 4, 0); R(x-9, 21, 3, 7, 1); R(x+15, 21, 3, 7, 1);
      for (let i = 0; i < 8; i++) R(x-3, 92+i*15, 12, 2, 0);
    }
    R(0, 284, 640, 76, 0); R(0, 281, 640, 3, 7);
    const travel = Math.round(t * 93);
    for (let x = -(travel % 37); x < 640; x += 37) R(x, 253, 4, 30, 0);
    R(0, 250, 640, 5, 0); R(0, 264, 640, 2, 1);
    for (let x = -(travel % 48); x < 640; x += 48) R(x, 291, 38, 3, 3);
    for (let x = -(travel % 442); x < 640; x += 442) {
      R(x, 184, 12, 100, 0); R(x + 10, 187, 2, 94, 3);
      R(x - 27, 187, 66, 38, 0); R(x - 24, 190, 60, 32, 6);
      R(x - 20, 194, 52, 24, 12); P(6, x - 10, 206, x + 1, 197, x + 1, 204,
        x + 24, 204, x + 24, 209, x + 1, 209, x + 1, 215);
    }
  }

  function carriage(p, dt) {
    if (Math.abs(dt) >= .28) return;
    // The train holds its own colors while the background changes behind it.
    const fixed = p.pal.push(0xd1e8d7, 0x2559a0, 0x2983c7, 0x51b6df) - 4;
    const colors = {5:fixed, 12:fixed+1, 13:fixed+2, 14:fixed+3};
    const R = (x,y,w,h,c) => p.R(x,y,w,h,colors[c] ?? c);
    const x = Math.round(-47 + 687 * Math.sin(dt * Math.PI / .56));
    R(x, 0, 734, 360, 1);
    R(x, 15, 734, 299, 5);
    R(x, 27, 734, 15, 23);
    R(x, 253, 734, 36, 23);
    for (let i = 0; i < 5; i++) {
      const u = x + 21 + i * 142;
      R(u, 64, 120, 142, 1); R(u+5, 69, 110, 129, 12);
      R(u+5, 69, 110, 35, 13); R(u+5, 110, 110, 4, 14);
      R(u+5, 170, 110, 28, 2); R(u+58, 69, 5, 129, 0);
    }
  }

  window.PixelScene = (g, t, card) => {
    const after = cut !== undefined && t >= cut;
    const p = PixelGrid('harbor', after ? 1 : 0);
    if (card && cut === undefined) throw Error('Choose a title exit for this short excerpt');
    harbor(p, t, card && !after);
    if (!after && cut !== undefined) PixelType.title(p, card);
    if (cut !== undefined) carriage(p, t - cut);
    p.present(g);
  };
})();
