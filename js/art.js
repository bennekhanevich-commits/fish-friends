// Every fish is drawn in code, facing right, in a 320 x 240 box.
// A fish is two layers: the body (bent strip by strip while it swims) and one side fin that flaps.
const SW = 320, SH = 240, RES = 2;

function pen(ctx) {
  const P = d => (d instanceof Path2D ? d : new Path2D(d));
  const lin = (x1, y1, x2, y2, cols) => {
    const g = ctx.createLinearGradient(x1, y1, x2, y2);
    cols.forEach((c, i) => g.addColorStop(i / (cols.length - 1), c));
    return g;
  };
  const g = {
    ctx, P, lin,
    fill(d, f) { ctx.fillStyle = f; ctx.fill(P(d)); },
    line(d, c, w = 2) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.stroke(P(d)); },
    dot(x, y, r, c, ry = r, rot = 0) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y, r, ry, rot, 0, 7); ctx.fill(); },
    clip(d, fn) { ctx.save(); ctx.clip(P(d)); fn(); ctx.restore(); },
    // A fin: gradient from root to edge, with rays fanning out from (ox, oy).
    fin(d, root, edge, ox, oy, a1, a2, n = 9, ray = 'rgba(0,0,0,.2)', rad = 110) {
      const r = ctx.createRadialGradient(ox, oy, 4, ox, oy, rad);
      r.addColorStop(0, root); r.addColorStop(1, edge);
      g.fill(d, r);
      g.clip(d, () => {
        ctx.strokeStyle = ray; ctx.lineWidth = 1.6;
        for (let i = 0; i <= n; i++) {
          const a = (a1 + (a2 - a1) * i / n) * Math.PI / 180;
          ctx.beginPath(); ctx.moveTo(ox, oy);
          ctx.quadraticCurveTo(ox + Math.cos(a) * 70, oy + Math.sin(a) * 70 + 4, ox + Math.cos(a) * 170, oy + Math.sin(a) * 170); ctx.stroke();
        }
      });
      g.line(d, 'rgba(0,0,0,.16)', 1.5);
    },
    // A body: base colour, markings, scales, then light from above and shade below.
    body(d, cols, marks, { scales = .1, top = 60, bottom = 180 } = {}) {
      g.fill(d, lin(0, top, 0, bottom, cols));
      g.clip(d, () => {
        marks && marks();
        if (scales) {
          ctx.strokeStyle = `rgba(0,0,0,${scales})`; ctx.lineWidth = 1;
          for (let y = top - 10, r = 0; y < bottom + 10; y += 7, r++)
            for (let x = 50 + (r % 2) * 5; x < 222; x += 10) { ctx.beginPath(); ctx.arc(x, y, 6, -1.2, 1.2); ctx.stroke(); }
        }
        const h = bottom - top;
        ctx.fillStyle = lin(0, top, 0, bottom, ['rgba(255,255,255,.34)', 'rgba(255,255,255,.1)', 'rgba(255,255,255,0)', 'rgba(0,20,50,.06)', 'rgba(0,20,50,.34)']);
        ctx.fillRect(0, 0, SW, SH);
        ctx.fillStyle = 'rgba(255,255,255,.26)';
        ctx.beginPath(); ctx.ellipse(178, top + h * .2, 62, h * .07, .03, 0, 7); ctx.fill();
      });
      g.line(d, 'rgba(0,15,40,.28)', 2);
    },
    eye(x, y, r, iris = '#f5c542') {
      g.dot(x, y, r * 1.16, 'rgba(0,15,40,.3)'); g.dot(x, y, r, '#fff'); g.dot(x + r * .08, y, r * .8, iris);
      g.dot(x + r * .14, y, r * .54, '#0c1420'); g.dot(x + r * .34, y - r * .3, r * .24, '#fff'); g.dot(x - r * .08, y + r * .26, r * .11, 'rgba(255,255,255,.8)');
    },
    gill(x, y, h, c = 'rgba(0,15,40,.25)') { g.line(`M${x} ${y - h} Q${x - h * .55} ${y} ${x} ${y + h}`, c, 2.4); },
    smile(x, y, s = 9, c = 'rgba(40,10,10,.65)') { g.line(`M${x} ${y} q${-s * .6} ${s * .7} ${-s * 1.5} ${s * .3}`, c, 2.6); },
  };
  return g;
}

const A = {};

A.clown = {
  pec: [184, 128, g => g.fin('M184 122 C168 116 142 124 138 142 C148 160 172 156 184 136Z', '#ff8a1f', '#ffb056', 186, 128, 150, 215, 7)],
  draw(g) {
    const tail = 'M76 120 C60 92 40 80 20 84 C10 104 10 138 20 158 C40 160 60 148 76 124Z', top = 'M104 88 C108 56 138 48 152 66 C168 44 202 48 212 76 L200 84Z', an = 'M104 154 C104 184 134 194 150 164Z', pel = 'M176 164 C170 190 186 200 200 190 C204 178 202 168 198 162Z';
    for (const [d, ox, oy, a, b] of [[tail, 80, 121, 140, 220], [top, 156, 110, 190, 330], [an, 134, 140, 60, 140], [pel, 188, 156, 50, 130]]) { g.fin(d, '#ff7a12', '#ffa23c', ox, oy, a, b); g.line(d, '#1b1720', 5); }
    g.body('M66 118 C92 76 150 60 202 68 C244 76 266 100 270 120 C262 148 238 170 200 172 C146 176 92 162 66 126Z', ['#ff8d24', '#ff6a0a', '#f65a00'], () => {
      for (const d of ['M206 50 C192 90 196 118 210 126 C204 144 200 166 208 190', 'M150 50 C138 84 160 104 168 120 C158 142 142 160 150 190', 'M92 70 C86 100 88 140 94 170']) { const w = d[1] === '9' ? 15 : 22; g.line(d, '#1b1720', w + 8); g.line(d, '#fff', w); }
    }, { scales: .06 });
    g.eye(238, 106, 12, '#ff9b3d'); g.smile(266, 128);
  },
};

