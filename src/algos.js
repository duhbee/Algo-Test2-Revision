/* ===== Algorithm engines: pure functions, no DOM. Used by the labs and tested in Node. ===== */
const INF = Infinity;
const fmt = v => v === Infinity ? '∞' : v === -Infinity ? '−∞' : (v === undefined || v === null ? '' : String(v));
const K = (i, j) => i + ',' + j;

/* ---------- DP solvers: each returns a table description ----------
   { rows, cols, T, order:[[i,j]], ex:{key:text}, deps:{key:[[i,j]]}, given:Set(keys), blank:Set(keys), path:[[i,j]], answer } */

function dpLCS(s, t) {
  const n = s.length, m = t.length;
  const T = [...Array(n + 1)].map(() => Array(m + 1).fill(0));
  const ex = {}, deps = {}, order = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    const k = K(i, j); order.push([i, j]);
    if (i === 0 || j === 0) { T[i][j] = 0; ex[k] = 'Base case: one string is empty, so LCS = 0.'; continue; }
    if (s[i - 1] === t[j - 1]) {
      T[i][j] = T[i - 1][j - 1] + 1; deps[k] = [[i - 1, j - 1]];
      ex[k] = `'${s[i - 1]}' = '${t[j - 1]}': take both. dp = diagonal ${T[i - 1][j - 1]} + 1 = ${T[i][j]}.`;
    } else {
      const up = T[i - 1][j], left = T[i][j - 1];
      T[i][j] = Math.max(up, left); deps[k] = [[i - 1, j], [i, j - 1]];
      ex[k] = `'${s[i - 1]}' ≠ '${t[j - 1]}': drop one char. dp = max(up ${up}, left ${left}) = ${T[i][j]}.`;
    }
  }
  let i = n, j = m, str = ''; const path = [];
  while (i > 0 && j > 0) {
    if (s[i - 1] === t[j - 1]) { path.push([i, j]); str = s[i - 1] + str; i--; j--; }
    else if (T[i - 1][j] >= T[i][j - 1]) i--; else j--;
  }
  return { rows: ['∅', ...s], cols: ['∅', ...t], T, order, ex, deps, path,
    answer: `LCS length = ${T[n][m]}. One LCS (traced back from the bottom-right): "${str}".` };
}

function dpLCSubstring(s, t) {
  const n = s.length, m = t.length;
  const T = [...Array(n + 1)].map(() => Array(m + 1).fill(0));
  const ex = {}, deps = {}, order = []; let best = 0, bi = 0, bj = 0;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    const k = K(i, j); order.push([i, j]);
    if (i === 0 || j === 0) { ex[k] = 'Base case: empty prefix → 0.'; continue; }
    if (s[i - 1] === t[j - 1]) { T[i][j] = T[i - 1][j - 1] + 1; deps[k] = [[i - 1, j - 1]]; ex[k] = `'${s[i - 1]}' = '${t[j - 1]}': extend the run ending on the diagonal. ${T[i - 1][j - 1]} + 1 = ${T[i][j]}.`; }
    else { T[i][j] = 0; ex[k] = `'${s[i - 1]}' ≠ '${t[j - 1]}': a substring must be contiguous, so the run breaks → 0.`; }
    if (T[i][j] > best) { best = T[i][j]; bi = i; bj = j; }
  }
  const path = []; for (let d = 0; d < best; d++) path.push([bi - d, bj - d]);
  return { rows: ['∅', ...s], cols: ['∅', ...t], T, order, ex, deps, path,
    answer: `Longest common substring length = ${best} ("${s.slice(bi - best, bi)}"). Answer = max over the whole table, not the corner.` };
}

function dpEdit(s, t) {
  const n = s.length, m = t.length;
  const T = [...Array(n + 1)].map(() => Array(m + 1).fill(0));
  const ex = {}, deps = {}, order = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    const k = K(i, j); order.push([i, j]);
    if (i === 0) { T[i][j] = j; ex[k] = `Base: turn "" into the first ${j} chars of t → ${j} inserts.`; continue; }
    if (j === 0) { T[i][j] = i; ex[k] = `Base: turn the first ${i} chars of s into "" → ${i} deletes.`; continue; }
    if (s[i - 1] === t[j - 1]) { T[i][j] = T[i - 1][j - 1]; deps[k] = [[i - 1, j - 1]]; ex[k] = `'${s[i - 1]}' = '${t[j - 1]}': no operation needed. Copy diagonal = ${T[i][j]}.`; }
    else {
      const ins = T[i][j - 1], del = T[i - 1][j], rep = T[i - 1][j - 1];
      T[i][j] = 1 + Math.min(ins, del, rep); deps[k] = [[i, j - 1], [i - 1, j], [i - 1, j - 1]];
      ex[k] = `'${s[i - 1]}' ≠ '${t[j - 1]}': 1 + min(insert←${ins}, delete↑${del}, replace↖${rep}) = ${T[i][j]}.`;
    }
  }
  return { rows: ['∅', ...s], cols: ['∅', ...t], T, order, ex, deps, path: [], answer: `Edit distance = ${T[n][m]}.` };
}

function dpKnap(w, v, W) {
  const n = w.length;
  const T = [...Array(n + 1)].map(() => Array(W + 1).fill(0));
  const ex = {}, deps = {}, order = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= W; j++) {
    const k = K(i, j); order.push([i, j]);
    if (i === 0) { ex[k] = 'Base: no items → value 0.'; continue; }
    const wi = w[i - 1], vi = v[i - 1];
    if (wi > j) { T[i][j] = T[i - 1][j]; deps[k] = [[i - 1, j]]; ex[k] = `Item ${i} (w=${wi}) does not fit in capacity ${j}. Copy above = ${T[i][j]}.`; }
    else {
      const skip = T[i - 1][j], take = T[i - 1][j - wi] + vi;
      T[i][j] = Math.max(skip, take); deps[k] = [[i - 1, j], [i - 1, j - wi]];
      ex[k] = `max(skip ${skip}, take dp[${i - 1}][${j - wi}] + ${vi} = ${take}) = ${T[i][j]}.`;
    }
  }
  const path = []; let j = W; const chosen = [];
  for (let i = n; i > 0; i--) { path.push([i, j]); if (T[i][j] !== T[i - 1][j]) { chosen.push(i); j -= w[i - 1]; } }
  return { rows: ['0 items', ...w.map((x, i) => `item ${i + 1} (w${x},v${v[i]})`)], cols: [...Array(W + 1).keys()], T, order, ex, deps, path,
    answer: `Best value = ${T[n][W]}. Items taken: ${chosen.reverse().join(', ') || 'none'}.` };
}

