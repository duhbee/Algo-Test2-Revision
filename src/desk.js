/* ===== Desk app: study / timed / mock sessions, drills, flashcards, progress (LLP-Lab style) ===== */
(function () {
  const P = window.__practice; if (!P) return;
  const { BANK, GEN, BANKBY, GENBY, WK, TF } = P;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem('algo2:' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('algo2:' + k, JSON.stringify(v)); } catch (e) { } }
  };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmtTime = s => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`;

  /* ---------- topics (finer than weeks, like LLP Lab) ---------- */
  const TOPICS = [
    { id: '01', wk: 'F', name: 'Asymptotics & recurrences', sub: 'Big-O/Ω/Θ, counting loops, recursion, master method', a: ['f-bigo', 'f-count', 'f-rec', 'f-solve', 'f-master', 'f-sm'], view: 'foundations' },
    { id: '02', wk: 'F', name: 'Sorting & brute force', sub: 'Selection/insertion/merge/quick sort, partitioning', a: ['f-sort', 'f-part', 'f-brute'], view: 'foundations' },
    { id: '03', wk: 'F', name: 'Greedy, backtracking & DS', sub: 'Coins, knapsack, intervals, n-Queens, rod cutting, data structures', a: ['f-greedy', 'f-back', 'f-rod', 'f-ds'], view: 'foundations' },
    { id: '04', wk: '8', name: 'Inversions & closest pair', sub: 'Merge-and-count, 2δ strip, 7 neighbours', a: ['d-recipe', 'd-inv', 'd-cp'], view: 'dnc' },
    { id: '05', wk: '8', name: 'Karatsuba, Strassen & QuickHull', sub: 'Fewer subproblems, n^1.585, n^2.81, convex hull', a: ['d-kara', 'd-strassen', 'd-qh'], view: 'dnc' },
    { id: '06', wk: '8', name: 'Selection, chessboard, max subarray', sub: 'QuickSelect, 3-way partition, trominoes, crossing sum', a: ['d-sel', 'd-chess', 'd-msa'], view: 'dnc' },
    { id: '07', wk: '9', name: 'DP method', sub: 'Hallmarks, Markov property, SRTBOT, top-down vs bottom-up', a: ['p-why', 'p-hall', 'p-srtbot'], view: 'dp1' },
    { id: '08', wk: '9', name: '1D & grid DP', sub: 'Stairs, unique paths, house robber, Kadane', a: ['p-stairs', 'p-paths', 'p-rob', 'p-kadane'], view: 'dp1' },
    { id: '09', wk: '9', name: 'String & sequence DP', sub: 'LCS, common substring, edit distance, LIS', a: ['p-lcs', 'p-substr', 'p-edit', 'p-lis'], view: 'dp1' },
    { id: '10', wk: '10', name: 'Knapsack family', sub: '0/1, 1D trick, target sum, coin change, knapsack types', a: ['q-knap', 'q-target', 'q-coin', 'q-types'], view: 'dp2' },
    { id: '11', wk: '10', name: 'Intervals & interval DP', sub: 'WIS, palindromic subsequence, triangulation', a: ['q-wis', 'q-interval', 'q-lps', 'q-tri'], view: 'dp2' },
    { id: '12', wk: '10', name: 'State & bitmask DP', sub: 'Stock II, bitmasks, TSP, digit DP', a: ['q-stock', 'q-bit', 'q-star'], view: 'dp2' },
    { id: '13', wk: '11', name: 'Search & branch and bound', sub: 'DFS, BFS, IDDFS, bidirectional, B&B pruning', a: ['g-terms', 'g-dfs', 'g-bfs', 'g-better', 'g-bb'], view: 'graphs1' },
    { id: '14', wk: '11', name: 'Shortest paths', sub: 'Relaxation, Dijkstra, Bellman–Ford, SPFA, Floyd, Johnson', a: ['g-relax', 'g-dij', 'g-bf', 'g-fw', 'g-john', 'g-sum'], view: 'graphs1' },
    { id: '15', wk: '11', name: 'DAGs & topological sort', sub: "Kahn's algorithm, DFS order, DAG shortest/longest path", a: ['g-dag'], view: 'graphs1' },
    { id: '16', wk: '12', name: 'MST, union–find & A*', sub: 'Trees, Prim, Kruskal, disjoint sets, heuristics', a: ['h-tree', 'h-prim', 'h-kruskal', 'h-uf', 'h-astar'], view: 'graphs2' },
    { id: '17', wk: '12', name: 'Max flow', sub: 'Residual graph, Ford–Fulkerson, Edmonds–Karp, Dinic, min cut', a: ['h-flow', 'h-ff', 'h-ek'], view: 'graphs2' },
    { id: '18', wk: '12', name: 'Matching & Hungarian', sub: 'Bipartite test, augmenting paths, assignment', a: ['h-bip', 'h-match', 'h-hung'], view: 'graphs2' },
  ];
  const TBY = Object.fromEntries(TOPICS.map(t => [t.id, t]));
  const A2T = {}; TOPICS.forEach(t => t.a.forEach(a => (A2T[a] = t.id)));
  // keyword fallback for questions without a lesson anchor (checked within the question's week)
  const RULES = [
    ['F', /sort|pivot|partition|merge|insertion|selection|heap/i, '02'], ['F', /greedy|coin|knapsack|meeting|rod|backtrack/i, '03'], ['F', /./, '01'],
    ['8', /karatsuba|strassen|hull|multipl/i, '05'], ['8', /select|chessboard|tromino|subarray|k-th|heap/i, '06'], ['8', /./, '04'],
    ['9', /lcs|substring|edit|increasing|subsequence|horse/i, '09'], ['9', /stairs|path|robber|subarray/i, '08'], ['9', /./, '07'],
    ['10', /stock|tsp|bitmask|bit/i, '12'], ['10', /interval|palindrom|triangulation/i, '11'], ['10', /./, '10'],
    ['11', /topolog|kahn|dag/i, '15'], ['11', /dfs|bfs|branch|bound|iterative deepening|search/i, '13'], ['11', /./, '14'],
    ['12', /flow|ford|edmonds|dinic|residual/i, '17'], ['12', /bipartite|matching|hungarian|augmenting path in bipartite/i, '18'], ['12', /./, '16'],
  ];
  function topicOf(wk, s, text) {
    if (s && s[1] && A2T[s[1]]) return A2T[s[1]];
    for (const [w, re, t] of RULES) if (w === wk && re.test(text)) return t;
    return TOPICS.find(t => t.wk === wk).id;
  }
  BANK.forEach(b => { b.t = topicOf(b.wk, b.s, b.q + ' ' + b.o.join(' ')); if (!b.s || !b.s[1]) b.s = [TBY[b.t].view, TBY[b.t].a[0]]; });
  GEN.forEach(g => { g.t = topicOf(g.wk, g.s, g.tag); });
  const inst = id => { const x = P.instance(id); x.t = (BANKBY[id] || GENBY[id]).t; return x; };

  /* ---------- glossary: key terms (also feeds flashcards) ---------- */
  const GLOSS = [
    ['01', 'Big-O', /\bO\(|big-o\b/i, 'Upper bound: f(n) ≤ c·g(n) for all n ≥ n₀. Used for worst-case running time.'],
    ['01', 'Big-Ω', /Ω|omega/i, 'Lower bound: f(n) ≥ c·g(n) for all n ≥ n₀.'],
    ['01', 'Big-Θ', /Θ|theta/i, 'Tight bound: both O(g) and Ω(g).'],
    ['01', 'Recurrence', /recurrence|T\(n\)/i, 'An equation giving T(n) in terms of T on smaller inputs, plus a base case.'],
    ['01', 'Master method', /master/i, 'For T(n) = aT(n/b) + f(n): compare f(n) with n^(log_b a). Smaller → n^(log_b a); equal → ×log n; larger (+ regularity) → f(n).'],
    ['01', 'Polynomially larger', /polynomial/i, 'Bigger by a factor n^ε for some ε > 0. n lg n is NOT polynomially larger than n.'],
    ['01', 'Regularity condition', /regularity/i, 'Case 3 needs a·f(n/b) ≤ c·f(n) for some c < 1.'],
    ['02', 'Stable sort', /stable/i, 'Equal keys keep their original order. Merge sort is stable when ties take from the left.'],
    ['02', 'Pivot', /pivot/i, 'The value a partition splits around. A bad pivot (min/max every time) makes quicksort O(n²).'],
    ['02', '3-way partition', /3-way|dutch/i, 'One pass makes < p | == p | > p. In the > p branch only high-- (the swapped-in value is unexamined).'],
    ['03', 'Greedy algorithm', /greedy/i, 'Takes the best-looking choice now and never undoes it. Fast, not always optimal.'],
    ['03', 'Backtracking', /backtrack/i, 'Depth-first search over partial solutions: try a choice, recurse, undo it if it fails.'],
    ['03', 'Fractional knapsack', /fractional/i, 'Items can be split; greedy by value/weight ratio is optimal.'],
    ['04', 'Inversion', /inversion/i, 'A pair i < j with nums[i] > nums[j]. Count in O(n log n) with merge-and-count.'],
    ['04', 'Merge-and-count', /merge-and-count|crossing/i, 'While merging sorted halves, when R[j] < L[i], add the number of items left in L.'],
    ['04', '2δ strip', /strip|δ/i, 'Closest pair: points within δ of the dividing line; each checks the next 7 by y.'],
    ['05', 'Karatsuba', /karatsuba/i, '3 half-size multiplications (AC, BD, (A+B)(C+D)): T(n) = 3T(n/2) + n = O(n^1.585).'],
    ['05', 'Strassen', /strassen/i, '7 block products instead of 8: T(n) = 7T(n/2) + n² = O(n^2.81).'],
    ['05', 'Convex hull', /hull/i, 'Smallest convex polygon containing all points. QuickHull: avg O(n log n), worst O(n²).'],
    ['06', 'QuickSelect', /quickselect|k-th|select/i, 'Partition, recurse into ONE side. Expected O(n), worst O(n²); median-of-medians gives worst O(n).'],
    ['06', 'Tromino', /tromino|chessboard/i, 'L-shaped 3-square tile. A 2ᵏ×2ᵏ board minus one square needs (n² − 1)/3 of them.'],
    ['06', 'Kadane', /kadane|subarray/i, 'dp[i] = max(nums[i], dp[i−1] + nums[i]); answer = max(dp). O(n).'],
    ['07', 'Optimal substructure', /substructure/i, 'An optimal solution contains optimal solutions to its subproblems.'],
    ['07', 'Overlapping subproblems', /overlapping/i, 'A recursion hits the same small set of subproblems many times, so caching pays.'],
    ['07', 'Markov property', /markov/i, 'The future depends only on the current state. If not, add more to the state.'],
    ['07', 'Memoization', /memo|top-down/i, 'Top-down DP: recursion plus a cache of solved subproblems.'],
    ['07', 'Tabulation', /bottom-up|tabulat/i, 'Bottom-up DP: fill the table in topological order with loops.'],
    ['07', 'SRTBOT', /srtbot/i, 'Subproblem, Relate, Topological order, Base cases, Original problem, Time.'],
    ['09', 'Subsequence', /subsequence/i, 'Keeps order, may skip elements. LCS: match → diag + 1, else max(up, left).'],
    ['09', 'Substring', /substring|contiguous/i, 'Contiguous run. Common substring: match → diag + 1, else 0; answer = table max.'],
    ['09', 'Edit distance', /edit distance/i, 'Min inserts/deletes/replaces. Equal → diagonal; else 1 + min(←, ↑, ↖). Base dp[i][0] = i.'],
    ['09', 'LIS', /\blis\b|increasing subsequence/i, 'dp[i] = 1 + max dp[j] (j < i, nums[j] < nums[i]); answer max(dp). O(n²).'],
    ['10', '0/1 knapsack', /0\/1 knapsack|knapsack/i, 'dp[i][j] = max(dp[i−1][j], dp[i−1][j−w] + v). 1D: loop j DOWN. O(nW), pseudo-polynomial.'],
    ['10', 'Unbounded knapsack', /unbounded|coin change|unlimited/i, 'Items reusable: take reads the SAME row dp[i][j−w]; 1D loop goes UP.'],
    ['10', 'Target sum', /target sum/i, 'p = (sum + target)/2, then count subsets with sum p. Odd → 0.'],
    ['10', 'Pseudo-polynomial', /pseudo/i, 'Polynomial in the numeric value (like W), not in the input length.'],
    ['11', 'Weighted interval scheduling', /weighted interval|wis\b|job/i, 'Sort by finish; dp[j] = max(v[j] + dp[p[j]], dp[j−1]). O(n log n).'],
    ['11', 'Interval DP', /interval/i, 'dp[i][j] over ranges; fill shorter first (i decreasing, j increasing).'],
    ['11', 'Triangulation', /triangul/i, 'dp[i][j] = min over k of dp[i][k] + dp[k][j] + v[i]v[k]v[j]. O(n³).'],
    ['12', 'Bitmask', /bitmask|1 ?<< ?|mask/i, 'A set stored as bits. Add S|1<<j, remove S&~(1<<j), test (S>>j)&1, full (1<<n)−1.'],
    ['12', 'TSP DP', /tsp|salesman/i, 'd(i, mask) = min over j in mask of dist[i][j] + d(j, mask∖j). O(n²·2ⁿ).'],
    ['13', 'DFS', /\bdfs\b|depth-first/i, 'Go deep with a stack/recursion. O(n + m). Space O(depth).'],
    ['13', 'BFS', /\bbfs\b|breadth-first/i, 'Layer by layer with a queue. O(n + m). Shortest paths in unweighted graphs.'],
    ['13', 'IDDFS', /iterative deepening|iddfs/i, 'Depth-limited DFS with limits 0, 1, 2, …: DFS memory, BFS shallowest-first.'],
    ['13', 'Branch and bound', /branch|bound/i, 'Prune a node when its optimistic bound can\'t beat the best feasible value (max: UB ≤ best).'],
    ['14', 'Relaxation', /relax/i, 'If dist[u] + w < dist[v], set dist[v] = dist[u] + w and prev[v] = u.'],
    ['14', 'Dijkstra', /dijkstra/i, 'Non-negative weights. Finalize the smallest tentative dist next. Heap O(m log n), array O(n²).'],
    ['14', 'Bellman–Ford', /bellman/i, 'Relax all edges n−1 times; an n-th improving pass means a negative cycle. O(nm).'],
    ['14', 'Negative cycle', /negative cycle/i, 'A cycle with total weight < 0; shortest paths through it are undefined.'],
    ['14', 'Floyd–Warshall', /floyd/i, 'All pairs: for k, i, j: dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]). k outermost. O(n³).'],
    ['14', 'Johnson', /johnson/i, 'Bellman–Ford potentials h, reweight w + h(u) − h(v) ≥ 0, then Dijkstra from each vertex.'],
    ['15', 'Topological order', /topolog/i, 'Every edge u→v has u before v. Exists iff the graph is a DAG; usually not unique.'],
    ['15', "Kahn's algorithm", /kahn|in-degree/i, 'Queue all in-degree-0 vertices; pop, decrement successors. Fewer than n output ⇒ cycle.'],
    ['15', 'DAG', /\bdag\b|acyclic/i, 'Directed graph with no directed cycle. Shortest/longest paths in O(n + m), negative edges ok.'],
    ['16', 'Spanning tree', /spanning|mst/i, 'Keeps all n vertices, n−1 edges, connected. MST minimizes the total weight.'],
    ['16', 'Prim', /prim/i, 'Grow one tree: add the cheapest edge leaving it. Array O(n²), heap O(m log n).'],
    ['16', 'Kruskal', /kruskal/i, 'Sort edges; accept if the ends are in different sets (union–find). O(m log m).'],
    ['16', 'Union–find', /union|disjoint|find\(/i, 'Sets as trees; find = follow to root. Union by size/rank → O(log n).'],
    ['16', 'A* search', /a\*|heuristic|admissible/i, 'Priority f = g + h. Admissible + consistent h keeps it optimal; h = 0 is Dijkstra.'],
    ['17', 'Residual graph', /residual/i, 'Remaining capacity c − f forward, plus f backward so flow can be cancelled.'],
    ['17', 'Augmenting path', /augmenting/i, 'An s→t path with positive residuals; push its bottleneck (smallest residual).'],
    ['17', 'Ford–Fulkerson', /ford–fulkerson|ford-fulkerson|fulkerson/i, 'Augment until no path remains. O(m·F).'],
    ['17', 'Edmonds–Karp', /edmonds/i, 'Ford–Fulkerson with BFS shortest augmenting paths. O(nm²).'],
    ['17', 'Dinic', /dinic|level graph|blocking/i, 'BFS level graph, blocking flow per phase, ≤ n−1 phases. O(n²m).'],
    ['17', 'Min cut', /min(imum)? cut/i, 'Smallest total capacity separating s from t. Max flow = min cut.'],
    ['18', 'Bipartite graph', /bipartite/i, 'Vertices split into U and V with edges only between them. Test by BFS 2-colouring; odd cycle ⇒ no.'],
    ['18', 'Hungarian algorithm', /hungarian|assignment/i, 'Row min, column min, cover zeros with min lines; if < n, subtract k from uncovered, add to double-covered. O(n³).'],
  ].map(([t, term, re, d]) => ({ t, term, re, d }));
  const termsIn = text => GLOSS.filter(g => g.re.test(text)).slice(0, 4);

  /* ---------- flashcards ---------- */
  const EXTRA = [
    ['01', 'T(n) = 2T(n/2) + n', 'Θ(n log n) (case 2). Merge sort, inversions, closest pair.'],
    ['01', 'T(n) = T(n/2) + 1', 'Θ(log n). Binary search, fast power.'],
    ['01', 'T(n) = T(n/2) + n', 'Θ(n). QuickSelect expected.'],
    ['01', 'T(n) = 2T(n/2) + n lg n', 'Master method can\'t apply (gap between cases 2 and 3).'],
    ['01', 'Order these: n!, 2ⁿ, n³, n log n', 'n log n < n³ < 2ⁿ < n!'],
    ['02', 'Quicksort worst case and when', 'O(n²): pivot is min/max every time, e.g. sorted input with first-element pivot.'],
    ['02', 'Insertion sort on sorted input', 'O(n).'],
    ['03', 'Greedy coin failure example', 'Coins {1, 7, 10}, make 15: greedy 6 coins, optimal 7+7+1 = 3.'],
    ['03', 'Interval scheduling greedy rule', 'Sort by END time; take each meeting starting after the last chosen end.'],
    ['04', 'Inversions of a reverse-sorted array of n', 'n(n−1)/2.'],
    ['04', 'Closest pair complexity', 'O(n log n): presort, T(n) = 2T(n/2) + O(n).'],
    ['05', 'Karatsuba recurrence', '3T(n/2) + O(n) → O(n^log₂3) ≈ O(n^1.585).'],
    ['05', 'Strassen recurrence', '7T(n/2) + O(n²) → O(n^2.81).'],
    ['06', 'Top-k smallest with a heap', 'O(n log k) using a max-heap of size k.'],
    ['06', 'Max subarray: D&C vs DP', 'D&C O(n log n); Kadane O(n).'],
    ['07', 'Fibonacci: naive vs DP', 'Naive exponential (~1.6ⁿ); DP O(n); matrix power O(log n).'],
    ['07', 'Longest simple path has optimal substructure?', 'No. Sub-paths of a longest path need not be longest.'],
    ['08', 'Stairs, no two 1-steps in a row: state', 'dp[i][1] = dp[i−1][2]; dp[i][2] = dp[i−2][1] + dp[i−2][2].'],
    ['08', 'Unique paths m×n', 'dp[i][j] = dp[i−1][j] + dp[i][j−1]; first row/col 1. = C(m+n−2, m−1).'],
    ['08', 'House robber recurrence', 'dp[i] = max(dp[i−1], dp[i−2] + nums[i]).'],
    ['09', 'LCS recurrence', 'Match: dp[i−1][j−1] + 1. Else max(dp[i−1][j], dp[i][j−1]). O(nm).'],
    ['09', 'Edit distance: which neighbour is insert?', 'dp[i][j−1] (left). Delete = up, replace = diagonal.'],
    ['10', '0/1 knapsack 1D loop direction', 'j from W DOWN to w[i] (keeps the previous row\'s values).'],
    ['10', 'Coin change init', 'dp[0] = 0, others INT_MAX/2 (avoid overflow on +1). −1 if unreachable.'],
    ['10', 'Knapsack: counting vs optimizing', 'Counting adds (+); optimizing uses max/min.'],
    ['11', 'LPS recurrence', 'Ends equal: dp[i+1][j−1] + 2; else max(dp[i+1][j], dp[i][j−1]). i ↓, j ↑.'],
    ['11', 'WIS p[j]', 'Last job (sorted by finish) that ends ≤ start of job j. Binary search.'],
    ['12', 'Stock II recurrences', 'hold0 = max(hold0, hold1 + p); hold1 = max(hold1, hold0 − p). Start hold1 = −∞.'],
    ['12', 'Enumerate subsets of X', 'for (s = X; ; s = (s − 1) & X) { …; if (s == 0) break; }'],
    ['13', 'B&B prune rule (max / min)', 'Max: prune if UB ≤ best. Min: prune if LB ≥ best.'],
    ['13', 'BFS / DFS data structure', 'BFS queue, DFS stack (or recursion). Both O(n + m).'],
    ['14', 'Why not Dijkstra with negative edges?', 'A finalized vertex could later improve. Adding a constant doesn\'t fix it.'],
    ['14', 'Bellman–Ford passes', 'n − 1, then one more to detect negative cycles.'],
    ['14', 'Which algorithm is O(n²) on a complete graph?', 'BFS (O(n + m), m = Θ(n²)).'],
    ['15', 'Kahn processes fewer than n vertices', 'The graph has a directed cycle.'],
    ['15', 'DAG shortest path: why one pass?', 'In topological order every predecessor is processed first, so dist is final.'],
    ['16', 'Connected graph, n vertices, n edges', 'Exactly one cycle. MST in O(n): drop its heaviest edge.'],
    ['16', 'Prim vs Dijkstra key', 'Prim: single edge weight to the tree. Dijkstra: total distance from the source.'],
    ['17', 'Why backward edges?', 'Later paths can cancel (reroute) earlier flow; avoids blocking flows.'],
    ['17', 'Max-flow complexities', 'FF O(mF), Edmonds–Karp O(nm²), Dinic O(n²m).'],
    ['18', 'Hungarian stop condition', 'Minimum lines covering all zeros = n.'],
    ['18', 'Matching as max flow', 's→U, U→V, V→t, all capacity 1. Max flow = max matching.'],
  ];
  const CARDS = GLOSS.map((g, i) => ({ id: 'k' + i, t: g.t, f: g.term, b: g.d })).concat(EXTRA.map(([t, f, b], i) => ({ id: 'x' + i, t, f, b })));

  /* ---------- state ---------- */
  const stats = store.get('pstats', {});
  const saveStats = () => store.set('pstats', stats);
  const record = (id, ok) => { const s = stats[id] || (stats[id] = { seen: 0, right: 0 }); s.seen++; if (ok) s.right++; s.last = ok; saveStats(); };
  const DEF = { mode: 'study', topics: TOPICS.map(t => t.id), source: 'all', focus: 'mixed', count: 20 };
  let cfg = Object.assign({}, DEF, store.get('dcfg', {}));
  const saveCfg = () => { store.set('dcfg', cfg); renderDesk(); };
  let S = store.get('dsession', null);
  const saveS = () => store.set('dsession', S);

  function pool(topics, source) {
    const ok = id => { const st = stats[id]; return source === 'unseen' ? !st : source === 'missed' ? !!(st && st.last === false) : true; };
    const concept = BANK.filter(b => topics.includes(b.t) && b.k !== 'calc' && ok(b.id)).map(b => b.id);
    const calc = BANK.filter(b => topics.includes(b.t) && b.k === 'calc' && ok(b.id)).map(b => b.id)
      .concat(GEN.filter(g => topics.includes(g.t) && (source !== 'unseen' || !stats[g.id]) && (source !== 'missed' || ok(g.id))).map(g => g.id));
    return { concept, calc };
  }
  function draw(n, topics, focus, source, avoid) {
    const { concept, calc } = pool(topics, source);
    const share = focus === 'calc' ? 0.8 : focus === 'concept' ? 0.2 : 0.5;
    if (n === 'all') n = concept.length + calc.length;
    let nc = Math.round(n * share);
    const used = new Set(avoid || []), out = [];
    const take = (ids, k, repeatGen) => {
      const byT = {}; shuffle(ids).forEach(id => { const t = (BANKBY[id] || GENBY[id]).t; (byT[t] = byT[t] || []).push(id); });
      const ts = shuffle(Object.keys(byT)); let i = 0, guard = 0;
      while (k > 0 && ts.length && guard++ < 5000) {
        const t = ts[i % ts.length], list = byT[t];
        const idx = list.findIndex(x => GENBY[x] ? true : !used.has(x));
        if (idx < 0) { ts.splice(i % ts.length, 1); continue; }
        const id = list[idx];
        if (GENBY[id]) { if (repeatGen) list.push(list.splice(idx, 1)[0]); else list.splice(idx, 1); } else { used.add(id); list.splice(idx, 1); }
        out.push(id); k--; i++;
      }
      return k;
    };
    const leftC = take(calc, nc, true);
    const leftK = take(concept, n - nc + leftC, false);
    if (leftK > 0) take(calc, leftK, true);
    return shuffle(out);
  }

  /* ---------- desk ---------- */
  const deskRoot = () => $('#deskRoot');
  function renderDesk() {
    const { concept, calc } = pool(cfg.topics, cfg.source);
    const seen = Object.keys(stats).length, right = Object.values(stats).filter(s => s.last).length, missed = Object.values(stats).filter(s => s.last === false).length;
    const known = store.get('known', []).length, mock = store.get('lastMock', null);
    const n = cfg.count === 'all' ? concept.length + calc.length : cfg.count === 'endless' ? '∞' : cfg.count;
    const groupOn = ids => ids.every(id => cfg.topics.includes(id)) && cfg.topics.length === ids.length;
    const wkIds = w => TOPICS.filter(t => w.includes(t.wk)).map(t => t.id);
    deskRoot().innerHTML = `
    <div class="dk-hero"><div class="eyebrow">Revision desk · weeks 8–12</div><h1>Optimal substructure, optimal marks.</h1>
      <p class="lede">${BANK.length} fixed questions plus ${GEN.length} generators that never run out, ${CARDS.length} flashcards, step-through labs, short-answer practice and a full timed mock.</p></div>
    <div class="dk-grid"><div class="dk-col">
      <div class="dk-block"><div class="dk-h"><span>Choose how to practise</span><span class="dk-step">01 / MODE</span></div>
        <div class="dk-modes">
          ${[['study', '✎', 'Study mode', 'Untimed. Instant feedback, the working, key terms and the lesson reference after every answer.', 'Learn'],
             ['timed', '◷', 'Timed set', '90 s per question. Marks and explanations only at the end.', 'Pressure'],
             ['mock', '▣', 'Mock exam', '40 MCQ / T-F / numeric + 4 short answers in 110 minutes, like Test 2.', 'Full paper']].map(([v, ic, t, d, tag]) =>
            `<button type="button" class="dk-mode${cfg.mode === v ? ' on' : ''}" data-mode="${v}"><span class="dk-ic">${ic}</span><b>${t}</b><span>${d}</span><em>${tag}</em></button>`).join('')}
        </div></div>
      <div class="dk-block"><div class="dk-h"><span>Pick topics</span><span class="dk-quick">
          <button type="button" data-grp="all" class="${groupOn(TOPICS.map(t => t.id)) ? 'on' : ''}">All</button> ·
          <button type="button" data-grp="F" class="${groupOn(wkIds(['F'])) ? 'on' : ''}">Foundations</button> ·
          <button type="button" data-grp="812" class="${groupOn(wkIds(['8', '9', '10', '11', '12'])) ? 'on' : ''}">Weeks 8–12</button> ·
          <button type="button" data-grp="none">Clear</button></span></div>
        <div class="dk-topics">${TOPICS.map(t => { const nb = BANK.filter(b => b.t === t.id).length, ng = GEN.filter(g => g.t === t.id).length;
          return `<label class="dk-topic${cfg.topics.includes(t.id) ? ' on' : ''}"><input type="checkbox" data-t="${t.id}"${cfg.topics.includes(t.id) ? ' checked' : ''}><span class="dk-num">${t.id}</span><span class="dk-tt"><b>${esc(t.name)}</b><small>${esc(WK[t.wk].label.split('·')[0].trim())} · ${esc(t.sub)}</small></span><span class="dk-cnt">${nb} Qs${ng ? ` + ${ng} gen` : ''}</span></label>`; }).join('')}</div></div>
      ${cfg.mode === 'mock' ? '' : `<div class="dk-block"><div class="dk-h"><span>Tune the set</span><span class="dk-step">02 / FILTER</span></div>
        <div class="dk-row"><span class="dk-lbl">Question source</span><div class="dk-seg">${[['all', 'All'], ['unseen', 'Not seen yet'], ['missed', `My mistakes (${missed})`]].map(([v, l]) => `<button type="button" data-src="${v}" class="${cfg.source === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
        <div class="dk-row"><span class="dk-lbl">Focus</span><div class="dk-seg">${[['calc', 'Calculation'], ['mixed', 'Mixed'], ['concept', 'Concept']].map(([v, l]) => `<button type="button" data-focus="${v}" class="${cfg.focus === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
        <div class="dk-row"><span class="dk-lbl">Questions</span><div class="dk-seg">${[[10, '10'], [20, '20'], [40, '40'], ['all', 'All'], ['endless', '∞ Endless']].map(([v, l]) => `<button type="button" data-count="${v}" class="${cfg.count === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
        <p class="note">${n} questions · ${calc.length} calculation / ${concept.length} concept available in this filter · ${cfg.mode === 'study' ? 'untimed, instant feedback' : (typeof n === 'number' ? fmtTime(n * 90) : '90 s each') + ' time limit'}${cfg.count === 'endless' && cfg.mode === 'timed' ? ' (endless runs untimed)' : ''}</p></div>`}
      <div class="dk-go"><button type="button" class="btn" id="dkStart"${concept.length + calc.length ? '' : ' disabled'}>${cfg.mode === 'mock' ? 'Start mock exam (110 min)' : cfg.mode === 'timed' ? 'Start timed set' : 'Start study session'} →</button>
        ${S && !S.done ? `<button type="button" class="btn ghost" id="dkResume">Resume session (${S.idx + 1}/${S.endless ? '∞' : S.items.length})</button>` : ''}</div>
    </div>
    <aside class="dk-side">
      <div class="dk-card dk-test"><div class="eyebrow">Tests</div><h3>CSD3130 · Test 2</h3>
        <dl><dt>When</dt><dd>Tue 1 Dec 2026<br>10:00–11:50 or 12:00–13:50</dd><dt>Where</dt><dd>E2-08-14</dd><dt>Format</dt><dd>Closed book, written: MCQ, T/F, short answer</dd><dt>Topics</dt><dd>Weeks 8–12 + some first-half basics</dd></dl>
        <ul class="dk-ticks"><li>Double-sided A4 cheat sheet (handed in)</li><li>Calculator allowed, not needed</li><li>SIT card; &gt;15 min late = absent</li><li>Short-answer programming is mainly DP</li><li>Write intermediate steps for partial credit</li></ul></div>
      <div class="dk-card"><div class="eyebrow">Your progress</div>
        <div class="dk-stats"><div><b>${seen}</b><span>questions attempted</span></div><div><b>${seen ? Math.round(100 * right / seen) : 0}%</b><span>last-try accuracy</span></div><div><b>${known}/${CARDS.length}</b><span>flashcards known</span></div><div><b>${mock ? mock.pct + '%' : '—'}</b><span>last mock</span></div></div>
        <a href="#progress">See weak topics →</a></div>
      <div class="dk-card"><div class="eyebrow">Quick start</div>
        <p class="dk-links"><a href="#foundations">Read the notes</a> · <a href="#cards">Flashcards</a> · <a href="#drills">Calculation drills</a> · <a href="#worked">Short answers</a> · <a href="#dp-lab">Labs</a> · <a href="#cheatsheet">Build your A4 sheet</a></p></div>
      <p class="note">Built from your CSD3130 L01–L05 and week 8–12 slides, tutorials and the revision deck. Practice questions, not predictions of the test.</p>
    </aside></div>`;
    const R = deskRoot();
    R.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { cfg.mode = b.dataset.mode; saveCfg(); });
    R.querySelectorAll('[data-t]').forEach(c => c.onchange = () => { cfg.topics = TOPICS.map(t => t.id).filter(id => R.querySelector(`[data-t="${id}"]`).checked); saveCfg(); });
    R.querySelectorAll('[data-grp]').forEach(b => b.onclick = () => { const g = b.dataset.grp; cfg.topics = g === 'all' ? TOPICS.map(t => t.id) : g === 'none' ? [] : wkIds(g === 'F' ? ['F'] : ['8', '9', '10', '11', '12']); saveCfg(); });
    R.querySelectorAll('[data-src]').forEach(b => b.onclick = () => { cfg.source = b.dataset.src; saveCfg(); });
    R.querySelectorAll('[data-focus]').forEach(b => b.onclick = () => { cfg.focus = b.dataset.focus; saveCfg(); });
    R.querySelectorAll('[data-count]').forEach(b => b.onclick = () => { const v = b.dataset.count; cfg.count = isNaN(+v) ? v : +v; saveCfg(); });
    $('#dkStart').onclick = () => {
      if (cfg.mode === 'mock') return startMock();
      const endless = cfg.count === 'endless';
      const ids = draw(endless ? 6 : cfg.count, cfg.topics, cfg.focus, cfg.source);
      startSession(ids, endless ? 'study' : cfg.mode, endless);
    };
    const res = $('#dkResume'); if (res) res.onclick = () => { location.hash = 'practice'; };
  }

  /* ---------- sessions ---------- */
  function startSession(ids, mode, endless) {
    const items = ids.map(inst);
    S = { mode, items, ans: items.map(() => null), checked: items.map(() => false), idx: 0, endless: !!endless, deadline: mode === 'timed' ? Date.now() + items.length * 90000 : null, done: false, hint: {} };
    saveS(); location.hash = 'practice'; if (location.hash === '#practice') renderRun();
  }
  function startMock() {
    const ids = draw(40, cfg.topics, 'mixed', 'all');
    const sa = shuffle($$('[data-view="worked"] details.sol')).slice(0, 4).map(d => ({ q: d.querySelector('summary').textContent, model: d.querySelector('.reveal').innerHTML, mine: '', score: null, max: 5 }));
    const items = ids.map(inst);
    S = { mode: 'mock', items, ans: items.map(() => null), checked: items.map(() => false), idx: 0, endless: false, deadline: Date.now() + 110 * 60000, done: false, sa };
    saveS(); location.hash = 'practice'; if (location.hash === '#practice') renderRun();
  }
  const isRight = (it, a) => { if (a === null || a === undefined) return false; if (it.type === 'num') { const v = Number(String(a).replace(/[,\s]/g, '').replace('−', '-')); return !isNaN(v) && v === Number(it.a); } return a === it.a; };
  const ansText = (it, a) => a === null || a === undefined ? '(blank)' : it.type === 'num' ? String(a) : it.o[a];
  const corrText = it => it.type === 'num' ? String(it.a) : it.o[it.a];
  const lessonLink = it => it.s && it.s[1] ? `<a href="#${it.s[0]}" data-open="${it.s[0]}|${it.s[1]}">${esc(TBY[it.t].name)} notes</a>` : '';

  function teachPanel(it, a) {
    const ok = isRight(it, a), mine = ansText(it, a), corr = corrText(it);
    const terms = termsIn(it.q + ' ' + (it.type === 'num' ? '' : it.o.join(' ')) + ' ' + (it.why || '')).concat(termsIn(TBY[it.t].name)).filter((g, i, arr) => arr.findIndex(x => x.term === g.term) === i).slice(0, 4);
    const corrTerms = termsIn(corr).filter(g => !/^O\(|Θ/.test(corr) || g.term.startsWith('Big'));
    const mineTerms = a === null ? [] : termsIn(mine).filter(g => !corrTerms.some(c => c.term === g.term));
    let h = `<div class="tp ${ok ? 'ok' : 'no'}"><p class="tp-head"><b>${ok ? 'Correct.' : 'Not quite.'}</b> ${ok ? '' : `Answer: <b>${esc(corr)}</b>.`} ${esc(it.why || '')}</p>
      <p class="note">Source: ${esc(WK[it.wk].label)} · ${lessonLink(it)}</p>`;
    if (!ok) {
      h += `<div class="tp-box"><div class="tp-k">Why not your answer?</div><p>${it.type === 'num'
        ? `You entered <b>${esc(mine)}</b>; the computed value is <b>${esc(corr)}</b>. Redo the working above step by step${it.gen ? ' (or step the same algorithm in the labs)' : ''}.`
        : `“${esc(mine)}” is a distractor. ${mineTerms.length ? mineTerms.map(g => `<b>${esc(g.term)}</b>: ${esc(g.d)}`).join(' ') + ' ' : ''}The key fact: ${esc(it.why || '')}`}</p>
        <div class="tp-k">What the correct answer means</div><p>“${esc(corr)}”${corrTerms.length ? ' — ' + corrTerms.map(g => `<b>${esc(g.term)}</b>: ${esc(g.d)}`).join(' ') : ''}${it.hint ? ` <span class="note">How to get there: ${esc(it.hint)}</span>` : ''}</p></div>`;
    }
    if (terms.length) h += `<details class="tp-terms"${ok ? '' : ' open'}><summary>Key terms (${terms.length})</summary><dl>${terms.map(g => `<dt>${esc(g.term)}</dt><dd>${esc(g.d)}</dd>`).join('')}</dl></details>`;
    return h + '</div>';
  }

  let timer = null;
  const runRoot = () => $('#prRoot');
  function renderRun() {
    clearInterval(timer);
    if (!S) { runRoot().innerHTML = `<div class="dk-empty"><p>No session running.</p><a class="btn" href="#desk">Go to the desk</a></div>`; return; }
    if (S.done) return renderResults();
    if (S.endless && S.idx >= S.items.length - 2) { draw(6, cfg.topics, cfg.focus, cfg.source, S.items.filter(x => !x.gen).map(x => x.id)).forEach(id => { S.items.push(inst(id)); S.ans.push(null); S.checked.push(false); }); saveS(); }
    const inSA = S.mode === 'mock' && S.idx >= S.items.length;
    const total = S.endless ? '∞' : S.items.length + (S.sa ? S.sa.length : 0);
    const study = S.mode === 'study';
    const progPct = S.endless ? 100 : Math.round(100 * (S.idx + 1) / total);
    let body;
    if (inSA) {
      const k = S.idx - S.items.length, sa = S.sa[k];
      body = `<div class="qcard"><div class="qtags"><span class="pill">Short answer ${k + 1} / ${S.sa.length}</span><span class="pill">${sa.max} marks</span></div>
        <h2 class="pr-q">${esc(sa.q.replace(/^\d+\.\s*/, ''))}</h2>
        <label class="note" for="saIn">Write your working (C/C++-like code or pseudocode is fine). It is saved as you type; model answers and self-marking come at the end.</label>
        <textarea id="saIn" rows="12" class="sa-in">${esc(sa.mine)}</textarea>
        <div class="pr-nav"><button type="button" class="btn ghost" id="rBack">← Back</button><button type="button" class="btn" id="rNext">${k === S.sa.length - 1 ? 'Finish mock' : 'Next →'}</button></div></div>`;
    } else {
      const i = S.idx, it = S.items[i], a = S.ans[i], locked = study && S.checked[i];
      const opts = it.type === 'num'
        ? `<div class="pr-num"><label for="prIn">Your answer</label><div class="pr-numrow"><input id="prIn" type="text" inputmode="decimal" autocomplete="off" value="${a === null ? '' : esc(a)}"${locked ? ' disabled' : ''} placeholder="Type a number">${study && !locked ? '<button type="button" class="btn" id="rCheck">Check</button>' : ''}</div></div>`
        : `<div class="pr-opts">${it.o.map((o, k) => { let c = 'pr-opt'; if (a === k) c += ' sel'; if (locked) { if (k === it.a) c += ' right'; else if (k === a) c += ' wrong'; } return `<button type="button" class="${c}" data-k="${k}"${locked ? ' disabled' : ''}><span class="pr-key">${it.type === 'tf' ? 'TF'[k] : 'ABCD'[k]}</span><span>${esc(o)}</span></button>`; }).join('')}</div>`;
      body = `<div class="qcard"><div class="qtags"><span class="pill">${esc(TBY[it.t].id)} · ${esc(TBY[it.t].name)}</span><span class="pill">${it.gen ? 'Fresh numbers' : 'Bank'}</span><span class="pill">${it.kind === 'calc' ? 'Calculation' : 'Concept'}</span><span class="pill">${it.type === 'num' ? 'Numeric' : it.type === 'tf' ? 'True / False' : 'MCQ'}</span></div>
        <h2 class="pr-q">${esc(it.q)}</h2>${it.code ? `<pre><code>${esc(it.code)}</code></pre>` : ''}${opts}
        ${S.hint && S.hint[i] && !locked ? `<div class="pr-hint"><b>Where to look:</b> ${esc(TBY[it.t].name)} (${lessonLink(it)}). ${esc(it.hint || '')}</div>` : ''}
        ${locked ? teachPanel(it, a) : ''}
        <div class="pr-nav"><button type="button" class="btn ghost" id="rBack"${i === 0 ? ' disabled' : ''}>← Back</button>
          ${study && !locked ? '<button type="button" class="btn ghost" id="rHint">Show where to look</button>' : '<span></span>'}
          <button type="button" class="btn" id="rNext">${!S.endless && S.mode !== 'mock' && i === S.items.length - 1 ? 'Finish' : 'Next →'}</button></div></div>`;
    }
    const nums = S.endless ? '' : `<div class="qnums">${S.items.map((x, k) => { let c = 'qn'; if (k === S.idx) c += ' cur'; if (S.ans[k] !== null) c += study ? (S.checked[k] ? (isRight(x, S.ans[k]) ? ' ok' : ' no') : '') : ' done'; return `<button type="button" class="${c}" data-go="${k}">${k + 1}</button>`; }).join('')}${S.sa ? S.sa.map((x, k) => `<button type="button" class="qn sa${S.idx === S.items.length + k ? ' cur' : ''}${x.mine ? ' done' : ''}" data-go="${S.items.length + k}">SA${k + 1}</button>`).join('') : ''}</div>`;
    const right = S.items.reduce((s, x, k) => s + (S.checked[k] && isRight(x, S.ans[k]) ? 1 : 0), 0);
    runRoot().innerHTML = `<div class="qwrap">
      <div class="qbar"><a href="#desk" class="pr-link">← Desk</a><div class="qprog"><i style="width:${progPct}%"></i></div><span class="qcount">${S.idx + 1} / ${total}</span>
        ${S.deadline ? '<span class="pr-timer" id="rTimer"></span>' : study ? `<span class="pill">${right}/${S.checked.filter(Boolean).length} right</span>` : ''}
        <button type="button" class="pr-link" id="rEnd">${S.mode === 'study' ? 'End session' : 'Finish & mark'}</button></div>
      ${body}${nums}
      <p class="note">Keys: A–D / 1–4 / T–F choose · ← → move · Enter next${study ? ' · H hint' : ''}</p></div>`;
    // wire
    const R = runRoot();
    R.querySelectorAll('.pr-opt').forEach(b => b.onclick = () => choose(+b.dataset.k));
    const inp = $('#prIn'); if (inp) { inp.oninput = () => { S.ans[S.idx] = inp.value.trim() === '' ? null : inp.value.trim(); saveS(); }; if (!inp.disabled) inp.focus(); }
    const ck = $('#rCheck'); if (ck) ck.onclick = checkNum;
    const sa = $('#saIn'); if (sa) { sa.oninput = () => { S.sa[S.idx - S.items.length].mine = sa.value; saveS(); }; sa.focus(); }
    const hb = $('#rHint'); if (hb) hb.onclick = () => { S.hint[S.idx] = true; saveS(); renderRun(); };
    $('#rBack').onclick = () => { if (S.idx > 0) { S.idx--; saveS(); renderRun(); } };
    $('#rNext').onclick = next;
    $('#rEnd').onclick = finish;
    R.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { S.idx = +b.dataset.go; saveS(); renderRun(); });
    wireOpen(R);
    if (S.deadline) { const tick = () => { const el = $('#rTimer'); if (!el) return clearInterval(timer); const left = Math.max(0, (S.deadline - Date.now()) / 1000); el.textContent = fmtTime(left) + ' left'; el.classList.toggle('low', left < 300); if (!left) finish(); }; tick(); timer = setInterval(tick, 1000); }
  }
  function choose(k) {
    const i = S.idx, it = S.items[i]; if (!it || it.type === 'num') return;
    if (S.mode === 'study') { if (S.checked[i]) return; S.ans[i] = k; S.checked[i] = true; record(it.id, isRight(it, k)); }
    else S.ans[i] = k;
    saveS(); renderRun();
  }
  function checkNum() { const i = S.idx, it = S.items[i]; if (S.mode !== 'study' || S.checked[i] || S.ans[i] === null) return; S.checked[i] = true; record(it.id, isRight(it, S.ans[i])); saveS(); renderRun(); }
  function next() {
    const last = S.items.length + (S.sa ? S.sa.length : 0) - 1;
    if (!S.endless && S.idx >= last) return finish();
    S.idx++; saveS(); renderRun();
  }
  function finish() {
    clearInterval(timer);
    if (S.mode !== 'study') S.items.forEach((it, k) => { if (!S.checked[k]) { S.checked[k] = true; record(it.id, isRight(it, S.ans[k])); } });
    S.done = true; saveS(); renderResults();
  }
  function mockScore() {
    const auto = S.items.reduce((s, x, k) => s + (isRight(x, S.ans[k]) ? 1 : 0), 0);
    const sa = S.sa.reduce((s, x) => s + (x.score || 0), 0), max = S.items.length + S.sa.reduce((s, x) => s + x.max, 0);
    return { auto, sa, max, pct: Math.round(100 * (auto + sa) / max) };
  }
  function renderResults() {
    const rows = S.items.map((it, k) => ({ it, k, ok: isRight(it, S.ans[k]), done: S.checked[k] })).filter(r => r.done);
    const right = rows.filter(r => r.ok).length;
    const byT = TOPICS.map(t => { const rs = rows.filter(r => r.it.t === t.id); return { t, n: rs.length, ok: rs.filter(r => r.ok).length }; }).filter(x => x.n);
    const missed = rows.filter(r => !r.ok);
    let head = `<h1>${right} / ${rows.length} correct${rows.length ? ` · ${Math.round(100 * right / rows.length)}%` : ''}</h1>`;
    if (S.mode === 'mock') { const m = mockScore(); store.set('lastMock', { pct: m.pct, when: Date.now() }); head = `<h1>Mock: ${m.auto + m.sa} / ${m.max} · ${m.pct}%</h1><p class="note">MCQ/T-F/numeric ${m.auto}/${S.items.length} · short answers ${m.sa}/${S.sa.reduce((s, x) => s + x.max, 0)} (self-marked below)</p>`; }
    runRoot().innerHTML = `<div class="qwrap"><div class="eyebrow">${S.mode === 'mock' ? 'Mock exam' : S.mode === 'timed' ? 'Timed set' : 'Study session'} · results</div>${head}
      <div class="pr-bars">${byT.map(p => `<div class="pr-bar"><span>${p.t.id} ${esc(p.t.name)}</span><div class="pr-track"><i style="width:${Math.round(100 * p.ok / p.n)}%"></i></div><b>${p.ok}/${p.n}</b></div>`).join('')}</div>
      <div class="stepbar"><a class="btn" href="#desk" id="rNew">New session</a>${missed.length ? `<button type="button" class="btn ghost" id="rRetry">Study the ${missed.length} I missed</button>` : ''}</div>
      ${S.sa ? `<h2>Short answers: compare and self-mark</h2>${S.sa.map((x, k) => `<div class="qcard sa-res"><h3>${esc(x.q)}</h3><div class="sa-cols"><div><div class="tp-k">Your answer</div><pre class="sa-mine">${esc(x.mine || '(blank)')}</pre></div><div><div class="tp-k">Model answer</div><div class="sa-model">${x.model}</div></div></div>
        <div class="dk-seg">Marks: ${[0, 1, 2, 3, 4, 5].map(v => `<button type="button" data-sa="${k}" data-v="${v}" class="${x.score === v ? 'on' : ''}">${v}</button>`).join('')}</div></div>`).join('')}` : ''}
      <h2>Review</h2>${rows.map(r => `<details class="sol"${r.ok ? '' : ' open'}><summary>${r.ok ? '✓' : '✗'} ${esc(r.it.q.length > 120 ? r.it.q.slice(0, 120) + '…' : r.it.q)}</summary><div class="reveal">${r.it.code ? `<pre><code>${esc(r.it.code)}</code></pre>` : ''}<p>Your answer: <b>${esc(ansText(r.it, S.ans[r.k]))}</b></p>${teachPanel(r.it, S.ans[r.k])}</div></details>`).join('')}</div>`;
    const R = runRoot();
    $('#rNew').onclick = () => { S = null; saveS(); };
    const rt = $('#rRetry'); if (rt) rt.onclick = () => startSession(missed.map(r => r.it.id), 'study');
    R.querySelectorAll('[data-sa]').forEach(b => b.onclick = () => { S.sa[+b.dataset.sa].score = +b.dataset.v; saveS(); renderResults(); });
    wireOpen(R);
  }
  function wireOpen(R) { R.querySelectorAll('[data-open]').forEach(b => b.onclick = e => { e.preventDefault(); const [v, id] = b.dataset.open.split('|'); location.hash = v; setTimeout(() => { const t = document.getElementById(id); if (t) t.scrollIntoView({ block: 'start' }); }, 80); }); }

  /* ---------- drills ---------- */
  let D = { g: store.get('drillGen', GEN[0].id), it: null, ans: null, done: false, streak: 0, ok: 0, n: 0 };
  function renderDrills() {
    if (!D.it) { D.it = inst(D.g); D.ans = null; D.done = false; }
    const it = D.it, R = $('#drillRoot');
    const groups = Object.values(P.WEEKS).map(w => ({ w, gs: GEN.filter(g => g.wk === w.id) })).filter(x => x.gs.length);
    R.innerHTML = `<div class="dr-chips">${groups.map(gr => `<div class="dr-grp"><span class="dk-lbl">${esc(gr.w.label.split('·')[0].trim())}</span>${gr.gs.map(g => `<button type="button" class="chip${g.id === D.g ? ' on' : ''}" data-g="${g.id}">${esc(g.tag)}</button>`).join('')}</div>`).join('')}</div>
      <div class="qcard dr-card"><div class="qtags"><span class="pill">${esc(TBY[it.t].id)} · ${esc(TBY[it.t].name)}</span><span class="pill">Fresh numbers</span></div>
        <h2 class="pr-q">${esc(it.q)}</h2>${it.code ? `<pre><code>${esc(it.code)}</code></pre>` : ''}
        ${it.type === 'num' ? `<div class="pr-numrow"><input id="drIn" type="text" inputmode="decimal" autocomplete="off" placeholder="Answer" value="${D.ans === null ? '' : esc(D.ans)}"${D.done ? ' disabled' : ''}><button type="button" class="btn" id="drCheck"${D.done ? ' disabled' : ''}>Check</button></div>`
          : `<div class="pr-opts">${it.o.map((o, k) => { let c = 'pr-opt'; if (D.done) { if (k === it.a) c += ' right'; else if (k === D.ans) c += ' wrong'; } return `<button type="button" class="${c}" data-k="${k}"${D.done ? ' disabled' : ''}><span class="pr-key">${it.type === 'tf' ? 'TF'[k] : 'ABCD'[k]}</span><span>${esc(o)}</span></button>`; }).join('')}</div>`}
        ${D.done ? teachPanel(it, D.ans) : ''}
        <div class="pr-nav"><span class="note">Streak ${D.streak} · ${D.ok}/${D.n} correct this visit</span><button type="button" class="btn${D.done ? '' : ' ghost'}" id="drNew">${D.done ? 'Next →' : 'Skip / new'}</button></div></div>`;
    R.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { D.g = b.dataset.g; store.set('drillGen', D.g); D.it = null; renderDrills(); });
    R.querySelectorAll('.pr-opt').forEach(b => b.onclick = () => drillAnswer(+b.dataset.k));
    const di = $('#drIn'); if (di) { di.oninput = () => (D.ans = di.value.trim() || null); if (!D.done) di.focus(); di.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); D.done ? newDrill() : drillAnswer(D.ans); } }; }
    const dc = $('#drCheck'); if (dc) dc.onclick = () => drillAnswer(D.ans);
    $('#drNew').onclick = newDrill;
    wireOpen(R);
  }
  function drillAnswer(a) { if (D.done || a === null || a === undefined) return; D.ans = a; D.done = true; const ok = isRight(D.it, a); D.n++; if (ok) { D.ok++; D.streak++; } else D.streak = 0; record(D.it.id, ok); renderDrills(); }
  function newDrill() { D.it = null; renderDrills(); }

  /* ---------- flashcards ---------- */
  let C = { topic: store.get('cardTopic', 'all'), hide: store.get('cardHide', false), order: null, i: 0, flip: false };
  function cardList() { const known = new Set(store.get('known', [])); let l = CARDS.filter(c => C.topic === 'all' || c.t === C.topic); if (C.hide) l = l.filter(c => !known.has(c.id)); if (C.order) l = C.order.map(id => l.find(c => c.id === id)).filter(Boolean).concat(l.filter(c => !C.order.includes(c.id))); return l; }
  function renderCards() {
    const known = new Set(store.get('known', [])), list = cardList(); if (C.i >= list.length) C.i = 0;
    const c = list[C.i], R = $('#cardRoot');
    R.innerHTML = `<div class="cd-bar"><select id="cdTopic" aria-label="Topic"><option value="all">All topics (${CARDS.length})</option>${TOPICS.map(t => `<option value="${t.id}"${C.topic === t.id ? ' selected' : ''}>${t.id} · ${esc(t.name)} (${CARDS.filter(x => x.t === t.id).length})</option>`).join('')}</select>
      <label class="cd-hide"><input type="checkbox" id="cdHide"${C.hide ? ' checked' : ''}> Hide cards I know</label><span class="note">${known.size}/${CARDS.length} known</span><button type="button" class="btn ghost" id="cdShuffle">Shuffle</button></div>
      ${c ? `<button type="button" class="cd-card${C.flip ? ' flip' : ''}" id="cdCard"><span class="eyebrow">${esc(TBY[c.t].name)} · ${C.i + 1}/${list.length}${known.has(c.id) ? ' · known' : ''}</span>
        <span class="cd-front">${esc(c.f)}</span>${C.flip ? `<span class="cd-k">Answer</span><span class="cd-back">${esc(c.b)}</span>` : '<span class="note">Click or press Space to flip</span>'}</button>
        <div class="cd-nav"><button type="button" class="btn ghost" id="cdPrev">←</button><button type="button" class="btn ghost" id="cdAgain">Again</button><button type="button" class="btn" id="cdKnow">I know it ✓</button><button type="button" class="btn ghost" id="cdNext">→</button></div>`
        : `<div class="dk-empty"><p>All cards in this topic are marked known.</p><button type="button" class="btn ghost" id="cdReset">Unmark this topic</button></div>`}
      <p class="note" style="text-align:center">Space flip · ← → move · K know</p>`;
    $('#cdTopic').onchange = e => { C.topic = e.target.value; store.set('cardTopic', C.topic); C.i = 0; C.flip = false; C.order = null; renderCards(); };
    $('#cdHide').onchange = e => { C.hide = e.target.checked; store.set('cardHide', C.hide); C.i = 0; renderCards(); };
    $('#cdShuffle').onclick = () => { C.order = shuffle(CARDS.map(x => x.id)); C.i = 0; C.flip = false; renderCards(); };
    if (c) {
      $('#cdCard').onclick = () => { C.flip = !C.flip; renderCards(); };
      $('#cdPrev').onclick = () => cardMove(-1); $('#cdNext').onclick = () => cardMove(1);
      $('#cdAgain').onclick = () => { const k = new Set(store.get('known', [])); k.delete(c.id); store.set('known', [...k]); cardMove(1); };
      $('#cdKnow').onclick = cardKnow;
    } else $('#cdReset').onclick = () => { const k = new Set(store.get('known', [])); CARDS.filter(x => C.topic === 'all' || x.t === C.topic).forEach(x => k.delete(x.id)); store.set('known', [...k]); renderCards(); };
  }
  function cardMove(d) { const n = cardList().length; if (!n) return; C.i = (C.i + d + n) % n; C.flip = false; renderCards(); }
  function cardKnow() { const l = cardList(), c = l[C.i]; if (!c) return; const k = new Set(store.get('known', [])); k.add(c.id); store.set('known', [...k]); C.flip = false; if (!C.hide) C.i = (C.i + 1) % l.length; renderCards(); }

  /* ---------- progress ---------- */
  function renderProgress() {
    const ids = Object.keys(stats), wrong = ids.filter(id => stats[id].last === false && (BANKBY[id] || GENBY[id]));
    const known = store.get('known', []).length, mock = store.get('lastMock', null);
    const rows = TOPICS.map(t => { const its = ids.filter(id => (BANKBY[id] || GENBY[id] || {}).t === t.id); const r = its.filter(id => stats[id].last).length; return { t, n: its.length, r }; });
    const weak = rows.filter(x => x.n >= 3).sort((a, b) => a.r / a.n - b.r / b.n).slice(0, 3);
    $('#progRoot').innerHTML = `<div class="dk-stats wide"><div><b>${ids.length}</b><span>questions seen</span></div><div><b>${wrong.length}</b><span>currently wrong</span></div><div><b>${known}/${CARDS.length}</b><span>flashcards known</span></div><div><b>${mock ? mock.pct + '%' : '—'}</b><span>last mock</span></div></div>
      <h2>Last-try accuracy by topic</h2>
      <div class="pr-bars wide">${rows.map(x => `<div class="pr-bar"><span>${x.t.id} ${esc(x.t.name)}</span><div class="pr-track"><i style="width:${x.n ? Math.round(100 * x.r / x.n) : 0}%"></i></div><b>${x.r}/${x.n}</b><button type="button" class="pr-link" data-pt="${x.t.id}">practise</button></div>`).join('')}</div>
      <p class="note">${weak.length ? 'Weakest: ' + weak.map(x => `${x.t.id} ${esc(x.t.name)} (${x.r}/${x.n})`).join(', ') + '.' : 'Answer at least 3 questions per topic to see weak spots.'}</p>
      <div class="stepbar">${wrong.length ? `<button type="button" class="btn" id="pgWrong">Practise my ${wrong.length} mistakes →</button>` : ''}<button type="button" class="btn ghost" id="pgReset">Reset all progress</button></div>`;
    const w = $('#pgWrong'); if (w) w.onclick = () => startSession(shuffle(wrong), 'study');
    $$('[data-pt]').forEach(b => b.onclick = () => startSession(draw(15, [b.dataset.pt], 'mixed', 'all'), 'study'));
    const rs = $('#pgReset'); rs.onclick = () => { if (!rs.dataset.sure) { rs.dataset.sure = 1; rs.textContent = 'Click again to erase answers, flashcards and mock score'; return; } Object.keys(stats).forEach(k => delete stats[k]); saveStats(); store.set('known', []); store.set('lastMock', null); renderProgress(); };
  }

  /* ---------- keyboard ---------- */
  document.addEventListener('keydown', e => {
    const v = location.hash.slice(1);
    if (e.target.matches('input, textarea, select')) return;
    if (v === 'practice' && S && !S.done) {
      const it = S.items[S.idx]; const k = e.key.toLowerCase();
      if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); return next(); }
      if (e.key === 'ArrowLeft') { if (S.idx > 0) { S.idx--; saveS(); renderRun(); } return; }
      if (k === 'h' && S.mode === 'study' && it) { S.hint[S.idx] = true; saveS(); return renderRun(); }
      if (!it || it.type === 'num') return;
      let idx = it.type === 'tf' ? (k === 't' || k === '1' ? 0 : k === 'f' || k === '2' ? 1 : -1) : ('1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k));
      if (idx >= 0 && idx < it.o.length) choose(idx);
    } else if (v === 'cards') {
      if (e.key === ' ') { e.preventDefault(); C.flip = !C.flip; renderCards(); }
      else if (e.key === 'ArrowRight') cardMove(1); else if (e.key === 'ArrowLeft') cardMove(-1); else if (e.key.toLowerCase() === 'k') cardKnow();
    } else if (v === 'drills') {
      if (e.key === 'Enter') { e.preventDefault(); if (D.done) newDrill(); }
      const it = D.it; if (!it || D.done || it.type === 'num') return; const k = e.key.toLowerCase();
      const idx = it.type === 'tf' ? (k === 't' ? 0 : k === 'f' ? 1 : -1) : ('1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k));
      if (idx >= 0 && idx < it.o.length) drillAnswer(idx);
    }
  });

  window.deskShow = function (v) {
    if (v === 'desk') renderDesk();
    else if (v === 'practice') renderRun();
    else if (v === 'drills') renderDrills();
    else if (v === 'cards') renderCards();
    else if (v === 'progress') renderProgress();
  };
  window.deskMode = m => { cfg.mode = m; store.set('dcfg', cfg); };
  window.__desk = { TOPICS, GLOSS, CARDS, draw, topicOf, BANK, GEN };
})();