A.tang = {
  pec: [190, 128, g => g.fin('M192 120 C172 112 148 120 142 136 C154 150 180 148 192 134Z', '#1746c8', '#ffd21f', 192, 127, 150, 210, 7, undefined, 60)],
  draw(g) {
    g.fin('M78 62 C100 34 200 30 244 84 L240 110 L84 100Z', '#2f74ff', '#123ec0', 170, 130, 200, 320, 16);
    g.fin('M84 176 C112 206 190 208 226 168 L200 150 L90 140Z', '#2f74ff', '#123ec0', 160, 110, 40, 140, 14);
    g.fill('M72 120 C56 100 38 74 18 68 C26 94 30 106 30 120 C30 134 26 148 18 172 C38 166 56 140 72 120Z', '#ffd21f');
    g.line('M70 116 C54 96 38 76 20 69', '#10163a', 6); g.line('M70 124 C54 144 38 164 20 171', '#10163a', 6);
    g.body('M60 116 C86 70 150 50 204 62 C246 72 268 100 276 124 C266 150 240 172 198 178 C146 184 88 168 60 126Z', ['#2f7bff', '#1a5cf0', '#1146cf'], () => {
      g.fill('M240 92 C214 62 140 64 84 108 L56 112 L56 128 L92 126 C112 148 150 152 176 128 C196 110 216 108 236 110Z', '#0e1338');
      g.fill('M112 116 C132 96 170 90 186 100 C186 120 156 138 136 134 C124 132 116 126 112 116Z', '#2a72fb');
      g.fill('M50 112 L96 120 L50 130Z', '#ffd21f');
    }, { scales: .07 });
    g.eye(244, 108, 11, '#e9b64a'); g.smile(273, 128, 7);
  },
};

A.yellow = {
  pec: [194, 126, g => g.fin('M196 118 C178 112 156 120 150 136 C162 150 184 146 196 132Z', '#ffe14a', '#fff3a0', 196, 125, 150, 210, 7, 'rgba(160,110,0,.35)')],
  draw(g) {
    const ray = 'rgba(160,110,0,.35)';
    g.fin('M82 84 C92 30 170 4 214 62 L226 92 L90 110Z', '#ffd80f', '#ffe95c', 176, 130, 200, 310, 16, ray, 130);
    g.fin('M84 158 C96 206 166 234 210 178 L204 150 L90 136Z', '#ffd80f', '#ffe95c', 170, 110, 50, 150, 15, ray, 130);
    g.fin('M78 120 C62 104 44 78 28 72 C32 100 32 142 28 170 C44 164 62 138 78 122Z', '#ffd80f', '#fff08a', 84, 121, 140, 220, 9, ray);
    g.body('M68 117 C88 74 140 46 190 58 C224 68 244 92 256 108 C272 110 284 116 286 122 C282 130 268 132 254 132 C238 154 218 176 184 182 C136 188 88 166 68 125Z', ['#ffe83b', '#ffd60a', '#f8c000'], null, { scales: .07 });
    g.line('M74 121 L92 121', '#fff', 5); g.gill(208, 122, 22, 'rgba(140,90,0,.35)'); g.eye(232, 106, 11, '#b98512'); g.smile(284, 125, 5);
  },
};

A.gold = {
  pec: [192, 146, g => g.fin('M196 140 C180 144 160 164 164 184 C182 186 200 166 204 148Z', '#ff8a1c', '#ffd08a', 200, 142, 100, 160, 7)],
  draw(g) {
    const e = '#ffcf8c';
    g.fin('M92 118 C72 78 36 46 10 54 C22 80 26 96 22 114 C16 138 10 166 18 194 C50 196 80 158 92 126Z', '#ff7a10', e, 96, 121, 130, 232, 14, undefined, 100);
    g.fin('M92 124 C74 140 50 176 46 206 C74 202 96 166 104 138Z', '#ff8a20', e, 98, 126, 100, 140, 7);
    g.fin('M112 84 C106 44 140 20 176 30 C168 46 196 60 210 72Z', '#ff7a10', e, 176, 110, 200, 290, 11, undefined, 90);
    g.fin('M118 168 C112 192 124 208 138 210 C146 194 150 180 150 170Z', '#ff8a20', e, 142, 150, 80, 130, 7);
    g.body('M82 118 C104 74 156 54 204 66 C244 76 264 102 268 120 C262 150 236 178 192 182 C142 184 100 160 82 126Z', ['#ff9a2e', '#ff7a12', '#ffb04d', '#ffe0ac'], null, { scales: .15 });
    g.gill(212, 124, 26, 'rgba(150,50,0,.4)'); g.eye(236, 106, 13, '#ffcc33'); g.smile(266, 128, 8);
  },
};

A.betta = {
  pec: [212, 128, g => g.fin('M214 122 C200 120 184 132 184 148 C198 152 212 142 216 132Z', '#e0458e', '#ffb3d4', 214, 125, 110, 170, 6)],
  draw(g) {
    const r = '#c2185b', e = '#4b2bd6', ray = 'rgba(255,190,230,.4)';
    g.fin('M128 112 C104 60 52 18 14 34 C22 52 8 66 8 88 C2 112 14 130 6 152 C18 176 12 196 24 214 C66 214 110 164 130 126Z', r, e, 134, 119, 120, 240, 20, ray, 126);
    g.fin('M120 102 C96 54 122 10 176 14 C180 30 194 34 196 50 C204 66 206 80 204 96Z', r, e, 176, 112, 190, 300, 14, ray, 100);
    g.fin('M118 128 C96 170 102 214 134 228 C146 216 160 222 168 208 C184 200 202 170 206 140Z', r, e, 176, 124, 50, 160, 15, ray, 106);
    g.fin('M214 140 C208 172 198 196 182 214 C202 212 222 180 226 144Z', '#e0458e', e, 220, 138, 90, 130, 5, ray);
    g.body('M112 114 C140 88 186 82 226 90 C252 96 268 108 272 118 C264 132 246 146 220 150 C180 154 136 142 112 124Z', ['#7b3cf0', '#b52a9a', '#d81b60'], null, { scales: .2, top: 82, bottom: 154 });
    g.gill(226, 120, 18, 'rgba(40,0,60,.5)'); g.eye(248, 111, 9, '#59d5ff'); g.smile(270, 122, 6);
  },
};