function dpCoin(coins, amount) {
  const n = coins.length;
  const T = [...Array(n + 1)].map(() => Array(amount + 1).fill(INF));
  const ex = {}, deps = {}, order = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= amount; j++) {
    const k = K(i, j); order.push([i, j]);
    if (i === 0) { T[i][j] = j === 0 ? 0 : INF; ex[k] = j === 0 ? 'Base: amount 0 needs 0 coins.' : 'Base: no coins, amount > 0 is impossible → ∞.'; continue; }
    const c = coins[i - 1];
    if (c > j) { T[i][j] = T[i - 1][j]; deps[k] = [[i - 1, j]]; ex[k] = `Coin ${c} > amount ${j}. Copy above = ${fmt(T[i][j])}.`; }
    else {
      const skip = T[i - 1][j], take = T[i][j - c] + 1;
      T[i][j] = Math.min(skip, take); deps[k] = [[i - 1, j], [i, j - c]];
      ex[k] = `min(skip ${fmt(skip)}, take: SAME row dp[${i}][${j - c}] + 1 = ${fmt(take)}) = ${fmt(T[i][j])}. Same row because coins are unlimited.`;
    }
  }
  const a = T[n][amount];
  return { rows: ['no coins', ...coins.map(c => `coin ${c}`)], cols: [...Array(amount + 1).keys()], T, order, ex, deps, path: [],
    answer: a === INF ? 'Amount cannot be made → return -1.' : `Fewest coins = ${a}.` };
}

function dpTargetSum(nums, target) {
  const sum = nums.reduce((a, b) => a + b, 0);
  if ((sum + target) % 2 !== 0 || Math.abs(target) > sum) return { error: `(sum + target) = ${sum + target} must be even and |target| ≤ sum. Answer = 0.` };
  const p = (sum + target) / 2, n = nums.length;
  const T = [...Array(n + 1)].map(() => Array(p + 1).fill(0));
  const ex = {}, deps = {}, order = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= p; j++) {
    const k = K(i, j); order.push([i, j]);
    if (i === 0) { T[i][j] = j === 0 ? 1 : 0; ex[k] = j === 0 ? 'Base: one way to make 0 with no items (pick nothing).' : 'Base: no items cannot make a positive sum.'; continue; }
    const x = nums[i - 1];
    if (x > j) { T[i][j] = T[i - 1][j]; deps[k] = [[i - 1, j]]; ex[k] = `${x} > ${j}: only "not choose". Copy above = ${T[i][j]}.`; }
    else { T[i][j] = T[i - 1][j] + T[i - 1][j - x]; deps[k] = [[i - 1, j], [i - 1, j - x]]; ex[k] = `Count ways: not choose ${T[i - 1][j]} + choose dp[${i - 1}][${j - x}] ${T[i - 1][j - x]} = ${T[i][j]}.`; }
  }
  return { rows: ['0 items', ...nums.map((x, i) => `#${i + 1} = ${x}`)], cols: [...Array(p + 1).keys()], T, order, ex, deps, path: [],
    note: `sum = ${sum}, so the "+" group must sum to p = (sum + target)/2 = ${p}. Count subsets with sum ${p}.`,
    answer: `Number of expressions = ${T[n][p]}.` };
}

function dpLIS(nums) {
  const n = nums.length; const T = [nums.slice(), Array(n).fill(0)];
  const ex = {}, deps = {}, order = [], given = new Set();
  nums.forEach((_, j) => given.add(K(0, j)));
  for (let i = 0; i < n; i++) {
    let best = 0; const cand = [], d = [];
    for (let j = 0; j < i; j++) if (nums[j] < nums[i]) { cand.push(`dp[${j}]=${T[1][j]}`); d.push([1, j]); best = Math.max(best, T[1][j]); }
    T[1][i] = best + 1; deps[K(1, i)] = d; order.push([1, i]);
    ex[K(1, i)] = cand.length ? `Earlier smaller values: ${cand.join(', ')}. dp[${i}] = ${best} + 1 = ${T[1][i]}.` : `No earlier value < ${nums[i]}. dp[${i}] = 1 (just itself).`;
  }
  return { rows: ['nums', 'dp (LIS ending here)'], cols: [...Array(n).keys()], T, order, ex, deps, given, path: [],
    answer: `LIS length = max(dp) = ${Math.max(...T[1])}. O(n²).` };
}

function dpRob(nums) {
  const n = nums.length; const T = [nums.slice(), Array(n).fill(0)];
  const ex = {}, deps = {}, order = [], given = new Set(); nums.forEach((_, j) => given.add(K(0, j)));
  for (let i = 0; i < n; i++) {
    const a = i >= 1 ? T[1][i - 1] : 0, b = (i >= 2 ? T[1][i - 2] : 0) + nums[i];
    T[1][i] = Math.max(a, b); order.push([1, i]); const d = []; if (i >= 1) d.push([1, i - 1]); if (i >= 2) d.push([1, i - 2]); deps[K(1, i)] = d;
    ex[K(1, i)] = `max(skip house ${i}: ${a}, rob it: ${i >= 2 ? T[1][i - 2] : 0} + ${nums[i]} = ${b}) = ${T[1][i]}.`;
  }
  return { rows: ['money', 'dp (best up to here)'], cols: [...Array(n).keys()], T, order, ex, deps, given, path: [], answer: `Max money = ${T[1][n - 1]}.` };
}

