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
    $('#cd').textContent = now > test ? 'Test 2 done' : days <= 0 ? 'Test 2 is today' : days === 1 ? 'Test 2 tomorrow' : days + ' days to Test 2';
  })();

  /* ---------- routing ---------- */
  const views = $$('[data-view]').map(v => v.dataset.view);
  const done = new Set(store.get('done', []));
  const CHAPTERS = [['foundations', 'Foundations', 'Weeks 1–5'], ['dnc', 'Divide & conquer 2', 'Week 8'], ['dp1', 'Dynamic programming 1', 'Week 9'], ['dp2', 'Dynamic programming 2', 'Week 10'], ['graphs1', 'Graphs 1: search & paths', 'Week 11'], ['graphs2', 'Graphs 2: MST, flow, matching', 'Week 12'], ['worked', 'Short-answer practice', 'Exam-style']];
  const GROUP = { foundations: 'notes', dnc: 'notes', dp1: 'notes', dp2: 'notes', graphs1: 'notes', graphs2: 'notes', worked: 'worked', 'dp-lab': 'labs', 'graph-lab': 'labs', practice: 'desk' };
  // chapter rail inside every lesson page
  $$('.view.lesson').forEach(sec => {
    const nav = document.createElement('nav'); nav.className = 'chap'; nav.setAttribute('aria-label', 'Chapters');
    nav.innerHTML = '<span class="eyebrow">Notes</span>' + CHAPTERS.map(([v, t, w]) => `<a href="#${v}" data-c="${v}"><small>${w}</small>${t}</a>`).join('');
    sec.prepend(nav);
  });
  function paintNav(cur) {
    const g = GROUP[cur] || cur;
    $$('nav.main a').forEach(a => a.classList.toggle('on', a.dataset.r === g));
    $$('.chap a').forEach(a => { a.classList.toggle('on', a.dataset.c === cur); a.querySelector('small').textContent = CHAPTERS.find(c => c[0] === a.dataset.c)[2] + (done.has(a.dataset.c) ? ' · ✓ studied' : ''); });
    $$('.markdone').forEach(b => { const v = b.closest('[data-view]').dataset.view; b.textContent = done.has(v) ? '✓ Studied (click to undo)' : 'Mark as studied'; });
  }
  const inited = {};
  function show() {
    let h = location.hash.slice(1); if (h === 'start' || h === 'quiz') h = 'desk';
    const cur = views.includes(h) ? h : 'desk';
    $$('[data-view]').forEach(v => (v.hidden = v.dataset.view !== cur));
    paintNav(cur);
    if (cur === 'graph-lab' && !inited.g) { inited.g = 1; gInit(); }
    if (cur === 'dp-lab' && !inited.dp) { inited.dp = 1; dpInit(); }
    if (window.deskShow) window.deskShow(cur);
    window.scrollTo(0, 0);
  }
  $('#navMock').addEventListener('click', () => { if (window.deskMode) window.deskMode('mock'); if (location.hash === '#desk') window.deskShow('desk'); });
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

  show();
})();