A.neon = {
  pec: [200, 132, g => g.fin('M202 126 C188 128 172 138 172 150 C186 154 200 144 204 134Z', 'rgba(220,245,255,.8)', 'rgba(220,245,255,.4)', 202, 128, 120, 170, 5)],
  draw(g) {
    const c = 'rgba(205,240,250,.75)', e = 'rgba(205,240,250,.35)';
    g.fin('M74 120 C56 96 38 84 20 82 C30 104 34 112 34 120 C34 130 30 140 20 160 C38 156 56 144 74 122Z', c, e, 78, 121, 140, 220);
    g.fin('M136 90 C132 62 150 50 166 56 C172 70 174 80 172 88Z', c, e, 160, 104, 210, 300, 7);
    g.fin('M98 142 C96 168 122 178 150 160 L150 148Z', c, e, 130, 126, 50, 140, 7);
    g.fin('M178 152 C172 172 182 184 194 182 C200 170 200 160 198 152Z', c, e, 190, 140, 60, 120, 5);
    g.body('M64 117 C100 92 160 78 214 86 C250 92 268 108 272 120 C264 138 244 154 210 158 C156 162 100 146 64 125Z', ['#5d6a4f', '#8c9a86', '#dfe9e6', '#f4fbfb'], () => {
      g.fill('M50 116 L150 124 C170 130 182 146 182 172 L50 172Z', '#ee1f3b');
      g.line('M60 118 C120 102 190 98 252 108', '#00b8ff', 15); g.line('M80 112 C130 99 190 95 246 104', '#8af6ff', 5);
    }, { scales: .08, top: 80, bottom: 162 });
    g.eye(246, 112, 12, '#7fe8ff'); g.smile(270, 126, 6);
  },
};

A.angel = {
  pec: [196, 126, g => g.fin('M198 120 C182 118 166 130 164 144 C178 150 194 140 200 130Z', 'rgba(255,255,255,.8)', 'rgba(255,255,255,.4)', 198, 123, 120, 180, 5)],
  draw(g) {
    const c = '#e9e2c8', e = '#b9b394', ray = 'rgba(40,40,30,.3)';
    g.fin('M104 84 C98 50 78 20 54 2 C100 2 160 22 196 76Z', c, e, 180, 100, 190, 260, 12, ray, 150);
    g.fin('M104 158 C98 190 78 220 54 238 C100 238 160 218 196 166Z', c, e, 180, 140, 100, 170, 12, ray, 150);
    g.fin('M92 120 C74 96 52 80 32 76 C40 100 42 142 32 166 C52 160 74 144 92 122Z', c, e, 96, 121, 140, 220, 9, ray);
    g.line('M194 168 C188 196 172 218 150 234', '#e9e2c8', 5); g.line('M200 168 C198 194 188 216 174 232', '#e9e2c8', 3.5);
    g.body('M84 117 C104 78 148 52 192 62 C226 74 254 104 262 122 C252 142 226 168 190 178 C146 186 104 164 84 125Z', ['#8d9a63', '#dfe0cf', '#ffffff', '#f2eedd'], () => {
      for (const [d, w] of [['M218 54 C226 96 226 142 214 186', 11], ['M168 40 C174 90 174 150 166 196', 17], ['M118 60 C124 100 124 140 116 180', 13]]) g.line(d, '#22242c', w);
    }, { scales: .1, top: 58, bottom: 182 });
    g.line('M98 104 L98 138', '#22242c', 7);
    g.eye(234, 112, 11, '#e8422f'); g.smile(260, 127, 6);
  },
};

A.puffer = {
  pec: [186, 132, g => g.fin('M190 122 C172 116 150 126 148 144 C160 158 182 152 190 140Z', '#f2c14b', '#ffe7a6', 190, 131, 140, 215, 7)],
  draw(g) {
    g.fin('M80 120 C62 104 46 96 30 98 C24 112 24 132 30 146 C46 148 62 138 80 124Z', '#e0a52e', '#ffe08f', 84, 121, 145, 215, 8);
    g.fin('M96 92 C86 66 104 54 122 62 C130 72 134 80 134 86Z', '#e0a52e', '#ffe08f', 122, 100, 200, 290, 7);
    g.fin('M98 152 C92 176 110 184 124 178 C132 168 132 162 132 156Z', '#e0a52e', '#ffe08f', 122, 142, 80, 150, 6);
    for (let i = 0; i < 22; i++) { const a = -2.7 + i * .265, x = 174 + Math.cos(a) * 88, y = 122 + Math.sin(a) * 66; if (x < 244 || Math.abs(y - 122) > 44) g.line(`M${x} ${y} l${Math.cos(a) * 9} ${Math.sin(a) * 9}`, '#c98f20', 4); }
    g.body('M70 117 C92 76 140 50 190 56 C238 62 268 92 272 120 C268 154 232 186 182 188 C132 188 90 160 70 125Z', ['#d9a02c', '#f4c64f', '#fff4d6', '#fffdf6'], () => {
      for (const [x, y, r] of [[120, 92, 9], [146, 74, 8], [150, 100, 10], [178, 78, 11], [184, 106, 7], [208, 72, 7], [110, 114, 6], [132, 118, 6], [96, 104, 5], [162, 122, 5]]) g.dot(x, y, r, '#6b4413', r * .82);
      for (let x = 110; x < 232; x += 18) for (let y = 142; y < 182; y += 15) g.line(`M${x + (y % 2) * 8} ${y} l-5 3`, 'rgba(120,90,40,.4)', 2.4);
    }, { scales: 0, top: 54, bottom: 190 });
    g.eye(228, 98, 18, '#37c6b4'); g.dot(266, 124, 8, '#e69a86', 10); g.fill('M262 119 h9 v9 h-9z', '#fff'); g.line('M262 123.500 h9', '#8a5240', 1.5); g.dot(226, 132, 9, 'rgba(255,120,110,.35)', 6);
  },
};