function dpKadane(nums) {
  const n = nums.length; const T = [nums.slice(), Array(n).fill(0)];
  const ex = {}, deps = {}, order = [], given = new Set(); nums.forEach((_, j) => given.add(K(0, j)));
  for (let i = 0; i < n; i++) {
    order.push([1, i]);
    if (i === 0) { T[1][0] = nums[0]; ex[K(1, 0)] = 'Base: dp[0] = nums[0].'; continue; }
    const ext = T[1][i - 1] + nums[i]; T[1][i] = Math.max(nums[i], ext); deps[K(1, i)] = [[1, i - 1]];
    ex[K(1, i)] = `max(start fresh ${nums[i]}, extend ${T[1][i - 1]} + ${nums[i]} = ${ext}) = ${T[1][i]}.`;
  }
  return { rows: ['nums', 'dp (best sum ending here)'], cols: [...Array(n).keys()], T, order, ex, deps, given, path: [], answer: `Max subarray sum = max(dp) = ${Math.max(...T[1])}.` };
}

function dpClimbNo11(n) {
  // dp[i][1]: ways to reach step i whose last jump was 1; dp[i][2]: last jump was 2. Row 2 = total.
  const T = [Array(n).fill(0), Array(n).fill(0), Array(n).fill(0)];
  const ex = {}, deps = {}, order = [];
  const c = i => i - 1; // column index for step i
  for (let i = 1; i <= n; i++) {
    let a, b;
    if (i === 1) { a = 1; b = 0; ex[K(0, c(i))] = 'Base: [1] only.'; ex[K(1, c(i))] = 'Base: cannot reach step 1 with a 2-jump.'; }
    else if (i === 2) { a = 0; b = 1; ex[K(0, c(i))] = 'Base: "1+1" is banned → 0.'; ex[K(1, c(i))] = 'Base: [2] → 1.'; }
    else {
      a = T[1][c(i - 1)]; b = T[0][c(i - 2)] + T[1][c(i - 2)];
      deps[K(0, c(i))] = [[1, c(i - 1)]]; deps[K(1, c(i))] = [[0, c(i - 2)], [1, c(i - 2)]];
      ex[K(0, c(i))] = `Last jump 1 → the jump before must be 2: dp[${i - 1}][2] = ${a}.`;
      ex[K(1, c(i))] = `Last jump 2 → came from step ${i - 2} with any last jump: ${T[0][c(i - 2)]} + ${T[1][c(i - 2)]} = ${b}.`;
    }
    T[0][c(i)] = a; T[1][c(i)] = b; T[2][c(i)] = a + b;
    deps[K(2, c(i))] = [[0, c(i)], [1, c(i)]]; ex[K(2, c(i))] = `Total ways to step ${i} = ${a} + ${b} = ${a + b}.`;
    order.push([0, c(i)], [1, c(i)], [2, c(i)]);
  }
  return { rows: ['dp[i][1] (last=1)', 'dp[i][2] (last=2)', 'total'], cols: [...Array(n).keys()].map(x => 'i=' + (x + 1)), T, order, ex, deps, path: [],
    answer: `Ways to reach step ${n} = ${T[2][n - 1]}. O(n).` };
}

function dpLPS(s) {
  const n = s.length; const T = [...Array(n)].map(() => Array(n).fill(''));
  const ex = {}, deps = {}, order = [], blank = new Set();
  for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) blank.add(K(i, j));
  const get = (i, j) => (i > j ? 0 : T[i][j]);
  for (let i = n - 1; i >= 0; i--) {
    T[i][i] = 1; order.push([i, i]); ex[K(i, i)] = `Base: single char '${s[i]}' is a palindrome → 1.`;
    for (let j = i + 1; j < n; j++) {
      order.push([i, j]); const k = K(i, j);
      if (s[i] === s[j]) { T[i][j] = get(i + 1, j - 1) + 2; deps[k] = i + 1 <= j - 1 ? [[i + 1, j - 1]] : []; ex[k] = `s[${i}] = s[${j}] = '${s[i]}': wrap both ends around dp[${i + 1}][${j - 1}] = ${get(i + 1, j - 1)}. +2 = ${T[i][j]}.`; }
      else { T[i][j] = Math.max(T[i + 1][j], T[i][j - 1]); deps[k] = [[i + 1, j], [i, j - 1]]; ex[k] = `'${s[i]}' ≠ '${s[j]}': drop one end. max(dp[${i + 1}][${j}] = ${T[i + 1][j]}, dp[${i}][${j - 1}] = ${T[i][j - 1]}) = ${T[i][j]}.`; }
    }
  }
  return { rows: [...s].map((c, i) => `${i} '${c}'`), cols: [...s].map((c, i) => `${i} '${c}'`), T, order, ex, deps, blank, path: [[0, n - 1]],
    answer: `Longest palindromic subsequence = dp[0][${n - 1}] = ${T[0][n - 1]}. Fill order: i from n−1 down to 0, j from i+1 up.` };
}

function dpTriangulation(vals) {
  const n = vals.length; const T = [...Array(n)].map(() => Array(n).fill(''));
  const ex = {}, deps = {}, order = [], blank = new Set();
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) blank.add(K(i, j));
  for (let i = 0; i + 1 < n; i++) { T[i][i + 1] = 0; ex[K(i, i + 1)] = 'Base: two vertices = an edge, no triangle → 0.'; order.push([i, i + 1]); }
  for (let i = n - 3; i >= 0; i--) for (let j = i + 2; j < n; j++) {
    let best = INF; const parts = [], d = [];
    for (let k = i + 1; k < j; k++) {
      const c = T[i][k] + T[k][j] + vals[i] * vals[j] * vals[k];
      parts.push(`k=${k}: ${T[i][k]}+${T[k][j]}+${vals[i]}·${vals[k]}·${vals[j]}=${c}`); d.push([i, k], [k, j]);
      best = Math.min(best, c);
    }
    T[i][j] = best; order.push([i, j]); deps[K(i, j)] = d; ex[K(i, j)] = `Try every apex k: ${parts.join('; ')}. Min = ${best}.`;
  }
  return { rows: vals.map((v, i) => `${i} (${v})`), cols: vals.map((v, i) => `${i} (${v})`), T, order, ex, deps, blank, path: [[0, n - 1]],
    answer: `Minimum triangulation score = dp[0][${n - 1}] = ${T[0][n - 1]}. O(n³).` };
}

