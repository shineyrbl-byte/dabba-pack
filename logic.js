// Fill the tiffin. Dal makes roti soggy, and pickle ruins sweets, so those pairs must not touch.
export const FOODS = { dal: 'Dal', roti: 'Roti', achaar: 'Pickle', mithai: 'Sweets', rice: 'Rice', sabzi: 'Sabzi' }, BAD = [['dal', 'roti', 'The dal is leaking into the roti!'], ['achaar', 'mithai', 'Pickle on the sweets? Criminal.']];
export const clash = (a, b) => BAD.find(([p, q]) => (a === p && b === q) || (a === q && b === p));
export const turn = (cells) => { const r = cells.map(([x, y]) => [-y, x]), a = Math.min(...r.map((c) => c[0])), b = Math.min(...r.map((c) => c[1])); return r.map(([x, y]) => [x - a, y - b]).sort((p, q) => p[1] - q[1] || p[0] - q[0]); };
const NEXT = [[1, 0], [-1, 0], [0, 1], [0, -1]], shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const size = (level) => [[3, 3], [4, 3], [4, 4], [5, 4], [5, 5]][Math.min(4, Math.floor(level / 2))], seconds = (level) => 50 + size(level)[0] * size(level)[1] * 3 - Math.min(20, Math.max(0, level - 9) * 3);
export function newLevel(level, rand = Math.random) {
  const [W, H] = size(level); for (;;) {
    const own = Array.from({ length: H }, () => Array(W).fill(-1)), parts = []; for (const [x, y] of shuffle(Array.from({ length: W * H }, (_, i) => [i % W, Math.floor(i / W)]), rand)) { if (own[y][x] >= 0) continue; const id = parts.length, p = [[x, y]]; own[y][x] = id; const want = 3 + Math.floor(rand() * 3); while (p.length < want) { const free = p.flatMap(([a, b]) => NEXT.map(([i, j]) => [a + i, b + j])).filter(([a, b]) => own[b]?.[a] === -1); if (!free.length) break; const c = free[Math.floor(rand() * free.length)]; own[c[1]][c[0]] = id; p.push(c); } parts.push(p); }
    if (parts.some((p) => p.length < 2) || parts.length > 7) continue; const touch = parts.map(() => new Set()); own.forEach((r, y) => r.forEach((i, x) => { for (const [a, b] of NEXT) { const j = own[y + b]?.[x + a]; if (j !== undefined && j !== i) touch[i].add(j); } }));
    const food = []; const names = Object.keys(FOODS); const fill = (i) => { if (i === parts.length) return true; for (const f of shuffle([...names], rand)) if (![...touch[i]].some((j) => food[j] && clash(f, food[j]))) { food[i] = f; if (fill(i + 1)) return true; } food[i] = undefined; return false; }; if (!fill(0)) continue; if (level > 1 && !BAD.some(([a, b]) => food.includes(a) && food.includes(b))) continue;
    const answer = parts.map((p) => { const a = Math.min(...p.map((c) => c[0])), b = Math.min(...p.map((c) => c[1])); return { x: a, y: b, cells: p.map(([x, y]) => [x - a, y - b]) }; }); const pieces = answer.map((p, i) => { let c = p.cells; for (let k = Math.floor(rand() * 4); k > 0; k--) c = turn(c); return { id: i, food: food[i], cells: c, at: null }; }); return { W, H, level, pieces, answer };
  }
}
export function map(g, skip) { const m = Array.from({ length: g.H }, () => Array(g.W).fill(null)); for (const p of g.pieces) if (p.at && p !== skip) for (const [x, y] of p.cells) m[p.at[1] + y][p.at[0] + x] = p; return m; }
export const fits = (g, p, x, y) => { const m = map(g, p); return p.cells.every(([a, b]) => m[y + b]?.[x + a] === null); };
export const place = (g, p, x, y) => { if (!fits(g, p, x, y)) return false; p.at = [x, y]; return true; };
export function trouble(g) { const m = map(g), out = []; m.forEach((r, y) => r.forEach((p, x) => { for (const [a, b] of [[1, 0], [0, 1]]) { const q = m[y + b]?.[x + a]; if (p && q && p !== q) { const c = clash(p.food, q.food); if (c) out.push({ x, y, dx: a, dy: b, say: c[2] }); } } })); return out; }
export const done = (g) => g.pieces.every((p) => p.at) && !trouble(g).length;