A.seahorse = {
  pec: [132, 112, g => g.fin('M138 98 C118 90 102 102 102 118 C108 132 126 132 138 122Z', '#ffd76a', '#fff0b8', 138, 110, 140, 220, 8)],
  draw(g) {
    const ctx = g.ctx, pts = [];
    const B = (t, p) => { const u = 1 - t; return u * u * u * p[0] + 3 * u * u * t * p[1] + 3 * u * t * t * p[2] + t * t * t * p[3]; };
    const seg = (X, Y, r1, r2, n) => { for (let i = 0; i <= n; i++) { const t = i / n; pts.push([B(t, X), B(t, Y), r1 + (r2 - r1) * t]); } };
    seg([158, 136, 146, 164], [56, 70, 92, 112], 17, 29, 10); seg([164, 182, 168, 146], [112, 142, 166, 182], 29, 12, 12); seg([146, 120, 124, 154], [182, 204, 236, 230], 12, 7, 12); seg([154, 176, 168, 152], [230, 224, 200, 210], 7, 4, 9);
    g.fin('M142 88 C112 84 102 104 106 126 C116 140 138 138 146 130Z', '#ff9a3d', '#ffd88a', 150, 110, 140, 220, 9);
    ctx.lineCap = 'round';
    for (const [dx, c] of [[0, '#b8541a'], [2, '#ff9c3a']]) for (const [x, y, r] of pts) g.dot(x + dx, y - dx, r - dx * .7, c);
    for (let i = 4; i < pts.length; i += 2) { const [x, y, r] = pts[i], [x2, y2] = pts[Math.min(i + 1, pts.length - 1)], a = Math.atan2(y2 - y, x2 - x) + Math.PI / 2; g.line(`M${x - Math.cos(a) * r * .85} ${y - Math.sin(a) * r * .85} Q${x + 3} ${y + 4} ${x + Math.cos(a) * r * .85} ${y + Math.sin(a) * r * .85}`, 'rgba(150,60,10,.42)', 2.4); }
    for (let i = 5; i < 24; i += 3) { const [x, y, r] = pts[i]; g.dot(x + r * .45, y, r * .4, 'rgba(255,236,180,.6)'); }
    g.fill('M150 36 L146 14 L157 24 L164 8 L170 24 L181 16 L177 38Z', '#ff7a2a');
    g.fill('M140 54 C140 34 162 26 180 36 C190 42 194 50 206 54 L238 58 C246 58 246 74 238 74 L204 74 C192 84 168 88 152 80 C142 74 140 64 140 54Z', g.lin(0, 30, 0, 84, ['#ffb556', '#ff9430', '#e87718']));
    g.line('M140 54 C140 34 162 26 180 36 C190 42 194 50 206 54 L238 58 C246 58 246 74 238 74 L204 74 C192 84 168 88 152 80', 'rgba(140,50,0,.4)', 2);
    g.dot(186, 70, 6, 'rgba(255,90,70,.35)', 4); g.eye(178, 52, 10, '#4cc3a8');
  },
};

A.lion = {
  pec: [188, 140, g => { const ctx = g.ctx; for (let i = 0; i < 8; i++) { const a = (100 + i * 14) * Math.PI / 180, L = 88 - i * 3, x = 192 + Math.cos(a) * L, y = 136 + Math.sin(a) * L; g.fill(`M190 134 Q${x + 12} ${y - 18} ${x} ${y} Q${x - 10} ${y - 24} 186 136Z`, i % 2 ? '#fff2e4' : '#b8321f'); for (let k = .35; k < 1; k += .17) g.dot(190 + (x - 190) * k, 135 + (y - 135) * k, 3.4, i % 2 ? '#a82a1a' : '#ffe3cf'); } }],
  draw(g) {
    for (let i = 0; i < 12; i++) { const x = 110 + i * 9.500, L = 62 - Math.abs(i - 6) * 3, x2 = x - 22 + i; g.fill(`M${x - 5} 92 L${x2} ${90 - L} L${x + 7} 90Z`, i % 2 ? '#fff0e2' : '#c23a24'); g.line(`M${x} 90 L${x2} ${90 - L}`, '#8f2214', 3.4); g.dot(x2 + 3, 90 - L + 16, 4.500, '#8f2214'); }
    g.fin('M78 120 C60 92 40 80 20 84 C12 104 12 138 20 158 C40 160 60 148 78 124Z', '#f6d9c4', '#fff', 84, 121, 140, 220, 9, 'rgba(160,50,30,.5)');
    g.fin('M92 148 C88 180 116 190 138 166Z', '#f6d9c4', '#fff', 122, 136, 70, 150, 7, 'rgba(160,50,30,.5)');
    g.body('M68 117 C98 84 150 74 202 78 C244 82 268 104 276 122 C266 146 240 164 200 166 C148 170 96 154 68 125Z', ['#d4452c', '#e7694a', '#fbe3d2'], () => {
      for (let i = 0; i < 12; i++) { const x = 74 + i * 15; g.line(`M${x} 66 C${x + 9} 100 ${x + 6} 140 ${x - 2} 174`, i % 2 ? '#8f2214' : '#fff3e8', i % 2 ? 6.500 : 4); }
    }, { scales: 0, top: 74, bottom: 170 });
    g.line('M240 88 L232 64', '#b8321f', 5); g.line('M268 132 l8 14', '#b8321f', 4); g.line('M258 138 l2 16', '#b8321f', 4);
    g.eye(244, 106, 11, '#f2a33a'); g.line('M276 124 C266 134 254 136 246 132', 'rgba(60,10,0,.65)', 3);
  },
};

A.gramma = {
  pec: [196, 130, g => g.fin('M198 124 C182 122 166 134 166 148 C180 154 196 144 202 134Z', 'rgba(230,190,255,.9)', 'rgba(255,255,255,.5)', 198, 127, 120, 175, 5)],
  draw(g) {
    g.fin('M78 120 C62 94 44 82 22 82 C26 106 26 136 22 160 C44 158 62 146 78 124Z', '#ffb300', '#ffe36a', 82, 121, 140, 220);
    g.fin('M98 92 C106 58 168 48 218 78 L214 92Z', '#8a2be2', '#c77bff', 170, 130, 210, 310, 14);
    g.fin('M96 150 C100 182 138 190 164 164Z', '#ffae00', '#ffe06a', 138, 130, 60, 140, 8);
    g.fin('M186 160 C176 186 164 200 148 208 C176 208 200 186 206 160Z', '#7a1fd0', '#d9a8ff', 196, 152, 90, 140, 5);
    const b = 'M66 117 C98 84 152 70 206 76 C246 82 266 104 272 121 C264 144 238 164 200 167 C148 170 96 154 66 125Z';
    g.body(b, ['#ffd21a', '#ffc107', '#ffa800'], () => {
      g.fill('M170 40 L320 40 L320 200 L150 200 C166 170 150 150 168 126 C150 110 180 84 170 40Z', g.lin(0, 70, 0, 170, ['#6a14c9', '#9b2bea', '#b23ff2']));
      for (let y = 80; y < 166; y += 9) for (let x = 146; x < 166; x += 9) g.dot(x + (y % 2) * 4, y, 2.700, '#9b2bea');
    }, { scales: .1, top: 72, bottom: 170 });
    g.line('M268 112 L226 98', '#2a0a55', 4); g.dot(190, 76, 7, '#26104a'); g.eye(240, 107, 11, '#ffd54a'); g.smile(270, 127, 7);
  },
};