function dpStock2(prices) {
  const n = prices.length; const T = [Array(n + 1).fill(0), Array(n + 1).fill(0), [''].concat(prices)];
  const ex = {}, deps = {}, order = [], given = new Set();
  for (let j = 0; j <= n; j++) given.add(K(2, j));
  T[0][0] = 0; T[1][0] = -INF; ex[K(0, 0)] = 'Start: holding nothing, profit 0.'; ex[K(1, 0)] = 'Start: holding a share is impossible → −∞.'; order.push([0, 0], [1, 0]);
  for (let d = 1; d <= n; d++) {
    const p = prices[d - 1];
    T[0][d] = Math.max(T[0][d - 1], T[1][d - 1] + p); T[1][d] = Math.max(T[1][d - 1], T[0][d - 1] - p);
    deps[K(0, d)] = [[0, d - 1], [1, d - 1]]; deps[K(1, d)] = [[1, d - 1], [0, d - 1]];
    ex[K(0, d)] = `Not holding after day ${d - 1}: max(rest ${fmt(T[0][d - 1])}, sell ${fmt(T[1][d - 1])} + ${p} = ${fmt(T[1][d - 1] + p)}) = ${fmt(T[0][d])}.`;
    ex[K(1, d)] = `Holding after day ${d - 1}: max(keep ${fmt(T[1][d - 1])}, buy ${fmt(T[0][d - 1])} − ${p} = ${fmt(T[0][d - 1] - p)}) = ${fmt(T[1][d])}.`;
    order.push([0, d], [1, d]);
  }
  return { rows: ['dp[·][0] not holding', 'dp[·][1] holding', 'price'], cols: ['start', ...prices.map((_, i) => 'day ' + i)], T, order, ex, deps, given, path: [],
    answer: `Max profit = not holding at the end = ${T[0][n]}.` };
}

/* ---------- Divide & conquer: counting inversions with a merge trace ---------- */
function countInversions(arr) {
  const log = [];
  function rec(a, depth) {
    if (a.length <= 1) return { arr: a.slice(), inv: 0 };
    const mid = Math.floor(a.length / 2);
    const L = rec(a.slice(0, mid), depth + 1), R = rec(a.slice(mid), depth + 1);
    let i = 0, j = 0, cross = 0; const out = [], notes = [];
    while (i < L.arr.length && j < R.arr.length) {
      if (L.arr[i] <= R.arr[j]) out.push(L.arr[i++]);
      else { const c = L.arr.length - i; cross += c; notes.push(`${R.arr[j]} jumps ${c}`); out.push(R.arr[j++]); }
    }
    while (i < L.arr.length) out.push(L.arr[i++]);
    while (j < R.arr.length) out.push(R.arr[j++]);
    log.push({ depth, left: L.arr, right: R.arr, merged: out, cross, notes });
    return { arr: out, inv: L.inv + R.inv + cross };
  }
  const r = rec(arr, 0);
  return { total: r.inv, sorted: r.arr, log };
}
function bruteInversions(a) { let c = 0; for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) c++; return c; }

/* ---------- Floyd–Warshall: matrices after each k ---------- */
function floydWarshall(n, edges) {
  const D = [...Array(n)].map((_, i) => [...Array(n)].map((_, j) => (i === j ? 0 : INF)));
  edges.forEach(([u, v, w]) => { D[u][v] = w; });
  const snaps = [{ k: null, D: D.map(r => r.slice()), changed: new Set() }];
  for (let k = 0; k < n; k++) {
    const changed = new Set();
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++)
      if (D[i][k] + D[k][j] < D[i][j]) { D[i][j] = D[i][k] + D[k][j]; changed.add(K(i, j)); }
    snaps.push({ k, D: D.map(r => r.slice()), changed });
  }
  return snaps;
}

/* ---------- Gale–Shapley stable matching ---------- */
function galeShapley(P, Q, pName, qName) {
  // P proposes. P[i] = preference list (indices into Q), Q[j] = preference list (indices into P).
  const n = P.length, next = Array(n).fill(0), partner = Array(n).fill(-1), free = [...Array(n).keys()], log = [];
  while (free.length) {
    const p = free.shift(), q = P[p][next[p]++], cur = partner[q];
    let res;
    if (cur < 0) { partner[q] = p; res = `${qName(q)} was free → engaged`; }
    else if (Q[q].indexOf(p) < Q[q].indexOf(cur)) { partner[q] = p; free.push(cur); res = `${qName(q)} prefers ${pName(p)} to ${pName(cur)} → swap, ${pName(cur)} is free again`; }
    else { free.push(p); res = `${qName(q)} prefers ${pName(cur)} → rejects`; }
    log.push({ who: pName(p), to: qName(q), res, pairs: partner.map((x, j) => (x < 0 ? null : `(${pName(x)}, ${qName(j)})`)).filter(Boolean).join(' '), free: free.map(pName).join(', ') || '—' });
  }
  return { log, pairs: partner.map((x, j) => `(${pName(x)}, ${qName(j)})`).join(' ') };
}

