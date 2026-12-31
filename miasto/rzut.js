// Rzut wnętrza z prostych kształtów (korytarze i komory) i wysokość sklepienia; używają go piwnice.js i wnetrze.js.
// korytarz: odcinek a–b o szerokości 2w; kolo: komora; h – wysokość w kluczu, l – strzałka łuku, m – materiał
export const kor = (a, b, w, h, o = {}) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), u = [dx / L, dy / L]; return { a, u, L, w, h, l: Math.min(w, .62), m: 'c', ...o }; };
export const kolo = (c, r, h, o = {}) => ({ c, r, h, l: h * .6, m: 'z', ...o });
export const lamana = (pts, w, h, o) => pts.slice(1).map((p, i) => kor(pts[i], p, w, h, o)).concat(pts.slice(1, -1).map(p => kolo(p, w, h, { m: 'c', l: .3, ...o })));
export const sdf = (p, x, y) => { if (p.c) return Math.hypot(x - p.c[0], y - p.c[1]) - p.r; const s = (x - p.a[0]) * p.u[0] + (y - p.a[1]) * p.u[1], t = -(x - p.a[0]) * p.u[1] + (y - p.a[1]) * p.u[0], qx = Math.abs(s - p.L / 2) - p.L / 2, qy = Math.abs(t) - p.w; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0); };
export const sklep = (p, x, y) => { if (p.plaski) return p.h; const t = p.c ? Math.hypot(x - p.c[0], y - p.c[1]) / p.r : Math.abs(-(x - p.a[0]) * p.u[1] + (y - p.a[1]) * p.u[0]) / p.w; return p.h - p.l + p.l * Math.sqrt(Math.max(0, 1 - Math.min(1, t) ** 2)); };