A.discus = {
  pec: [204, 128, g => g.fin('M206 120 C190 118 176 130 174 146 C188 152 202 142 208 132Z', 'rgba(255,220,190,.85)', 'rgba(255,255,255,.45)', 206, 124, 120, 175, 5)],
  draw(g) {
    g.fin('M92 70 C110 22 190 8 226 64 L90 120Z', '#ff5a2c', '#19a7c9', 170, 120, 190, 310, 20, undefined, 110);
    g.fin('M92 170 C110 218 190 232 226 176 L90 120Z', '#ff5a2c', '#19a7c9', 170, 120, 50, 170, 20, undefined, 110);
    g.fin('M88 120 C72 104 54 92 38 92 C34 110 34 132 38 150 C54 150 72 138 88 122Z', '#ff8a4a', '#8fe3ef', 92, 121, 145, 215, 8);
    g.body('M78 117 C88 70 130 34 180 36 C232 40 262 84 270 121 C260 158 230 202 180 206 C130 206 88 170 78 125Z', ['#ff6a2f', '#ff8440', '#ff6a2f'], () => {
      const c = g.ctx; c.strokeStyle = '#13b5d6'; c.lineWidth = 5; c.lineCap = 'round';
      for (let i = 0; i < 12; i++) { const y = 46 + i * 13.500; c.beginPath(); for (let x = 84; x < 236; x += 5) c.lineTo(x, y + Math.sin(x * .075 + i * 1.9) * 5); c.stroke(); }
      g.line('M234 60 C242 100 242 140 232 184', 'rgba(70,20,10,.5)', 9);
    }, { scales: 0, top: 34, bottom: 208 });
    g.eye(238, 108, 12, '#ff2d2d'); g.smile(268, 126, 6);
  },
};

A.koi = {
  pec: [206, 142, g => g.fin('M210 136 C194 140 166 158 164 178 C186 184 210 164 216 146Z', '#fff', '#ffe6dc', 212, 138, 110, 160, 7)],
  draw(g) {
    const c = '#fff6ef', e = '#ffd3bf';
    g.fin('M66 120 C48 92 28 78 8 76 C20 100 24 110 24 120 C24 132 20 144 8 168 C30 164 50 146 66 122Z', c, e, 70, 121, 140, 222);
    g.fin('M116 90 C112 62 138 54 158 64 C178 68 194 76 202 86Z', '#f0431f', '#ffb49c', 166, 116, 200, 310, 11);
    g.fin('M92 146 C90 170 108 180 122 176 C128 164 130 156 130 150Z', c, e, 120, 138, 80, 140, 6);
    g.fin('M154 158 C146 178 154 190 168 190 C176 178 178 168 176 160Z', c, e, 166, 148, 70, 130, 6);
    g.body('M56 117 C92 90 150 78 212 82 C256 86 282 106 288 122 C280 142 252 158 212 162 C150 168 92 148 56 126Z', ['#fff', '#fffaf5', '#ffe9dd'], () => {
      for (const d of ['M210 70 C250 70 262 92 248 106 C232 118 206 112 200 96Z', 'M134 66 C176 70 190 98 172 116 C150 132 118 122 116 98Z', 'M70 90 C96 88 108 108 96 124 C84 138 62 130 56 116Z']) g.fill(d, '#f0431f');
      g.dot(188, 92, 8, '#26242c', 6); g.dot(112, 132, 7, '#26242c', 5); g.dot(150, 136, 5, '#26242c', 4);
    }, { scales: .13, top: 78, bottom: 166 });
    g.gill(226, 122, 22); g.eye(256, 108, 10, '#d9a441'); g.smile(286, 128, 7); g.line('M280 134 q4 10 -2 16', '#e7b9a2', 3.5); g.line('M270 138 q0 10 -7 13', '#e7b9a2', 3);
  },
};

A.angler = {
  glow: [282, 58],
  pec: [156, 134, g => g.fin('M160 126 C144 120 126 130 124 146 C136 158 154 152 162 140Z', '#5b4a78', '#9a86bd', 160, 133, 140, 215, 7)],
  draw(g) {
    g.fin('M82 124 C66 104 46 92 26 94 C22 112 22 138 26 156 C46 158 66 146 82 128Z', '#4a3b66', '#8e7ab3', 86, 125, 145, 215, 7);
    g.fin('M92 92 C86 64 108 52 128 62 L134 80Z', '#4a3b66', '#8e7ab3', 122, 100, 200, 290, 6);
    g.fin('M94 166 C90 190 112 200 130 188 L132 172Z', '#4a3b66', '#8e7ab3', 122, 156, 70, 150, 6);
    g.line('M196 66 C206 26 256 14 280 52', '#5b4a78', 5);
    g.fill('M206 98 L286 104 L278 172 L206 168Z', '#2a0d1f');
    g.body('M70 122 C88 76 140 50 196 62 C236 70 268 86 284 104 C252 108 226 116 214 132 C226 150 250 166 276 168 C250 196 204 206 164 200 C116 192 80 164 70 130Z', ['#7a66a3', '#56457a', '#3a2d58'], () => {
      for (const [x, y, r] of [[108, 108, 6], [130, 86, 5], [126, 140, 7], [150, 176, 5], [172, 82, 4], [104, 150, 4], [184, 180, 5], [148, 112, 4]]) { g.dot(x, y, r, 'rgba(20,10,40,.4)'); g.dot(x - 1, y - 2, r * .5, 'rgba(200,180,240,.5)'); }
    }, { scales: 0, top: 56, bottom: 204 });
    for (const [x, y, l] of [[276, 106, 22], [262, 107, 30], [248, 111, 24], [235, 116, 24]]) g.fill(`M${x - 5} ${y - 1} L${x + 5} ${y - 1} L${x - 2} ${y + l}Z`, '#f4f0dc');
    for (const [x, y, l] of [[268, 168, 26], [254, 165, 32], [240, 158, 24], [228, 149, 18]]) g.fill(`M${x - 5} ${y + 2} L${x + 5} ${y + 2} L${x} ${y - l}Z`, '#f4f0dc');
    g.eye(214, 90, 12, '#9ff3e6');
    const r = g.ctx.createRadialGradient(282, 58, 1, 282, 58, 26); r.addColorStop(0, '#fff'); r.addColorStop(.3, '#a8fff0'); r.addColorStop(1, 'rgba(90,255,220,0)'); g.dot(282, 58, 26, r); g.dot(282, 58, 8, '#eafffb');
  },
};