/* ---------- Graph presets ---------- */
const GRAPHS = {
  bfs: { directed: false, weighted: false, src: '1',
    nodes: [['1', 50, 150], ['2', 150, 70], ['3', 150, 230], ['4', 270, 40], ['5', 270, 150], ['6', 390, 150], ['7', 270, 262], ['8', 390, 262]],
    edges: [['1', '2'], ['1', '3'], ['2', '3'], ['2', '4'], ['2', '5'], ['3', '5'], ['3', '7'], ['3', '8'], ['4', '5'], ['5', '6'], ['7', '8']] },
  dijkstra: { directed: true, weighted: true, src: 'A',
    nodes: [['A', 45, 150], ['B', 165, 55], ['C', 165, 245], ['D', 305, 55], ['E', 305, 245], ['F', 420, 150]],
    edges: [['A', 'B', 4], ['A', 'C', 2], ['C', 'B', 1], ['B', 'D', 5], ['C', 'D', 8], ['C', 'E', 10], ['D', 'E', 2], ['D', 'F', 6], ['E', 'F', 3]] },
  neg: { directed: true, weighted: true, src: 'S',
    nodes: [['S', 50, 150], ['A', 220, 50], ['B', 220, 250], ['T', 390, 150]],
    edges: [['B', 'A', -2], ['B', 'T', 5], ['T', 'B', 4], ['A', 'T', 2], ['S', 'A', 4], ['S', 'B', 1]] },
  dag: { directed: true, weighted: true, src: '0',
    nodes: [['0', 45, 150], ['1', 160, 55], ['2', 160, 245], ['3', 295, 55], ['4', 295, 245], ['5', 415, 150]],
    edges: [['0', '1', 4], ['0', '2', 2], ['2', '1', 1], ['1', '3', 5], ['2', '3', 8], ['2', '4', 10], ['3', '4', 2], ['3', '5', 6], ['4', '5', -3]] },
  mst: { directed: false, weighted: true, src: '1',
    nodes: [['1', 140, 45], ['2', 300, 45], ['3', 60, 150], ['4', 220, 150], ['5', 380, 150], ['6', 140, 258], ['7', 300, 258]],
    edges: [['1', '4', 1], ['6', '7', 1], ['1', '2', 2], ['3', '4', 2], ['2', '4', 3], ['1', '3', 4], ['4', '7', 4], ['3', '6', 5], ['5', '7', 6], ['4', '5', 7], ['4', '6', 8], ['2', '5', 10]] },
  flow: { directed: true, weighted: true, src: 's', sink: 't',
    nodes: [['s', 45, 150], ['1', 165, 55], ['2', 165, 245], ['3', 305, 55], ['4', 305, 245], ['t', 420, 150]],
    edges: [['s', '1', 10], ['s', '2', 10], ['1', '2', 2], ['1', '3', 4], ['1', '4', 8], ['2', '4', 9], ['4', '3', 6], ['3', 't', 10], ['4', 't', 10]] },
};
function idCmp(a, b) { const x = Number(a), y = Number(b); if (!isNaN(x) && !isNaN(y)) return x - y; return a < b ? -1 : a > b ? 1 : 0; }
function nodeIds(g) { return g.nodes.map(n => n[0]); }
function adjOf(g) {
  const adj = {}; nodeIds(g).forEach(id => (adj[id] = []));
  g.edges.forEach((e, idx) => {
    adj[e[0]].push({ v: e[1], w: e[2], idx });
    if (!g.directed) adj[e[1]].push({ v: e[0], w: e[2], idx });
  });
  Object.values(adj).forEach(l => l.sort((a, b) => idCmp(a.v, b.v)));
  return adj;
}

/* Every graph algorithm returns steps: { msg, node:{id:cls}, edge:{idx:cls}, nlabel:{id:text}, elabel:{idx:text}, table:{cols,rows}, ds } */
function snapTable(cols, ids, fns) { return { cols, rows: ids.map(id => [id, ...fns.map(f => f(id))]) }; }

function runBFS(g) {
  const adj = adjOf(g), ids = nodeIds(g), s = g.src, steps = [];
  const dist = {}, par = {}, node = {}, edge = {}; ids.forEach(id => { dist[id] = INF; par[id] = '—'; });
  const q = [s]; dist[s] = 0; node[s] = 'front';
  const snap = msg => steps.push({ msg, node: { ...node }, edge: { ...edge }, nlabel: Object.fromEntries(ids.map(i => [i, fmt(dist[i])])),
    table: snapTable(['node', 'level (steps)', 'parent'], ids, [i => fmt(dist[i]), i => par[i]]), ds: `Queue: [${q.join(', ')}]` });
  snap(`Start at ${s}: level 0, push it on the queue.`);
  while (q.length) {
    const u = q.shift(); node[u] = 'cur'; snap(`Pop ${u} (level ${dist[u]}). Look at its neighbours in order.`);
    const found = [];
    for (const { v, idx } of adj[u]) if (dist[v] === INF) { dist[v] = dist[u] + 1; par[v] = u; q.push(v); node[v] = 'front'; edge[idx] = 'tree'; found.push(v); }
    node[u] = 'done';
    snap(found.length ? `Discovered ${found.join(', ')} at level ${dist[u] + 1}; pushed to the back of the queue.` : `${u} has no undiscovered neighbours.`);
  }
  snap('Queue empty. Levels = fewest edges from the source (BFS shortest path on an unweighted graph). O(n + m).');
  return steps;
}

function runDFS(g) {
  const adj = adjOf(g), ids = nodeIds(g), s = g.src, steps = [];
  const disc = {}, fin = {}, par = {}, node = {}, edge = {}; ids.forEach(id => { disc[id] = '—'; fin[id] = '—'; par[id] = '—'; });
  let time = 0; const stack = [];
  const snap = msg => steps.push({ msg, node: { ...node }, edge: { ...edge }, nlabel: Object.fromEntries(ids.map(i => [i, disc[i] === '—' ? '' : disc[i] + '/' + (fin[i] === '—' ? '' : fin[i])])),
    table: snapTable(['node', 'discover', 'finish', 'parent'], ids, [i => disc[i], i => fin[i], i => par[i]]), ds: `Stack (current branch): [${stack.join(' → ')}]` });
  function visit(u) {
    disc[u] = ++time; stack.push(u); node[u] = 'cur'; snap(`Enter ${u} (discover time ${disc[u]}). Go as deep as possible.`);
    for (const { v, idx } of adj[u]) if (disc[v] === '—') { par[v] = u; edge[idx] = 'tree'; node[u] = 'front'; visit(v); node[u] = 'cur'; snap(`Back at ${u} after finishing ${v} (backtrack).`); }
    fin[u] = ++time; stack.pop(); node[u] = 'done'; snap(`${u} has no unvisited neighbours → finish (time ${fin[u]}), pop it.`);
  }
  visit(s);
  snap('Done. Labels show discover/finish times. Reverse finish order gives a topological order on a DAG. O(n + m).');
  return steps;
}

