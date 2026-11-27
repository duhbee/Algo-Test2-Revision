/* ===== UI: routing, labs, quiz ===== */
(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem('algo2:' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('algo2:' + k, JSON.stringify(v)); } catch (e) { } }
  };

  /* ---------- theme ---------- */
  $('#themeBtn').addEventListener('click', () => {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset.theme = dark ? 'light' : 'dark';
  });

  /* ---------- countdown ---------- */
  (function () {
    const test = new Date(2026, 11, 1, 10, 0, 0), now = new Date();
    const days = Math.ceil((new Date(2026, 11, 1) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
    $('#cd').textContent = now > test ? 'Test day passed' : days <= 0 ? 'Test is today' : days === 1 ? '1 day to go' : days + ' days to go';
  })();

  /* ---------- routing ---------- */
  const views = $$('[data-view]').map(v => v.dataset.view);
  const done = new Set(store.get('done', []));
  function paintNav(cur) {
    $$('nav.side a').forEach(a => {
      a.classList.toggle('on', a.dataset.v === cur);
      let t = a.querySelector('.tick');
      if (done.has(a.dataset.v)) { if (!t) { t = document.createElement('span'); t.className = 'tick'; t.textContent = '✓'; a.appendChild(t); } }
      else if (t) t.remove();
    });
    $$('.markdone').forEach(b => { const v = b.closest('[data-view]').dataset.view; b.textContent = done.has(v) ? '✓ Studied (click to undo)' : 'Mark as studied'; });
  }
  const inited = {};
  function show() {
    const h = location.hash.slice(1); const cur = views.includes(h) ? h : 'start';
    $$('[data-view]').forEach(v => (v.hidden = v.dataset.view !== cur));
    paintNav(cur);
    if (cur === 'graph-lab' && !inited.g) { inited.g = 1; gInit(); }
    if (cur === 'dp-lab' && !inited.dp) { inited.dp = 1; dpInit(); }
    if (cur === 'quiz' && !inited.q) { inited.q = 1; qInit(); }
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', show);
  $$('.markdone').forEach(b => b.addEventListener('click', () => {
    const v = b.closest('[data-view]').dataset.view; done.has(v) ? done.delete(v) : done.add(v); store.set('done', [...done]); paintNav(v);
  }));
  document.addEventListener('click', e => {
    const j = e.target.closest('[data-jump]'); if (j) { const t = document.getElementById(j.dataset.jump); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    const l = e.target.closest('[data-lab]'); if (l) { pendingDP = l.dataset.lab; if (inited.dp) { $('#dpProb').value = pendingDP; dpSetInputs(); dpBuild(); } }
    const g = e.target.closest('[data-glab]'); if (g) { pendingG = g.dataset.glab; if (inited.g) { $('#gAlgo').value = pendingG; gLoad(); } }
  });
  let pendingDP = null, pendingG = null;

  /* ---------- inversion widget ---------- */
  function invRun() {
    const a = $('#invIn').value.split(/[\s,]+/).filter(Boolean).map(Number);
    if (!a.length || a.some(isNaN)) { $('#invOut').innerHTML = '<p class="note">Enter numbers separated by commas.</p>'; return; }
    if (a.length > 16) { $('#invOut').innerHTML = '<p class="note">Use 16 numbers or fewer so the trace stays readable.</p>'; return; }
    const r = countInversions(a), n = a.length, pairs = n * (n - 1) / 2;
    let h = '<div class="trace">';
    r.log.forEach(s => { h += `${'&nbsp;'.repeat(s.depth * 3)}merge [${s.left}] + [${s.right}] → [${s.merged}]  <b>+${s.cross}</b>${s.notes.length ? ' <span class="c">(' + esc(s.notes.join(', ')) + ')</span>' : ''}<br>`; });
    h += `</div><p class="ans-line">Inversions = ${r.total}. Non-inversions = ${pairs} − ${r.total} = ${pairs - r.total}. (Brute-force check: ${bruteInversions(a)}.)</p>`;
    $('#invOut').innerHTML = h;
  }
  $('#invGo').addEventListener('click', invRun); $('#invIn').addEventListener('keydown', e => { if (e.key === 'Enter') invRun(); }); invRun();

  /* ---------- Floyd–Warshall tables ---------- */
  (function () {
    const snaps = floydWarshall(4, [[0, 2, -2], [1, 0, 4], [1, 2, 3], [2, 3, 2], [3, 1, -1]]);
    $('#fwOut').innerHTML = snaps.map(s => {
      let t = `<div class="card"><h4>${s.k === null ? 'Start (edges only)' : 'After k = ' + (s.k + 1)}</h4><table class="t fw"><tr><th></th>${[1, 2, 3, 4].map(j => `<th class="num">${j}</th>`).join('')}</tr>`;
      s.D.forEach((row, i) => { t += `<tr><th>${i + 1}</th>${row.map((v, j) => `<td class="num${s.changed.has(i + ',' + j) ? ' ch' : ''}">${fmt(v)}</td>`).join('')}</tr>`; });
      return t + '</table></div>';
    }).join('');
  })();

  /* ---------- Gale–Shapley widget ---------- */
  (function () {
    const SETS = {
      t01: { men: [[2, 1, 0], [1, 2, 0], [1, 2, 0]], women: [[2, 0, 1], [0, 2, 1], [2, 0, 1]], m: i => 'm' + (i + 1), w: i => 'w' + (i + 1) },
      demo: { men: [[0, 1, 2], [0, 1, 2], [0, 1, 2]], women: [[2, 1, 0], [2, 1, 0], [2, 1, 0]], m: i => 'ABC'[i], w: i => String(i + 1) },
    };
    function run() {
      const s = SETS[$('#gsSet').value], menProp = $('#gsSide').value === 'm';
      const r = menProp ? galeShapley(s.men, s.women, s.m, s.w) : galeShapley(s.women, s.men, s.w, s.m);
      const prefs = `<p class="note">Men: ${s.men.map((l, i) => `${s.m(i)} ⟨${l.map(s.w).join(', ')}⟩`).join('; ')}. Women: ${s.women.map((l, i) => `${s.w(i)} ⟨${l.map(s.m).join(', ')}⟩`).join('; ')}.</p>`;
      $('#gsOut').innerHTML = prefs + `<div class="tw"><table class="t"><tr><th>#</th><th>Proposal</th><th>Result</th><th>Engaged</th><th>Free</th></tr>${r.log.map((l, i) => `<tr><td class="num">${i + 1}</td><td>${esc(l.who)} → ${esc(l.to)}</td><td>${esc(l.res)}</td><td>${esc(l.pairs)}</td><td>${esc(l.free)}</td></tr>`).join('')}</table></div><p class="ans-line">Stable matching: ${esc(r.pairs)}</p>`;
    }
    $('#gsSet').addEventListener('change', run); $('#gsSide').addEventListener('change', run); run();
  })();

  /* ---------- DP lab ---------- */
  const DP = {
    lcs: { inputs: [['s', 'ABCBDAB'], ['t', 'BDCABA']], rec: 'match: dp[i-1][j-1]+1, else max(up, left)', run: v => dpLCS(v.s, v.t) },
    substr: { inputs: [['s', 'AxBxxC'], ['t', 'AxByBxxC']], rec: 'match: diagonal+1, else 0; answer = max of table', run: v => dpLCSubstring(v.s, v.t) },
    edit: { inputs: [['s', 'horse'], ['t', 'ros']], rec: 'match: diagonal, else 1 + min(insert ←, delete ↑, replace ↖)', run: v => dpEdit(v.s, v.t) },
    lis: { inputs: [['nums', '10,9,2,5,3,7,101,18']], rec: 'dp[i] = 1 + max dp[j] over j<i with nums[j]<nums[i]', run: v => dpLIS(nums(v.nums)) },
    climb: { inputs: [['n', '6', 'number']], rec: 'dp[i][1] = dp[i-1][2]; dp[i][2] = dp[i-2][1] + dp[i-2][2]', run: v => dpClimbNo11(clamp(+v.n, 2, 20)) },
    rob: { inputs: [['nums', '2,7,9,3,1']], rec: 'dp[i] = max(dp[i-1], dp[i-2] + nums[i])', run: v => dpRob(nums(v.nums)) },
    kadane: { inputs: [['nums', '-2,1,-3,4,-1,2,1,-5,4']], rec: 'dp[i] = max(nums[i], dp[i-1] + nums[i]); answer max(dp)', run: v => dpKadane(nums(v.nums)) },
    knap: { inputs: [['weights', '2,3,4'], ['values', '6,5,4'], ['W', '6', 'number']], rec: 'dp[i][j] = max(dp[i-1][j], dp[i-1][j-w] + v)', run: v => { const w = nums(v.weights), val = nums(v.values); if (w.length !== val.length) return { error: 'Weights and values need the same count.' }; return dpKnap(w, val, clamp(+v.W, 1, 30)); } },
    target: { inputs: [['nums', '1,1,1,1,1'], ['target', '3', 'number']], rec: 'p = (sum+target)/2; dp[i][j] = dp[i-1][j] + dp[i-1][j-x]', run: v => dpTargetSum(nums(v.nums), +v.target) },
    coin: { inputs: [['coins', '1,2,5'], ['amount', '11', 'number']], rec: 'dp[i][j] = min(dp[i-1][j], dp[i][j-c] + 1)', run: v => dpCoin(nums(v.coins), clamp(+v.amount, 1, 30)) },
    lps: { inputs: [['s', 'bbbab']], rec: 'ends equal: dp[i+1][j-1]+2, else max(dp[i+1][j], dp[i][j-1])', run: v => dpLPS(v.s) },
    tri: { inputs: [['values', '3,7,4,5']], rec: 'dp[i][j] = min over k of dp[i][k] + dp[k][j] + v[i]·v[k]·v[j]', run: v => { const a = nums(v.values); return a.length < 3 ? { error: 'Need at least 3 vertices.' } : dpTriangulation(a); } },
    stock: { inputs: [['prices', '7,1,5,3,6,4']], rec: 'not hold = max(rest, sell); hold = max(keep, buy)', run: v => dpStock2(nums(v.prices)) },
  };
  function nums(s) { return String(s).split(/[\s,]+/).filter(Boolean).map(Number).filter(x => !isNaN(x)).slice(0, 14); }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, isNaN(x) ? a : Math.round(x))); }
  let dpRes = null, dpStep = 0;
  function dpSetInputs() {
    const p = DP[$('#dpProb').value];
    $('#dpInputs').innerHTML = p.inputs.map(([k, d, ty]) => `<label for="dpIn-${k}">${k}<input id="dpIn-${k}" type="${ty || 'text'}" value="${esc(d)}"></label>`).join('');
    $('#dpRec').textContent = 'Recurrence: ' + p.rec;
    $$('#dpInputs input').forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') dpBuild(); }));
  }
  function dpBuild() {
    const p = DP[$('#dpProb').value], vals = {};
    p.inputs.forEach(([k]) => { let v = $('#dpIn-' + k).value; if (k === 's' || k === 't') v = v.slice(0, 12); vals[k] = v; });
    let r; try { r = p.run(vals); } catch (e) { r = { error: 'Could not read that input.' }; }
    if (!r.error && (!r.T || !r.order.length)) r = { error: 'Enter at least one value.' };
    dpRes = r; dpStep = 0; dpRender();
  }
  function dpRender() {
    const r = dpRes;
    if (r.error) { $('#dpTable').innerHTML = ''; $('#dpMsg').textContent = r.error; $('#dpAns').textContent = ''; $('#dpCount').textContent = ''; return; }
    const filled = new Set(r.order.slice(0, dpStep).map(([i, j]) => i + ',' + j));
    const cur = dpStep > 0 ? r.order[dpStep - 1] : null, curK = cur ? cur.join(',') : '';
    const deps = new Set(cur ? (r.deps[curK] || []).map(x => x.join(',')) : []);
    const finished = dpStep === r.order.length;
    const path = new Set(finished ? (r.path || []).map(x => x.join(',')) : []);
    let h = '<table class="dp"><tr><th></th>' + r.cols.map(c => `<th>${esc(c)}</th>`).join('') + '</tr>';
    r.T.forEach((row, i) => {
      h += `<tr><th>${esc(r.rows[i])}</th>`;
      row.forEach((v, j) => {
        const k = i + ',' + j; const cls = [];
        if (r.blank && r.blank.has(k)) cls.push('blank');
        else if (r.given && r.given.has(k)) cls.push('given');
        else if (filled.has(k)) cls.push('filled');
        if (k === curK) cls.push('cur'); else if (deps.has(k)) cls.push('dep');
        if (path.has(k)) cls.push('path');
        h += `<td class="${cls.join(' ')}">${(r.blank && r.blank.has(k)) ? '' : esc(fmt(v))}</td>`;
      });
      h += '</tr>';
    });
    $('#dpTable').innerHTML = h + '</table>';
    $('#dpMsg').textContent = cur ? `Cell [${cur[0]}][${cur[1]}]: ${r.ex[curK] || ''}` : (r.note ? r.note + ' ' : '') + 'Press Next to fill the first cell.';
    $('#dpAns').textContent = finished ? r.answer : '';
    $('#dpCount').textContent = `cell ${dpStep} / ${r.order.length}`;
    $('#dpPrev').disabled = $('#dpFirst').disabled = dpStep === 0; $('#dpNext').disabled = $('#dpAll').disabled = finished;
  }
  function dpInit() {
    $('#dpProb').addEventListener('change', () => { dpSetInputs(); dpBuild(); });
    $('#dpBuild').addEventListener('click', dpBuild);
    $('#dpNext').addEventListener('click', () => { if (dpRes && !dpRes.error && dpStep < dpRes.order.length) { dpStep++; dpRender(); } });
    $('#dpPrev').addEventListener('click', () => { if (dpStep > 0) { dpStep--; dpRender(); } });
    $('#dpFirst').addEventListener('click', () => { dpStep = 0; dpRender(); });
    $('#dpAll').addEventListener('click', () => { if (dpRes && !dpRes.error) { dpStep = dpRes.order.length; dpRender(); } });
    document.addEventListener('keydown', e => {
      if (e.target.matches('input,select,textarea')) return;
      const lab = $('[data-view="dp-lab"]'), glab = $('[data-view="graph-lab"]');
      if (!lab.hidden) { if (e.key === 'ArrowRight') $('#dpNext').click(); if (e.key === 'ArrowLeft') $('#dpPrev').click(); }
      if (!glab.hidden) { if (e.key === 'ArrowRight') $('#gNext').click(); if (e.key === 'ArrowLeft') $('#gPrev').click(); }
    });
    if (pendingDP) $('#dpProb').value = pendingDP;
    dpSetInputs(); dpBuild();
  }

  /* ---------- Graph lab ---------- */
  const ABOUT = {
    bfs: 'Undirected slide graph, start at 1. FIFO queue; neighbours visited in increasing order. Labels under nodes = level.',
    dfs: 'Same graph, start at 1. Recursion goes deep first; labels = discover/finish time.',
    dijkstra: 'Directed, non-negative weights, source A. Labels = current dist. Lazy deletion: stale queue entries are skipped.',
    bellman: 'Slide example with a negative edge B→A (−2). Source S. Every pass scans all 6 edges in the fixed order.',
    spfa: 'Same graph. Queue-based Bellman–Ford: only re-check vertices whose distance just dropped.',
    kahn: 'Weighted DAG with a negative edge 4→5. Phase 1 builds the topological order (labels = in-degree); phase 2 does the one-pass shortest path from 0.',
    prim: 'The 7-vertex slide graph, start at 1. Labels = key (cheapest link to the tree). Dashed blue = current best link for each outside vertex.',
    kruskal: 'Same graph. Edges sorted by weight; union–find decides accept or reject.',
    ek: 'Edge labels show flow/capacity. Each iteration: BFS on the residual graph (backward edges included) finds the shortest s→t path.',
  };
  let gSteps = [], gStep = 0, gGraph = null;
  function gLoad() {
    const a = GRAPH_ALGOS[$('#gAlgo').value]; gGraph = GRAPHS[a.graph]; gSteps = a.run(gGraph); gStep = 0;
    $('#gAbout').textContent = ABOUT[$('#gAlgo').value]; gRender();
  }
  function gRender() {
    const st = gSteps[gStep], g = gGraph, R = 17;
    const pos = Object.fromEntries(g.nodes.map(n => [n[0], [n[1], n[2]]]));
    const has = new Set(g.edges.map(e => e[0] + '>' + e[1]));
    let h = '<defs>' + ['', 'tree', 'cur', 'reject', 'cand'].map(c => `<marker id="ah-${c || 'base'}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path class="ah ${c}" d="M0,0 L10,5 L0,10 z"/></marker>`).join('') + '</defs>';
    let labels = '';
    g.edges.forEach((e, idx) => {
      const [x1, y1] = pos[e[0]], [x2, y2] = pos[e[1]]; const cls = st.edge[idx] || '';
      const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy, py = ux;
      const bend = g.directed && has.has(e[1] + '>' + e[0]) ? 16 : 0;
      const sx = x1 + ux * R + px * bend * 0.5, sy = y1 + uy * R + py * bend * 0.5;
      const ex = x2 - ux * (R + (g.directed ? 3 : 0)) + px * bend * 0.5, ey = y2 - uy * (R + (g.directed ? 3 : 0)) + py * bend * 0.5;
      const cx = (x1 + x2) / 2 + px * bend, cy = (y1 + y2) / 2 + py * bend;
      h += `<path class="e ${cls}" d="M${sx.toFixed(1)},${sy.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}"${g.directed ? ` marker-end="url(#ah-${cls || 'base'})"` : ''}/>`;
      const lab = st.elabel ? st.elabel[idx] : (g.weighted ? e[2] : '');
      if (lab !== '' && lab !== undefined) {
        const off = bend ? bend * 0.9 : 10;
        labels += `<text class="wl" x="${((x1 + x2) / 2 + px * off).toFixed(1)}" y="${((y1 + y2) / 2 + py * off + 4).toFixed(1)}" text-anchor="middle">${esc(lab)}</text>`;
      }
    });
    h += labels;
    g.nodes.forEach(([id, x, y]) => {
      h += `<g class="n ${st.node[id] || ''}"><circle cx="${x}" cy="${y}" r="${R}"/><text x="${x}" y="${y}">${esc(id)}</text></g>`;
      const nl = st.nlabel[id]; if (nl) h += `<text class="nl" x="${x}" y="${y < 150 ? y - R - 7 : y + R + 15}">${esc(nl)}</text>`;
    });
    $('#gSvg').innerHTML = h;
    $('#gMsg').textContent = st.msg; $('#gDs').textContent = st.ds || '';
    $('#gTable').innerHTML = `<table class="t"><tr>${st.table.cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${st.table.rows.map(r => `<tr>${r.map((c, i) => `<td class="${i ? 'num' : ''}">${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
    $('#gCount').textContent = `step ${gStep + 1} / ${gSteps.length}`;
    $('#gPrev').disabled = $('#gFirst').disabled = gStep === 0; $('#gNext').disabled = $('#gAll').disabled = gStep === gSteps.length - 1;
  }
  function gInit() {
    $('#gAlgo').innerHTML = Object.entries(GRAPH_ALGOS).map(([k, a]) => `<option value="${k}">${esc(a.name)}</option>`).join('');
    if (pendingG) $('#gAlgo').value = pendingG;
    $('#gAlgo').addEventListener('change', gLoad);
    $('#gNext').addEventListener('click', () => { if (gStep < gSteps.length - 1) { gStep++; gRender(); } });
    $('#gPrev').addEventListener('click', () => { if (gStep > 0) { gStep--; gRender(); } });
    $('#gFirst').addEventListener('click', () => { gStep = 0; gRender(); });
    $('#gAll').addEventListener('click', () => { gStep = gSteps.length - 1; gRender(); });
    if (!inited.dp) document.addEventListener('keydown', e => {
      if (e.target.matches('input,select,textarea') || inited.dp) return;
      if (!$('[data-view="graph-lab"]').hidden) { if (e.key === 'ArrowRight') $('#gNext').click(); if (e.key === 'ArrowLeft') $('#gPrev').click(); }
    });
    gLoad();
  }

  /* ---------- Quiz ---------- */
  const TF = ['True', 'False'];
  const Q = [
    // foundations
    { t: 'Foundations', q: 'Solve T(n) = 2T(n/2) + O(n).', o: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], a: 1, w: 'a = 2, b = 2, n^(log₂2) = n = f(n): balanced case → n log n. Merge sort, inversions, closest pair.' },
    { t: 'Foundations', q: 'Solve T(n) = 3T(n/2) + O(n) (Karatsuba).', o: ['O(n log n)', 'O(n^1.585)', 'O(n²)', 'O(n^1.5)'], a: 1, w: 'n^(log₂3) ≈ n^1.585 dominates f(n) = n.' },
    { t: 'Foundations', q: 'Solve T(n) = 7T(n/2) + O(n²) (Strassen).', o: ['O(n²)', 'O(n² log n)', 'O(n^2.81)', 'O(n³)'], a: 2, w: 'n^(log₂7) ≈ n^2.81 beats n².' },
    { t: 'Foundations', q: 'Solve T(n) = T(n/2) + O(n) (QuickSelect, expected).', o: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'], a: 1, w: 'n + n/2 + n/4 + … = 2n → O(n). Root dominates.' },
    { t: 'Foundations', q: 'Quicksort runs in O(n log n) time in the worst case.', o: TF, a: 1, w: 'Worst case O(n²), e.g. always picking the min or max as pivot.' },
    { t: 'Foundations', q: 'If f(n) = O(n²), then f(n) = O(n³).', o: TF, a: 0, w: 'Big-O is an upper bound; anything ≤ n² is also ≤ n³.' },
    { t: 'Foundations', q: 'Which grows fastest?', o: ['2ⁿ', 'n¹⁰', 'n!', 'n² log n'], a: 2, w: 'n! > 2ⁿ > any polynomial.' },
    { t: 'Foundations', q: 'Given an array of n items sorted by merge sort, each item is compared with O(log n) other items.', o: TF, a: 1, w: 'Revision slide. In the final merge, one item can be compared with O(n) items from the other half.' },
    { t: 'Foundations', q: 'Cost of extract-min on a binary heap with n items?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], a: 1, w: 'Swap last to root, sift down the height: O(log n).' },
    { t: 'Foundations', q: '3-way partition (Dutch flag). In the branch arr[cur] > pivot, after swap(arr[cur], arr[high]), what are the missing lines? Line 1 = that branch, Line 2 = the arr[cur] == pivot branch.', o: ['Line1: high--; cur++;  Line2: cur++;', 'Line1: high--; cur++;  Line2: cur--;', 'Line1: high--;  Line2: cur++;', 'Line1: high--;  Line2: cur--;'], a: 2, w: 'Revision MCQ. The value swapped in from high is unexamined, so cur stays. Equal elements just advance cur.' },
    { t: 'Foundations', q: 'Can the master method solve T(n) = 2T(n/2) + n lg n?', o: ['Yes, case 2: Θ(n lg n)', 'Yes, case 3: Θ(n lg n)', 'No: n lg n is larger than n but not polynomially larger', 'Yes, case 1: Θ(n)'], a: 2, w: 'L03 example 4. It falls in the gap between cases 2 and 3.' },
    { t: 'Foundations', q: 'T(n) = 4T(n/2) + n³ (Tutorial 3). Tight bound?', o: ['Θ(n²)', 'Θ(n² lg n)', 'Θ(n³)', 'Θ(n³ lg n)'], a: 2, w: 'n^(log₂4) = n². f = n³ is polynomially larger and 4(n/2)³ = ½n³ satisfies regularity → case 3.' },
    { t: 'Foundations', q: 'Algorithm A uses 8n lg n operations, B uses 2n². From which n₀ is A at least as good? (Tutorial 2)', o: ['4', '8', '16', '64'], a: 2, w: '8n lg n = 2n² ⇔ n = 4 lg n, true at n = 16.' },
    { t: 'Foundations', q: 'Time complexity of: for (i=1;i<n;i*=2) for (j=n;j>0;j/=2) for (k=j;k<n;k+=2) … (Tutorial 3)', o: ['O(n log n)', 'O(n (log n)²)', 'O(n²)', 'O((log n)³)'], a: 1, w: 'Outer two loops log n each, inner loop O(n).' },
    { t: 'Foundations', q: 'Quicksort using the first element as pivot on an already sorted array runs in', o: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], a: 2, w: 'Each partition removes only the pivot. Fix with a random, middle or median-of-three pivot.' },
    { t: 'Foundations', q: 'Coins {1, 7, 10}, make 15. Largest-coin-first greedy uses how many coins, and is it optimal?', o: ['3, optimal', '6, not optimal (7+7+1 = 3 coins)', '2, optimal', '5, not optimal'], a: 1, w: 'L05 greedy failure example. DP coin change gives the optimum.' },
    { t: 'Foundations', q: 'Greedy by value/weight ratio is optimal for', o: ['0/1 knapsack', 'fractional knapsack', 'both', 'neither'], a: 1, w: 'L05. For 0/1 the lecture example greedy gets 13 but the optimum is 14.' },
    { t: 'Foundations', q: 'Rod cutting with prices 1, 5, 8, 9, 10 for lengths 1–5: max revenue for length 5? (Tutorial 5)', o: ['10', '11', '13', '15'], a: 2, w: 'Cut 2 + 3 = 5 + 8. r(n) = max p[i] + r(n − i).' },
    { t: 'Foundations', q: 'Maximum number of non-overlapping meetings: which greedy rule is optimal?', o: ['Earliest start first', 'Shortest meeting first', 'Earliest end time first', 'Fewest conflicts first'], a: 2, w: 'Tutorial 5 Q3. Sort by end time, take each meeting that starts after the last chosen one ends.' },
    { t: 'Foundations', q: 'Fast exponentiation computes t = power(x, n/2) once and returns t·t (·x if odd). Its time is', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], a: 1, w: 'T(n) = T(n/2) + 1. Calling power(x, n/2) twice would make it O(n).' },
    // D&C
    { t: 'D&C', q: 'A non-inversion is a pair (i, j), i < j, with nums[i] ≤ nums[j]. How many non-inversions in [2,4,3,5,1]?', o: ['4', '5', '7', '6'], a: 1, w: 'Revision MCQ. (2,4), (2,3), (2,5), (4,5), (3,5) = 5. Or 10 pairs − 5 inversions.' },
    { t: 'D&C', q: 'How many inversions does [5,4,3,2,1] have?', o: ['4', '5', '10', '25'], a: 2, w: 'Every pair is inverted: 4+3+2+1 = 10 = n(n−1)/2.' },
    { t: 'D&C', q: 'Which is NOT a valid way to improve the time complexity of a divide-and-conquer solution?', o: ['Preprocessing', 'Reducing the number of subproblems', 'Debugging to resolve bugs', 'Pruning'], a: 2, w: 'Revision MCQ. Debugging fixes correctness, not complexity.' },
    { t: 'D&C', q: 'During merge-and-count, L[i] > R[j]. How many inversions does R[j] add?', o: ['1', 'the number of items left in L (from i to the end)', 'j', 'the number of items left in R'], a: 1, w: 'L is sorted, so R[j] is smaller than L[i] and everything after it.' },
    { t: 'D&C', q: 'In closest pair, each point in the 2δ strip (sorted by y) needs to be compared with at most how many following points?', o: ['3', '7', 'log n', 'n'], a: 1, w: 'The 2δ×δ box splits into 8 squares of side δ/2, at most one point each.' },
    { t: 'D&C', q: 'Karatsuba multiplies two n-digit numbers using how many half-size multiplications?', o: ['2', '3', '4', '7'], a: 1, w: 'AC, BD and (A+B)(C+D). Middle term AD+BC = (A+B)(C+D) − AC − BD.' },
    { t: 'D&C', q: 'Strassen multiplies two n×n matrices using how many n/2 block products?', o: ['4', '6', '7', '8'], a: 2, w: '7 instead of 8 → O(n^log₂7) ≈ O(n^2.81).' },
    { t: 'D&C', q: 'QuickSelect with random partitioning has the same average time complexity as QuickSort.', o: TF, a: 1, w: 'QuickSelect recurses into one side: O(n) average. QuickSort: O(n log n). (The revision slide has these two numbers swapped; the answer False is right.)' },
    { t: 'D&C', q: 'Finding the k-th smallest of n numbers with a max-heap holding the k smallest costs:', o: ['O(n)', 'O(n log k)', 'O(k log n)', 'O(n log n)'], a: 1, w: 'n insertions/replacements on a heap of size k.' },
    { t: 'D&C', q: 'How many trominoes tile an 8×8 defective chessboard?', o: ['16', '21', '22', '64'], a: 1, w: '(n² − 1)/3 = 63/3 = 21.' },
    { t: 'D&C', q: 'Worst-case time of QuickSelect with random pivots?', o: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], a: 2, w: 'Unlucky pivots each time. Median-of-medians fixes it to O(n).' },
    { t: 'D&C', q: 'Maximum subarray by divide and conquer runs in O(n), the same as DP.', o: TF, a: 1, w: 'D&C is T(n) = 2T(n/2) + O(n) = O(n log n). Kadane DP is O(n).' },
    // DP
    { t: 'DP', q: 'Which is NOT one of the two DP hallmarks from the lecture?', o: ['Optimal substructure', 'Overlapping subproblems', 'Greedy choice property', 'Both A and B are hallmarks'], a: 2, w: 'Greedy choice belongs to greedy algorithms.' },
    { t: 'DP', q: 'The longest simple path problem in a general graph has optimal substructure.', o: TF, a: 1, w: 'Lecture counterexample: sub-paths of a longest path need not be longest, because vertices cannot repeat.' },
    { t: 'DP', q: 'Climbing stairs where two 1-steps in a row are banned: why does dp[i] = dp[i−1] + dp[i−2] fail?', o: ['No overlapping subproblems', 'The next choice depends on the previous move, breaking the Markov property', 'It needs a 2D grid', 'It has no base case'], a: 1, w: 'Add the last jump to the state: dp[i][1], dp[i][2].' },
    { t: 'DP', q: 'Edit distance between "horse" and "ros"?', o: ['2', '3', '4', '5'], a: 1, w: 'Replace h→r, delete r, delete e.' },
    { t: 'DP', q: 'LCS: if s[i] ≠ t[j], dp[i][j] = ?', o: ['dp[i−1][j−1]', 'dp[i−1][j−1] + 1', 'max(dp[i−1][j], dp[i][j−1])', '0'], a: 2, w: 'Drop one of the two last characters. (0 is the longest common substring rule.)' },
    { t: 'DP', q: 'Longest common substring: if s[i] ≠ t[j], dp[i][j] = ?', o: ['max(dp[i−1][j], dp[i][j−1])', '0', 'dp[i−1][j−1]', '1'], a: 1, w: 'Substring = contiguous. A mismatch breaks the run. Answer = max over the table.' },
    { t: 'DP', q: 'Time complexity of the standard LIS DP?', o: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'], a: 2, w: 'n subproblems × O(n) scan of earlier j. (A binary-search variant gives n log n, not covered.)' },
    { t: 'DP', q: 'Max subarray DP: dp[i] is defined as', o: ['the best sum in nums[0..i]', 'the best sum of a subarray ending exactly at i', 'the sum of nums[0..i]', 'the best sum starting at i'], a: 1, w: 'Must include nums[i]. The final answer is max(dp), not dp[n−1].' },
    { t: 'DP', q: 'Which greedy rule solves 0/1 knapsack optimally?', o: ['Max value first', 'Min weight first', 'Max value/weight ratio first', 'None of the above'], a: 3, w: 'Lecture MCQ. Ratio greedy only works for fractional knapsack.' },
    { t: 'DP', q: '1D 0/1 knapsack loops j from W down to w[i]. Looping upward would instead solve:', o: ['Fractional knapsack', 'Unbounded knapsack (items reusable)', 'Target sum', 'Nothing; it is equivalent'], a: 1, w: 'Upward, dp[j − w] may already include item i, so it can be taken again.' },
    { t: 'DP', q: 'Coin change, coins [1,2,5], amount 11: fewest coins?', o: ['2', '3', '4', '11'], a: 1, w: '5 + 5 + 1.' },
    { t: 'DP', q: 'Target sum [1,1,1,1,1], target 3. After the reformulation p = (sum + target)/2, p =', o: ['3', '4', '5', '8'], a: 1, w: '(5 + 3)/2 = 4. Count subsets summing to 4: C(5,4) = 5 ways.' },
    { t: 'DP', q: 'Coin change recurrence uses dp[i][j − c] + 1 (same row i), not dp[i − 1][j − c] + 1, because', o: ['it is faster', 'each coin can be used unlimited times', 'coins are sorted', 'it avoids negative indices'], a: 1, w: 'Staying in row i allows coin i again.' },
    { t: 'DP', q: 'Weighted interval scheduling: total time with sorting and binary search for p[j]?', o: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'], a: 1, w: 'Sort O(n log n), then n binary searches.' },
    { t: 'DP', q: 'Longest palindromic subsequence dp[i][j]: correct fill order?', o: ['i increasing, j increasing', 'i decreasing, j increasing', 'i increasing, j decreasing', 'any order'], a: 1, w: 'dp[i][j] reads row i+1, so rows from the bottom; within a row, j−1 before j.' },
    { t: 'DP', q: 'Time complexity of minimum score polygon triangulation DP?', o: ['O(n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)'], a: 2, w: 'O(n²) intervals × O(n) choices of apex k.' },
    { t: 'DP', q: 'Best time to buy and sell stock II, prices [7,1,5,3,6,4]: max profit?', o: ['5', '6', '7', '8'], a: 2, w: 'Buy 1 sell 5 (+4), buy 3 sell 6 (+3).' },
    { t: 'DP', q: 'TSP with bitmask DP runs in', o: ['O(n!)', 'O(2ⁿ)', 'O(n²·2ⁿ)', 'O(n³)'], a: 2, w: 'n·2ⁿ states (city, set), O(n) transition each.' },
    { t: 'DP', q: 'Which expression removes element j from bitmask S?', o: ['S | (1<<j)', 'S & ~(1<<j)', 'S ^ (1<<n)', 'S >> j'], a: 1, w: 'AND with a mask that has 0 only at bit j.' },
    { t: 'DP', q: 'DP time complexity = (number of subproblems) × (time per transition).', o: TF, a: 0, w: 'The "T" step of SRTBOT.' },
    // Graphs 1
    { t: 'Graphs', q: 'DFS on a graph with n nodes and m edges (adjacency list) takes:', o: ['O(m)', 'O(n)', 'O(m + n)', 'O(m log n)'], a: 2, w: 'Revision MCQ. Each vertex and edge handled once.' },
    { t: 'Graphs', q: 'Which algorithm is O(n²) on a fully connected graph with n nodes?', o: ['Bellman–Ford', "Prim's with a binary heap", 'Dijkstra with a binary heap', 'BFS'], a: 3, w: 'Revision MCQ. m = Θ(n²): BFS O(n+m) = O(n²). Bellman–Ford O(nm) = O(n³). Heap Prim/Dijkstra O(m log n) = O(n² log n).' },
    { t: 'Graphs', q: 'BFS finds shortest paths in a weighted graph with positive weights.', o: TF, a: 1, w: 'BFS minimizes the number of edges, not total weight. Use Dijkstra.' },
    { t: 'Graphs', q: 'Dijkstra works correctly with negative edge weights as long as there is no negative cycle.', o: TF, a: 1, w: 'A finalized vertex could later be improved via a negative edge. Use Bellman–Ford.' },
    { t: 'Graphs', q: 'Adding a large constant to every edge weight makes Dijkstra correct on graphs with negative edges.', o: TF, a: 1, w: 'Paths with more edges get penalized more, so shortest paths can change. Johnson uses h(u) − h(v) instead.' },
    { t: 'Graphs', q: 'Bellman–Ford on n vertices needs how many relaxation passes (without the cycle check)?', o: ['n', 'n − 1', 'm', 'log n'], a: 1, w: 'A shortest simple path has at most n − 1 edges.' },
    { t: 'Graphs', q: 'How does Bellman–Ford detect a negative cycle?', o: ['A distance becomes negative', 'One extra pass after n − 1 still relaxes some edge', 'The queue becomes empty', 'It cannot'], a: 1, w: 'Without negative cycles, everything is settled after n − 1 passes.' },
    { t: 'Graphs', q: 'In Floyd–Warshall, which loop must be outermost?', o: ['i', 'j', 'k (the intermediate vertex)', 'any'], a: 2, w: 'Round k allows vertex k as an intermediate; all pairs must be updated before allowing k+1.' },
    { t: 'Graphs', q: 'Johnson\'s algorithm reweights each edge as', o: ['w + c', 'w · c', 'w + h(u) − h(v)', '|w|'], a: 2, w: 'h from Bellman–Ford from an added vertex. Every a→b path shifts by h(a) − h(b).' },
    { t: 'Graphs', q: 'Edges 0→1, 0→2, 1→3, 2→3. Which is a valid topological order?', o: ['[0,1,3,2]', '[0,2,1,3]', '[1,0,2,3]', '[0,2,3,1]'], a: 1, w: 'Slide quick check. 3 must come after both 1 and 2; 0 first.' },
    { t: 'Graphs', q: "Kahn's algorithm processes only 6 of 8 vertices. This means:", o: ['The graph is disconnected', 'The graph has a directed cycle', 'Two vertices are isolated', 'The order is not unique'], a: 1, w: 'Vertices on a cycle never reach in-degree 0.' },
    { t: 'Graphs', q: 'Shortest paths in a DAG via topological order work even with negative edge weights.', o: TF, a: 0, w: 'No cycles, so one pass in topological order finalizes every vertex. O(n + m).' },
    { t: 'Graphs', q: 'For longest path in a DAG with unit edges, processing u with edge u→v does:', o: ['dp[u] = max(dp[u], dp[v] + 1)', 'dp[v] = max(dp[v], dp[u] + 1)', 'dp[v] = dp[u]', 'dp[v] = min(dp[v], dp[u] + 1)'], a: 1, w: 'Extend the best path ending at u by one edge.' },
    { t: 'Graphs', q: 'A* and Dijkstra\'s algorithm could produce the same shortest path in a graph.', o: TF, a: 0, w: 'Revision T/F. With an admissible, consistent heuristic A* is optimal too (h = 0 is exactly Dijkstra).' },
    { t: 'Graphs', q: 'Branch and bound, maximizing, best feasible = 11. Node P: value 6, upper bound 10. Node Q: value 2, upper bound 14. Which can be pruned?', o: ['P only', 'Q only', 'Both', 'Neither'], a: 0, w: 'Slide quick check. Prune when UB ≤ best. Q\'s current value is irrelevant.' },
    { t: 'Graphs', q: 'In branch and bound for a maximization problem, a node is safely pruned when', o: ['its current value < best', 'its upper bound ≤ best', 'its lower bound ≥ best', 'it is deep in the tree'], a: 1, w: 'Only an optimistic bound justifies pruning.' },
    { t: 'Graphs', q: 'SPFA (queue Bellman–Ford) has a better worst-case time than Bellman–Ford.', o: TF, a: 1, w: 'Both are O(nm) worst case. SPFA is often faster in practice.' },
    { t: 'Graphs', q: 'Iterative deepening DFS combines', o: ["DFS's low memory with BFS's shallowest-first guarantee", "BFS's memory with DFS's speed", 'Dijkstra with DFS', 'two BFS searches'], a: 0, w: 'Depth-limited DFS with limits 0, 1, 2, …' },
    // Graphs 2
    { t: 'Graphs', q: 'An undirected connected graph with n nodes and n edges must contain a cycle.', o: TF, a: 0, w: 'Revision T/F. A tree has n − 1 edges; one more edge always creates a cycle.' },
    { t: 'Graphs', q: 'For a connected weighted graph with n vertices and exactly n edges, an MST can be found in O(n) time.', o: TF, a: 0, w: 'Revision T/F. Find the single cycle by DFS and drop its heaviest edge.' },
    { t: 'Graphs', q: "Prim's algorithm with a binary heap runs in", o: ['O(n²)', 'O(m log n)', 'O(nm)', 'O(m + n)'], a: 1, w: 'Array/matrix version is O(n²), better for dense graphs.' },
    { t: 'Graphs', q: "Kruskal's algorithm decides whether an edge creates a cycle using", o: ['DFS from scratch each time', 'a priority queue', 'disjoint sets (union–find)', 'BFS levels'], a: 2, w: 'Same set ⇒ reject. Different ⇒ accept and union.' },
    { t: 'Graphs', q: "Kruskal's overall time is dominated by", o: ['union–find', 'sorting the edges: O(m log m)', 'BFS', 'the final output'], a: 1, w: 'Union–find ops are near-constant.' },
    { t: 'Graphs', q: 'Greedy MST algorithms still give a correct MST when some edge weights are equal.', o: TF, a: 0, w: 'The MST may just not be unique.' },
    { t: 'Graphs', q: 'Why does Ford–Fulkerson add backward edges in the residual graph?', o: ['To detect cycles', 'To allow later paths to cancel (reroute) earlier flow', 'To double the capacity', 'To make the graph undirected'], a: 1, w: 'Without them, a bad first path can get stuck in a blocking flow.' },
    { t: 'Graphs', q: 'Edmonds–Karp picks augmenting paths by ___ and runs in ___.', o: ['DFS; O(mF)', 'BFS (shortest path); O(nm²)', 'Dijkstra; O(m log n)', 'level graph; O(n²m)'], a: 1, w: 'Ford–Fulkerson is O(mF); Dinic (level graph + blocking flow) is O(n²m).' },
    { t: 'Graphs', q: 'Ford–Fulkerson\'s running time can depend on the value of the maximum flow.', o: TF, a: 0, w: 'O(mF). Each augmentation may add only 1 (the 200-iteration example).' },
    { t: 'Graphs', q: 'A triangle (3-cycle) is a bipartite graph.', o: TF, a: 1, w: 'An odd cycle cannot be 2-coloured.' },
    { t: 'Graphs', q: 'An augmenting path in bipartite matching always has odd length.', o: TF, a: 0, w: 'It starts and ends at unmatched vertices on opposite sides, with one more unmatched edge than matched.' },
    { t: 'Graphs', q: 'Maximum bipartite matching can be solved as max flow with all capacities 1.', o: TF, a: 0, w: 's → U, U → V (preferences), V → t, all capacity 1.' },
    { t: 'Graphs', q: 'Hungarian algorithm: the covering step stops when', o: ['all entries are zero', 'the minimum number of lines covering all zeros equals n', 'one line covers all zeros', 'every row has two zeros'], a: 1, w: 'Then an assignment of n independent zeros exists.' },
    { t: 'Graphs', q: 'Hungarian algorithm, when fewer than n lines: with k = smallest uncovered value,', o: ['subtract k from every cell', 'subtract k from uncovered cells, add k to doubly covered cells', 'add k to uncovered cells', 'subtract k from covered cells'], a: 1, w: 'Once-covered cells are unchanged.' },
    { t: 'Graphs', q: 'Hungarian algorithm time complexity?', o: ['O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n log n)'], a: 1, w: 'Requires a square cost matrix (|U| = |V| = n). For maximum weight, negate the weights.' },
  ];
  let qOrder = Q.map((_, i) => i), qFilter = 'All', qAns = store.get('quiz', {});
  function qInit() {
    const topics = ['All', ...new Set(Q.map(q => q.t))];
    $('#qChips').innerHTML = topics.map(t => `<button class="chip${t === 'All' ? ' on' : ''}" data-t="${esc(t)}" type="button">${esc(t)} <span class="c">${t === 'All' ? Q.length : Q.filter(q => q.t === t).length}</span></button>`).join('');
    $('#qChips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; qFilter = b.dataset.t; $$('.chip').forEach(c => c.classList.toggle('on', c === b)); qRender(); });
    $('#qShuffle').addEventListener('click', () => { for (let i = qOrder.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [qOrder[i], qOrder[j]] = [qOrder[j], qOrder[i]]; } qRender(); });
    $('#qReset').addEventListener('click', () => { qAns = {}; store.set('quiz', qAns); qRender(); });
    $('#qList').addEventListener('click', e => {
      const b = e.target.closest('.opt'); if (!b) return;
      const qi = +b.dataset.q; if (qAns[qi] !== undefined) return;
      qAns[qi] = +b.dataset.o; store.set('quiz', qAns); qRender();
    });
    qRender();
  }
  function qRender() {
    const list = qOrder.filter(i => qFilter === 'All' || Q[i].t === qFilter);
    let right = 0, answered = 0;
    list.forEach(i => { if (qAns[i] !== undefined) { answered++; if (qAns[i] === Q[i].a) right++; } });
    $('#qScore').textContent = `${answered} of ${list.length} answered · ${right} correct${answered ? ' (' + Math.round(100 * right / answered) + '%)' : ''}`;
    $('#qList').innerHTML = list.map((i, n) => {
      const q = Q[i], ans = qAns[i], did = ans !== undefined;
      const opts = q.o.map((o, k) => {
        let cls = 'opt'; if (did) { if (k === q.a) cls += ' right'; else if (k === ans) cls += ' wrong'; }
        return `<button class="${cls}" data-q="${i}" data-o="${k}" type="button"${did ? ' disabled' : ''}>${q.o === TF ? '' : String.fromCharCode(65 + k) + '. '}${esc(o)}</button>`;
      }).join('');
      return `<div class="q"><div class="qh"><p class="qt">${n + 1}. ${esc(q.q)}</p><span class="pill">${q.o === TF ? 'T/F' : 'MCQ'} · ${esc(q.t)}</span></div><div class="opts">${opts}</div>${did ? `<div class="why"><b>${ans === q.a ? 'Correct.' : 'Not quite.'}</b> ${esc(q.w)}</div>` : ''}</div>`;
    }).join('');
  }

  show();
})();