A.whale = {
  pec: [196, 142, g => { g.fill('M206 138 C192 148 164 172 142 194 C172 192 208 170 224 146Z', g.lin(200, 138, 150, 190, ['#3f6b88', '#2b4c66'])); for (const [x, y] of [[196, 152], [184, 164], [170, 174], [204, 158]]) g.dot(x, y, 2.5, '#d8eef7'); }],
  draw(g) {
    const c = g.lin(0, 60, 0, 190, ['#4b7d9c', '#2d5470']);
    g.fill('M52 112 C36 84 22 58 4 46 C14 76 20 98 24 114 C20 130 14 148 8 162 C26 152 42 134 54 120Z', c); g.fill('M134 92 C128 70 118 58 104 50 C132 50 154 66 166 90Z', c); g.fill('M88 128 C84 144 76 152 66 156 C84 158 100 148 108 134Z', c); g.fill('M86 104 C82 94 78 90 70 86 C84 84 96 92 102 102Z', c);
    g.body('M44 112 C90 92 150 76 218 78 C268 80 300 94 308 110 C312 124 304 140 276 148 C220 162 150 156 110 142 C84 132 58 124 44 118Z', ['#3f6e8c', '#4f84a3', '#8db9cd', '#f2fafc'], () => {
      for (let x = 62; x < 290; x += 14) for (let y = 80, k = 0; y < 132; y += 11, k++) { const yy = y + (x / 14 % 2) * 5; if (yy < 126) g.dot(x + (k % 2) * 6, yy, x > 250 ? 1.9 : 2.900, 'rgba(236,250,255,.9)'); }
      for (let x = 80; x < 240; x += 28) g.line(`M${x} 74 C${x + 5} 96 ${x + 3} 112 ${x - 2} 126`, 'rgba(236,250,255,.24)', 3);
    }, { scales: 0, top: 76, bottom: 160 });
    for (let i = 0; i < 5; i++) g.line(`M${222 + i * 7} 112 q-4 10 0 20`, 'rgba(10,35,55,.5)', 2.4);
    g.line('M307 118 C296 128 280 132 268 130', 'rgba(10,35,55,.6)', 3.4); g.eye(274, 112, 6.500, '#7fa6b8');
  },
};

A.mandarin = {
  pec: [196, 138, g => g.fin('M200 128 C178 124 154 138 150 160 C166 176 194 164 206 144Z', '#ff8a1a', '#00b3d4', 202, 134, 120, 190, 9, 'rgba(0,60,160,.5)', 60)],
  draw(g) {
    const blue = '#0d54d8';
    g.fin('M80 122 C62 96 44 86 24 90 C16 108 16 138 24 158 C44 160 62 148 80 126Z', '#ff7a12', '#1f6bff', 84, 124, 140, 220, 9, 'rgba(0,60,170,.5)', 76);
    g.fin('M176 92 C168 54 184 24 204 14 C208 42 216 66 218 88Z', '#ff8a1a', '#1676ff', 198, 100, 240, 290, 7, 'rgba(0,60,170,.55)', 90);
    g.fin('M94 98 C98 56 144 48 174 64 L170 94Z', '#ff8a1a', '#1676ff', 146, 116, 200, 300, 11, 'rgba(0,60,170,.5)', 80);
    g.fin('M96 150 C98 178 132 186 162 166Z', '#ff8a1a', '#1676ff', 136, 130, 50, 140, 10, 'rgba(0,60,170,.5)', 64);
    g.body('M68 119 C100 92 152 80 206 84 C248 88 272 106 278 124 C272 146 244 164 204 166 C148 168 98 152 68 128Z', ['#ff8f1f', '#ff7407', '#f86a00'], () => {
      for (const d of ['M70 112 C96 98 110 120 132 104 C150 90 162 112 184 98', 'M76 132 C100 120 112 146 138 130 C156 118 166 142 190 128', 'M110 158 C126 142 146 164 168 150 C180 142 190 154 200 150', 'M128 84 C142 96 156 80 172 88']) { g.line(d, blue, 10); g.line(d, '#1fb6ff', 4); }
      g.fill('M214 120 C232 112 262 118 280 130 L262 170 L206 170Z', '#14a39a');
      for (const d of ['M212 92 C222 108 212 124 222 142', 'M236 88 C232 98 250 124 272 120', 'M226 150 C240 142 254 150 262 144']) { g.line(d, blue, 7); g.line(d, '#39c8ff', 2.6); }
    }, { scales: 0, top: 80, bottom: 170 });
    g.eye(246, 100, 13, '#ff4b2b'); g.smile(276, 131, 6);
  },
};

const cache = {};
export function sprite(id) {
  if (cache[id]) return cache[id];
  const a = A[id], mk = fn => { const c = document.createElement('canvas'); c.width = SW * RES; c.height = SH * RES; const x = c.getContext('2d'); x.scale(RES, RES); fn(pen(x)); return c; };
  return cache[id] = { body: mk(a.draw), pec: mk(a.pec[2]), px: a.pec[0], py: a.pec[1], glow: a.glow };
}

// A still picture of a fish as a canvas element, for the sheets.
export function still(id, w = 200, shadow) {
  const s = sprite(id), c = document.createElement('canvas');
  c.width = w * 2; c.height = w * 1.5; const x = c.getContext('2d');
  x.drawImage(s.body, 0, 0, c.width, c.height); x.drawImage(s.pec, 0, 0, c.width, c.height);
  if (shadow) { x.globalCompositeOperation = 'source-in'; x.fillStyle = shadow; x.fillRect(0, 0, c.width, c.height); }
  return c;
}