function runDijkstra(g) {
  const adj = adjOf(g), ids = nodeIds(g), s = g.src, steps = [];
  const dist = {}, prev = {}, vis = {}, node = {}, edge = {}, prevEdge = {};
  ids.forEach(id => { dist[id] = INF; prev[id] = '—'; });
  dist[s] = 0; let pq = [[0, s]];
  const pqStr = () => pq.slice().sort((a, b) => a[0] - b[0] || idCmp(a[1], b[1])).map(([d, v]) => `(${v},${d})`).join(' ');
  const snap = msg => steps.push({ msg, node: { ...node }, edge: { ...edge }, nlabel: Object.fromEntries(ids.map(i => [i, fmt(dist[i])])),
    table: snapTable(['node', 'dist', 'prev', 'final?'], ids, [i => fmt(dist[i]), i => prev[i], i => (vis[i] ? 'yes' : '')]), ds: `Priority queue (node,dist): ${pqStr() || 'empty'}` });
  snap(`dist[${s}] = 0, all others ∞. Push (${s},0).`);
  while (pq.length) {
    pq.sort((a, b) => a[0] - b[0] || idCmp(a[1], b[1]));
    const [d, u] = pq.shift();
    if (vis[u]) { snap(`Pop (${u},${d}): ${u} is already final, so this entry is stale. Skip.`); continue; }
    vis[u] = true; node[u] = 'cur'; Object.keys(edge).forEach(k => { if (edge[k] === 'cur') edge[k] = ''; });
    snap(`Pop (${u},${d}): the smallest tentative distance. ${u} is now FINAL (no negative edges, so nothing can beat it).`);
    for (const { v, w, idx } of adj[u]) {
      if (vis[v]) continue;
      const alt = dist[u] + w;
      if (alt < dist[v]) {
        const old = dist[v]; dist[v] = alt; prev[v] = u;
        if (prevEdge[v] !== undefined) edge[prevEdge[v]] = 'reject';
        prevEdge[v] = idx; edge[idx] = 'tree'; node[v] = 'front'; pq.push([alt, v]);
        snap(`Relax ${u}→${v}: ${dist[u]} + ${w} = ${alt} < ${fmt(old)}. Update dist[${v}] = ${alt}, prev = ${u}.`);
      } else snap(`Relax ${u}→${v}: ${dist[u]} + ${w} = ${alt} ≥ ${fmt(dist[v])}. No change.`);
    }
    node[u] = 'done';
  }
  snap('Queue empty. Highlighted edges form the shortest-path tree. Binary heap: O(m log n).');
  return steps;
}

function runBellmanFord(g) {
  const ids = nodeIds(g), s = g.src, steps = [], n = ids.length;
  const dist = {}, prev = {}, node = {}, edge = {}, prevEdge = {};
  ids.forEach(id => { dist[id] = INF; prev[id] = '—'; }); dist[s] = 0;
  const order = g.edges.map((e, i) => `${e[0]}→${e[1]}`).join(', ');
  let pass = 0;
  const snap = msg => steps.push({ msg, node: { ...node }, edge: { ...edge }, nlabel: Object.fromEntries(ids.map(i => [i, fmt(dist[i])])),
    table: snapTable(['node', 'dist', 'prev'], ids, [i => fmt(dist[i]), i => prev[i]]), ds: `Pass ${pass} of at most ${n - 1}. Edge order: ${order}` });
  snap(`dist[${s}] = 0. Each pass scans every edge in the fixed order.`);
  for (pass = 1; pass <= n - 1; pass++) {
    let changed = false;
    g.edges.forEach(([u, v, w], idx) => {
      const keep = edge[idx]; edge[idx] = 'cur';
      if (dist[u] !== INF && dist[u] + w < dist[v]) {
        const old = dist[v]; dist[v] = dist[u] + w; prev[v] = u; changed = true;
        if (prevEdge[v] !== undefined && prevEdge[v] !== idx) edge[prevEdge[v]] = '';
        prevEdge[v] = idx;
        snap(`Pass ${pass}: ${u}→${v} (w=${w}): ${dist[u]} + ${w} = ${dist[v]} < ${fmt(old)}. Update.`);
        edge[idx] = 'tree';
      } else {
        snap(`Pass ${pass}: ${u}→${v} (w=${w}): ${dist[u] === INF ? `dist[${u}] = ∞, skip` : `${dist[u]} + ${w} = ${dist[u] + w} ≥ ${fmt(dist[v])}, no change`}.`);
        edge[idx] = keep === 'cur' ? '' : keep;
      }
    });
    if (!changed) { snap(`Pass ${pass} changed nothing → stop early. Distances are final.`); break; }
  }
  let neg = false;
  g.edges.forEach(([u, v, w]) => { if (dist[u] !== INF && dist[u] + w < dist[v]) neg = true; });
  snap(neg ? 'One extra pass still improves a distance → a NEGATIVE CYCLE is reachable.' : 'Extra check pass: no edge can still relax → no negative cycle. Time O(nm).');
  return steps;
}

function runSPFA(g) {
  const adj = adjOf(g), ids = nodeIds(g), s = g.src, steps = [];
  const dist = {}, prev = {}, inQ = {}, node = {}, edge = {}, prevEdge = {}; let checks = 0;
  ids.forEach(id => { dist[id] = INF; prev[id] = '—'; }); dist[s] = 0;
  const q = [s]; inQ[s] = true;
  const snap = msg => steps.push({ msg, node: { ...node }, edge: { ...edge }, nlabel: Object.fromEntries(ids.map(i => [i, fmt(dist[i])])),
    table: snapTable(['node', 'dist', 'prev'], ids, [i => fmt(dist[i]), i => prev[i]]), ds: `Queue: [${q.join(', ')}]   edge checks so far: ${checks}` });
  snap(`Queue = [${s}]. Only vertices whose distance just dropped get re-examined.`);
  while (q.length) {
    const u = q.shift(); inQ[u] = false; node[u] = 'cur';
    const msgs = [];
    for (const { v, w, idx } of adj[u]) {
      checks++;
      if (dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w; prev[v] = u;
        if (prevEdge[v] !== undefined) edge[prevEdge[v]] = ''; prevEdge[v] = idx; edge[idx] = 'tree';
        msgs.push(`${v}: → ${dist[v]}${inQ[v] ? '' : ' (enqueue)'}`);
        if (!inQ[v]) { q.push(v); inQ[v] = true; }
      } else msgs.push(`${v}: no improvement`);
    }
    snap(`Pop ${u}, check its outgoing edges. ${msgs.join('; ') || 'no outgoing edges'}.`);
    node[u] = 'done';
  }
  snap(`Queue empty. Same answer as Bellman–Ford with ${checks} edge checks. Worst case is still O(nm).`);
  return steps;
}

function runKahnDag(g) {
  const adj = adjOf(g), ids = nodeIds(g), s = g.src, steps = [];
  const indeg = {}; ids.forEach(id => (indeg[id] = 0)); g.edges.forEach(e => indeg[e[1]]++);
  const node = {}, edge = {}, order = []; const q = ids.filter(i => indeg[i] === 0);
  const dist = {}, prev = {}; ids.forEach(id => { dist[id] = INF; prev[id] = '—'; });
  let phase = 'topo';
  const snap = msg => steps.push({ msg, node: { ...node }, edge: { ...edge },
    nlabel: Object.fromEntries(ids.map(i => [i, phase === 'topo' ? 'in=' + indeg[i] : fmt(dist[i])])),
    table: snapTable(['node', 'in-degree', 'dist', 'prev'], ids, [i => indeg[i], i => fmt(dist[i]), i => prev[i]]),
    ds: phase === 'topo' ? `Queue: [${q.join(', ')}]   Order so far: [${order.join(', ')}]` : `Topological order: [${order.join(', ')}]` });
  snap(`Count in-degrees. Every vertex with in-degree 0 goes in the queue: [${q.join(', ')}].`);
  while (q.length) {
    const u = q.shift(); order.push(u); node[u] = 'cur';
    const ready = [];
    for (const { v, idx } of adj[u]) { indeg[v]--; edge[idx] = 'cur'; if (indeg[v] === 0) { q.push(v); ready.push(v); } }
    snap(`Pop ${u}, append to order. Decrease in-degree of its successors.${ready.length ? ' Now ready: ' + ready.join(', ') + '.' : ''}`);
    adj[u].forEach(({ idx }) => (edge[idx] = '')); node[u] = 'done';
  }
  snap(order.length === ids.length ? `All ${ids.length} vertices processed → it is a DAG. Order: ${order.join(', ')}.` : `Only ${order.length} of ${ids.length} processed → the graph has a cycle.`);
  phase = 'dp'; ids.forEach(i => (node[i] = '')); dist[s] = 0;
  snap(`Phase 2: shortest paths from ${s}. dist[${s}] = 0. Process vertices in topological order and relax their outgoing edges once.`);
  const prevEdge = {};
  for (const u of order) {
    node[u] = 'cur';
    if (dist[u] === INF) { snap(`${u} is unreachable from ${s} (dist ∞). Skip.`); node[u] = 'done'; continue; }
    const msgs = [];
    for (const { v, w, idx } of adj[u]) {
      if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; if (prevEdge[v] !== undefined) edge[prevEdge[v]] = ''; prevEdge[v] = idx; edge[idx] = 'tree'; msgs.push(`${v} → ${dist[v]}`); }
      else msgs.push(`${v} stays ${fmt(dist[v])}`);
    }
    snap(`Process ${u} (dist ${dist[u]} is final, all its predecessors are done): ${msgs.join('; ') || 'no outgoing edges'}.`);
    node[u] = 'done';
  }
  snap('One pass is enough: every predecessor is processed before the vertex. Works with negative weights. O(n + m).');
  return steps;
}

function runPrim(g) {
  const adj = adjOf(g), ids = nodeIds(g), s = g.src, steps = [];
  const key = {}, par = {}, inT = {}, node = {}, edge = {}, parEdge = {}; let total = 0;
  ids.forEach(id => { key[id] = INF; par[id] = '—'; }); key[s] = 0;
  const snap = msg => steps.push({ msg, node: { ...node }, edge: { ...edge }, nlabel: Object.fromEntries(ids.map(i => [i, inT[i] ? '' : fmt(key[i])])),
    table: snapTable(['node', 'key (cheapest link)', 'parent', 'in tree?'], ids, [i => fmt(key[i]), i => par[i], i => (inT[i] ? 'yes' : '')]), ds: `Tree weight so far: ${total}` });
  snap(`Start the tree at ${s} (key 0). key[v] = cheapest edge from the tree to v.`);
  for (let c = 0; c < ids.length; c++) {
    let u = null; for (const i of ids) if (!inT[i] && (u === null || key[i] < key[u])) u = i;
    if (u === null || key[u] === INF) break;
    inT[u] = true; node[u] = 'cur';
    if (par[u] !== '—') { edge[parEdge[u]] = 'tree'; total += key[u]; }
    snap(par[u] === '—' ? `Add ${u} to the tree.` : `Smallest key outside the tree: ${u} (${key[u]}). Add edge ${par[u]}–${u}.`);
    const upd = [];
    for (const { v, w, idx } of adj[u]) if (!inT[v] && w < key[v]) {
      if (parEdge[v] !== undefined) edge[parEdge[v]] = ''; key[v] = w; par[v] = u; parEdge[v] = idx; edge[idx] = 'cur'; upd.push(`${v}: ${w}`);
    }
    snap(upd.length ? `Update keys of ${u}'s neighbours outside the tree: ${upd.join(', ')}.` : `No neighbour key improves.`);
    Object.keys(edge).forEach(k => { if (edge[k] === 'cur') edge[k] = 'cand'; });
    node[u] = 'done';
  }
  Object.keys(edge).forEach(k => { if (edge[k] === 'cand') edge[k] = ''; });
  snap(`MST complete: ${ids.length - 1} edges, total weight ${total}. Array version O(n²); binary heap O(m log n).`);
  return steps;
}