// Draw a swimming fish. len is its length on screen, face runs from -1 (left) to 1 (right).
export function drawFish(ctx, id, x, y, len, { face = 1, tilt = 0, t = 0, beat = 1, puff = 0, roll = 0, upright } = {}) {
  const s = sprite(id), k = len / 270, h = SH * k, N = 20;
  ctx.save(); ctx.translate(x, y);
  const f = Math.abs(face) < .12 ? (face < 0 ? -.12 : .12) : face;
  ctx.scale(f, 1); ctx.rotate(tilt + roll);
  if (puff) ctx.scale(1 + puff * .18, 1 + puff * .5);
  if (puff > .3) { ctx.strokeStyle = '#c98f20'; ctx.lineWidth = 2.500; ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, cx = 14 * k; ctx.moveTo(cx + Math.cos(a) * 92 * k, Math.sin(a) * 62 * k); ctx.lineTo(cx + Math.cos(a) * (96 + 16 * puff) * k, Math.sin(a) * (66 + 14 * puff) * k); } ctx.stroke(); }
  // Head stays firm; each strip nearer the tail squashes and sways more.
  const sw = s.body.width / N, w = SW * k / N; let X = SW * k / 2;
  for (let i = N - 1; i >= 0; i--) {
    const u = 1 - i / (N - 1), m = upright ? u * .25 : u * u, q = Math.sin(t - u * 2.2);
    const ww = w * (1 - m * .42 * (.5 + .5 * q) * beat), dy = m * q * 5 * k * beat;
    X -= ww; ctx.drawImage(s.body, i * sw, 0, sw, s.body.height, X - .4, -h / 2 + dy, ww + .8, h);
  }
  ctx.save(); ctx.translate((s.px - SW / 2) * k, (s.py - SH / 2) * k); ctx.rotate(Math.sin(t * .8) * .2 * beat); ctx.scale(1, .86 + .14 * Math.sin(t * .8 + 1));
  ctx.drawImage(s.pec, -s.px * k, -s.py * k, SW * k, SH * k); ctx.restore();
  if (s.glow) {
    const gx = (s.glow[0] - SW / 2) * k, gy = (s.glow[1] - SH / 2) * k, r = len * (.3 + .04 * Math.sin(t)), g = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);
    g.addColorStop(0, 'rgba(190,255,240,.75)'); g.addColorStop(1, 'rgba(120,255,225,0)'); ctx.fillStyle = g; ctx.fillRect(gx - r, gy - r, r * 2, r * 2);
  }
  ctx.restore();
}

// ---- Tank scenery ----------------------------------------------------------
export const THEMES = {
  reef: { water: ['#36cbd6', '#0f95b5', '#075d8b'], far: '#0a769f', mid: '#07608a', sand: ['#ffe6ae', '#e0b268'], weed: ['#1fa36b', '#7dcf5a'] },
  river: { water: ['#9bd9a8', '#3c9c86', '#15564f'], far: '#2f8474', mid: '#1f6a5d', sand: ['#d8b27c', '#96693c'], weed: ['#2f8a2e', '#a2d149'] },
  deep: { water: ['#2a62b0', '#15357c', '#0a1748'], far: '#122c6b', mid: '#0d2158', sand: ['#8792c4', '#4a5590'], weed: ['#6a3fb5', '#d15bb8'] },
};