function runKruskal(g) {
  const ids = nodeIds(g), steps = [], node = {}, edge = {};
  const parent = {}; ids.forEach(i => (parent[i] = i));
  const find = x => { while (parent[x] !== x) x = parent[x]; return x; };
  const sorted = g.edges.map((e, idx) => ({ u: e[0], v: e[1], w: e[2], idx })).sort((a, b) => a.w - b.w);
  let taken = 0, total = 0;
  const comps = () => { const m = {}; ids.forEach(i => { const r = find(i); (m[r] = m[r] || []).push(i); }); return Object.values(m).map(c => '{' + c.join(',') + '}').join(' '); };
  const snap = msg => steps.push({ msg, node: { ...node }, edge: { ...edge }, nlabel: {},
    table: snapTable(['node', 'set (root)'], ids, [i => find(i)]), ds: `Forest: ${comps()}   weight ${total}` });
  snap(`Sort edges by weight: ${sorted.map(e => `${e.u}-${e.v}(${e.w})`).join(', ')}. Every vertex starts as its own tree.`);
  for (const e of sorted) {
    if (taken === ids.length - 1) break;
    const a = find(e.u), b = find(e.v);
    if (a !== b) { parent[b] = a; edge[e.idx] = 'tree'; taken++; total += e.w; snap(`Edge ${e.u}-${e.v} (${e.w}): different trees (find ${e.u}=${a}, find ${e.v}=${b}). ACCEPT, union them.`); }
    else { edge[e.idx] = 'reject'; snap(`Edge ${e.u}-${e.v} (${e.w}): both already in tree ${a}. Adding it would make a cycle. REJECT.`); }
  }
  snap(`Have n−1 = ${ids.length - 1} edges. MST weight ${total}. Sorting dominates: O(m log m) = O(m log n).`);
  return steps;
}

function runEdmondsKarp(g) {
  const ids = nodeIds(g), s = g.src, t = g.sink, steps = [];
  const cap = {}, flow = g.edges.map(() => 0);
  const res = {}; ids.forEach(i => (res[i] = []));
  g.edges.forEach(([u, v, c], idx) => { res[u].push({ v, idx, fwd: true }); res[v].push({ v: u, idx, fwd: false }); });
  Object.values(res).forEach(l => l.sort((a, b) => idCmp(a.v, b.v)));
  const resid = a => (a.fwd ? g.edges[a.idx][2] - flow[a.idx] : flow[a.idx]);
  let total = 0; const node = {}, edge = {};
  const snap = (msg, path) => steps.push({ msg, node: { ...node }, edge: { ...edge }, nlabel: {},
    elabel: Object.fromEntries(g.edges.map((e, i) => [i, `${flow[i]}/${e[2]}`])),
    table: { cols: ['edge', 'flow / cap', 'residual fwd', 'residual back'], rows: g.edges.map((e, i) => [`${e[0]}→${e[1]}`, `${flow[i]}/${e[2]}`, e[2] - flow[i], flow[i]]) },
    ds: `Total flow: ${total}${path ? '   Path: ' + path : ''}` });
  snap('All flows 0. Residual graph = original capacities. Edge labels show flow/capacity.');
  for (let iter = 1; iter < 50; iter++) {
    const par = {}; par[s] = null; const q = [s];
    while (q.length && par[t] === undefined) { const u = q.shift(); for (const a of res[u]) if (par[a.v] === undefined && resid(a) > 0) { par[a.v] = { u, a }; q.push(a.v); } }
    Object.keys(edge).forEach(k => (edge[k] = flow[k] === g.edges[k][2] ? 'reject' : flow[k] > 0 ? 'tree' : ''));
    ids.forEach(i => (node[i] = ''));
    if (par[t] === undefined) {
      const reach = Object.keys(par); reach.forEach(i => (node[i] = 'front'));
      snap(`BFS cannot reach ${t} in the residual graph. Stop. MAX FLOW = ${total}. Highlighted nodes are reachable from ${s}: they form the min cut side.`);
      break;
    }
    const pathNodes = [t]; let b = INF, x = t; const arcs = [];
    while (x !== s) { const { u, a } = par[x]; arcs.push(a); b = Math.min(b, resid(a)); x = u; pathNodes.push(x); }
    pathNodes.reverse(); arcs.forEach(a => (edge[a.idx] = 'cur')); pathNodes.forEach(i => (node[i] = 'cur'));
    const usesBack = arcs.some(a => !a.fwd);
    snap(`Iteration ${iter}: BFS finds the shortest augmenting path ${pathNodes.join('→')}. Bottleneck = ${b}.${usesBack ? ' It uses a BACKWARD edge, which cancels earlier flow.' : ''}`, pathNodes.join('→'));
    arcs.forEach(a => { flow[a.idx] += a.fwd ? b : -b; }); total += b;
    snap(`Push ${b} along the path: forward edges +${b}, backward edges −${b}. Total flow = ${total}.`, pathNodes.join('→'));
  }
  return steps;
}

const GRAPH_ALGOS = {
  bfs: { name: 'BFS', graph: 'bfs', run: runBFS },
  dfs: { name: 'DFS', graph: 'bfs', run: runDFS },
  dijkstra: { name: 'Dijkstra', graph: 'dijkstra', run: runDijkstra },
  bellman: { name: 'Bellman–Ford', graph: 'neg', run: runBellmanFord },
  spfa: { name: 'SPFA (queue Bellman–Ford)', graph: 'neg', run: runSPFA },
  kahn: { name: "Kahn's topo sort + DAG shortest path", graph: 'dag', run: runKahnDag },
  prim: { name: 'Prim (MST)', graph: 'mst', run: runPrim },
  kruskal: { name: 'Kruskal (MST)', graph: 'mst', run: runKruskal },
  ek: { name: 'Edmonds–Karp (max flow)', graph: 'flow', run: runEdmondsKarp },
};

if (typeof module !== 'undefined') module.exports = { dpLCS, dpLCSubstring, dpEdit, dpKnap, dpCoin, dpTargetSum, dpLIS, dpRob, dpKadane, dpClimbNo11, dpLPS, dpTriangulation, dpStock2, countInversions, bruteInversions, floydWarshall, galeShapley, GRAPHS, GRAPH_ALGOS };