export const DECOR = {
  coral: { x: .13, s: 1.1, cost: 0 }, anemone: { x: .84, s: 1, cost: 0 }, chest: { x: .36, s: .8, cost: 10, bub: [0, -70] }, castle: { x: .68, s: 1.25, cost: 15 },
  volcano: { x: .5, s: 1, cost: 20, bub: [0, -118] }, arch: { x: .25, s: 1.25, cost: 25 }, ship: { x: .55, s: 1.5, cost: 35 },
};
const D = {
  coral(g) {
    const br = (x, y, a, l, w, c) => { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; g.line(`M${x} ${y} L${x2} ${y2}`, c, w); if (w > 5) { br(x2, y2, a - .5, l * .76, w * .76, c); br(x2, y2, a + .42, l * .8, w * .76, c); } else g.dot(x2, y2, w * .8, '#ffc2cf'); };
    br(-20, 6, -1.7, 40, 15, '#e83e6b'); br(30, 6, -1.3, 27, 11, '#ff8a3c');
    for (const [x, r] of [[56, 20], [-62, 17]]) { g.dot(x, -r * .5, r, '#8b4bd8'); g.clip(`M${x - r} ${-r * .5} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`, () => { for (let i = -r; i < r; i += 6) g.line(`M${x + i} ${-r * 1.6} q5 ${r * .6} 0 ${r * 1.1} t0 ${r}`, '#b98bf0', 2); }); }
  },
  anemone(g) { g.fill('M-44 8 C-40 -26 40 -26 44 8Z', '#8a2f6b'); for (let i = 0; i < 17; i++) { const x = -44 + i * 5.5, b = (i - 8) * 3; g.line(`M${x} -12 C${x + b * .3} -40 ${x + b + 6} -48 ${x + b} ${-62 - (i % 3) * 9}`, i % 2 ? '#ff8fb8' : '#f5609a', 8); g.dot(x + b, -62 - (i % 3) * 9, 5.5, '#ffe0ec'); } },
  chest(g) {
    g.fill('M-46 -52 C-46 -84 46 -84 46 -52 L40 -44 L-40 -44Z', '#8a4b1f'); g.fill('M-40 -50 L40 -50 L40 -36 L-40 -36Z', '#3a1c0a');
    for (let i = 0; i < 9; i++) g.dot(-32 + i * 8, -38 - (i % 3) * 5, 7, i % 4 ? '#ffc933' : '#ff5470');
    g.fill('M-46 -36 h92 v42 h-92z', g.lin(0, -36, 0, 6, ['#b5682e', '#7c431b'])); for (const x of [-38, 30]) g.fill(`M${x} -36 h9 v42 h-9z`, '#f0b429'); g.fill('M-9 -40 h18 v20 h-18z', '#f0b429'); g.dot(0, -31, 3.5, '#3a1c0a');
  },
  castle(g) {
    const wall = (x, y, w, h, c = ['#f7c9a8', '#c9876a']) => g.fill(`M${x} ${y} h${w} v${h} h${-w}z`, g.lin(x, 0, x + w, 0, c));
    wall(-46, -62, 92, 70); for (let x = -46; x < 46; x += 20) wall(x, -72, 12, 12);
    for (const [x, h] of [[-64, 92], [38, 110]]) { wall(x, -h, 28, h + 8); g.fill(`M${x - 6} ${-h} L${x + 14} ${-h - 42} L${x + 34} ${-h}Z`, '#e5486b'); g.fill(`M${x + 14} ${-h - 42} L${x + 34} ${-h} L${x + 18} ${-h}Z`, '#b92c50'); g.dot(x + 14, -h + 24, 6, '#5a2f3e', 9); }
    g.fill('M-20 8 V-20 C-20 -46 16 -46 16 -20 V8Z', '#4a2436'); g.dot(-26, -44, 5, '#5a2f3e', 7); g.dot(24, -44, 5, '#5a2f3e', 7);
  },
  volcano(g) { g.fill('M-74 8 C-44 -20 -34 -80 -20 -112 C-10 -106 10 -106 20 -112 C34 -80 44 -20 74 8Z', g.lin(-60, 0, 60, 0, ['#8a6672', '#4a3340'])); g.fill('M-20 -112 C-10 -102 10 -102 20 -112 C18 -92 22 -74 10 -58 C4 -76 -2 -60 -8 -44 C-14 -70 -18 -90 -20 -112Z', '#ff7a2a'); g.dot(0, -111, 20, '#ffd257', 5); },
  arch(g) { g.fill('M-92 8 C-96 -58 -60 -106 0 -106 C62 -106 96 -58 90 8 L50 8 C54 -36 34 -62 2 -62 C-32 -62 -52 -36 -46 8Z', g.lin(0, -106, 0, 8, ['#a5b2bd', '#5f6f80'])); g.fill('M-76 -44 C-60 -96 34 -112 64 -70 C30 -92 -40 -86 -76 -44Z', '#c9d4db'); for (const [x, y] of [[-60, -76], [-34, -96], [24, -98], [60, -72]]) { g.dot(x, y, 11, '#4bbf73', 7); g.dot(x + 7, y - 4, 7, '#8fe07a', 5); } },
  ship(g) {
    g.ctx.rotate(-.1); g.line('M-22 -50 L-34 -148', '#6d3f20', 7); g.line('M38 -46 L34 -122', '#6d3f20', 6); g.fill('M-31 -138 C6 -130 10 -96 -2 -76 L-24 -78Z', 'rgba(255,246,222,.9)'); g.fill('M35 -116 C62 -108 64 -84 56 -68 L37 -70Z', 'rgba(255,246,222,.8)');
    g.fill('M-96 -66 C-60 -44 50 -40 104 -76 C98 -28 70 10 40 14 L-52 14 C-80 4 -94 -30 -96 -66Z', g.lin(0, -70, 0, 14, ['#a9662f', '#5c3216'])); for (const y of [-40, -22, -5]) g.line(`M${-88 - y * .3} ${y} C-40 ${y + 10} 40 ${y + 10} ${92 + y * .2} ${y - 4}`, 'rgba(50,22,6,.5)', 2.5);
    for (const x of [-46, -8, 32]) { g.dot(x, -26, 9, '#f0b429'); g.dot(x, -26, 6, '#1f2c3a'); } g.fill('M58 -20 l22 -6 l-4 24 l-18 4z', '#27150a');
  },
};
export function drawDecor(ctx, id, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = 'rgba(60,35,10,.22)'; ctx.beginPath(); ctx.ellipse(0, 6 * s, 74 * s, 11 * s, 0, 0, 7); ctx.fill(); ctx.scale(s, s); D[id](pen(ctx)); ctx.restore(); }
export function decorStill(id, w = 110) { const c = document.createElement('canvas'); c.width = w * 2; c.height = w * 2; const x = c.getContext('2d'); drawDecor(x, id, w, w * 1.78, w / 108); return c; }

// The part of the tank that never moves, painted once per size.
export function backdrop(W, H, dpr, theme, decor, floor) {
  const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr;
  const x = c.getContext('2d'); x.scale(dpr, dpr); const T = THEMES[theme], g = pen(x), rnd = (i, n = 1) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5; return v - Math.floor(v); };
  x.fillStyle = g.lin(0, 0, 0, H, T.water); x.fillRect(0, 0, W, H);
  const sun = x.createRadialGradient(W * .32, -H * .1, 0, W * .32, -H * .1, H * .8); sun.addColorStop(0, 'rgba(255,255,255,.5)'); sun.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = sun; x.fillRect(0, 0, W, H);
  [[T.far, .3, 130, .55], [T.mid, .17, 90, .8]].forEach(([col, hh, step, al], L) => {
    x.globalAlpha = al; x.fillStyle = col; x.beginPath(); x.moveTo(0, H);
    let py = floor - H * hh * rnd(0, L + 3); x.lineTo(0, py);
    for (let X = 0, i = 1; X < W + step; X += step, i++) { const ny = floor - H * hh * (.25 + rnd(i, L + 3) * .9); x.bezierCurveTo(X + step * .5, py, X + step * .5, ny, X + step, ny); py = ny; }
    x.lineTo(W, H); x.fill(); x.globalAlpha = 1;
  });
  x.fillStyle = g.lin(0, floor - 20, 0, H, T.sand); x.beginPath(); x.moveTo(0, H); x.lineTo(0, floor);
  for (let X = 0; X <= W + 20; X += 20) x.lineTo(X, floor + Math.sin(X * .011) * 9 + Math.sin(X * .027) * 4); x.lineTo(W, H); x.fill();
  for (let i = 0; i < W / 9; i++) { const X = rnd(i) * W, Y = floor + 18 + rnd(i, 2) * (H - floor), r = 1.5 + rnd(i, 3) * (theme === 'river' ? 9 : 4); g.dot(X, Y, r, `rgba(${rnd(i, 4) > .5 ? '255,255,255' : '90,50,20'},.22)`, r * .7); }
  const S = Math.max(.62, Math.min(1.25, Math.min(W, H * 1.2) / 640));
  Object.keys(DECOR).filter(k => decor[k]).sort((a, b) => DECOR[b].s - DECOR[a].s).forEach(k => drawDecor(x, k, W * DECOR[k].x, floor + 18, S * DECOR[k].s));
  c.S = S; return c;
}
