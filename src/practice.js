/* ===== Practice: question bank, randomized generators and the practice runner ===== */
(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem('algo2:' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('algo2:' + k, JSON.stringify(v)); } catch (e) { } }
  };
  const TF = ['True', 'False'];
  const WEEKS = [
    { id: 'F', label: 'Foundations', sub: 'Big-O, recurrences, sorting, greedy basics', view: 'foundations' },
    { id: '8', label: 'Week 8 · Divide & conquer 2', sub: 'Inversions, closest pair, Karatsuba, Strassen, selection', view: 'dnc' },
    { id: '9', label: 'Week 9 · DP 1', sub: 'SRTBOT, stairs, paths, robber, LCS, edit distance, LIS', view: 'dp1' },
    { id: '10', label: 'Week 10 · DP 2', sub: 'Knapsack family, WIS, interval DP, stock, bitmask/TSP', view: 'dp2' },
    { id: '11', label: 'Week 11 · Graphs 1', sub: 'DFS/BFS, B&B, Dijkstra, Bellman–Ford, Floyd, Johnson, DAGs', view: 'graphs1' },
    { id: '12', label: 'Week 12 · Graphs 2', sub: 'MST, union–find, A*, max flow, matching, Hungarian', view: 'graphs2' },
  ];
  const WK = Object.fromEntries(WEEKS.map(w => [w.id, w]));

  /* ---------- static bank ----------
     wk, k ('concept' | 'calc'), q, o, a, w (why), h (hint), s ([view, anchor]) */
  const BANK = [
    { wk: 'F', k: 'concept', q: 'Solve T(n) = 2T(n/2) + O(n).', o: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], a: 1, w: 'a = 2, b = 2, n^(log₂2) = n = f(n): balanced case → n log n. Merge sort, inversions, closest pair.' },
    { wk: 'F', k: 'concept', q: 'Solve T(n) = 3T(n/2) + O(n) (Karatsuba).', o: ['O(n log n)', 'O(n^1.585)', 'O(n²)', 'O(n^1.5)'], a: 1, w: 'n^(log₂3) ≈ n^1.585 dominates f(n) = n.' },
    { wk: 'F', k: 'concept', q: 'Solve T(n) = 7T(n/2) + O(n²) (Strassen).', o: ['O(n²)', 'O(n² log n)', 'O(n^2.81)', 'O(n³)'], a: 2, w: 'n^(log₂7) ≈ n^2.81 beats n².' },
    { wk: 'F', k: 'concept', q: 'Solve T(n) = T(n/2) + O(n) (QuickSelect, expected).', o: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'], a: 1, w: 'n + n/2 + n/4 + … = 2n → O(n). Root dominates.' },
    { wk: 'F', k: 'concept', q: 'Quicksort runs in O(n log n) time in the worst case.', o: TF, a: 1, w: 'Worst case O(n²), e.g. always picking the min or max as pivot.' },
    { wk: 'F', k: 'concept', q: 'If f(n) = O(n²), then f(n) = O(n³).', o: TF, a: 0, w: 'Big-O is an upper bound; anything ≤ n² is also ≤ n³.' },
    { wk: 'F', k: 'concept', q: 'Which grows fastest?', o: ['2ⁿ', 'n¹⁰', 'n!', 'n² log n'], a: 2, w: 'n! > 2ⁿ > any polynomial.' },
    { wk: 'F', k: 'concept', q: 'Given an array of n items sorted by merge sort, each item is compared with O(log n) other items.', o: TF, a: 1, w: 'Revision slide. In the final merge, one item can be compared with O(n) items from the other half.' },
    { wk: 'F', k: 'concept', q: 'Cost of extract-min on a binary heap with n items?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], a: 1, w: 'Swap last to root, sift down the height: O(log n).' },
    { wk: 'F', k: 'concept', q: '3-way partition (Dutch flag). In the branch arr[cur] > pivot, after swap(arr[cur], arr[high]), what are the missing lines? Line 1 = that branch, Line 2 = the arr[cur] == pivot branch.', o: ['Line1: high--; cur++;  Line2: cur++;', 'Line1: high--; cur++;  Line2: cur--;', 'Line1: high--;  Line2: cur++;', 'Line1: high--;  Line2: cur--;'], a: 2, w: 'Revision MCQ. The value swapped in from high is unexamined, so cur stays. Equal elements just advance cur.' },
    { wk: 'F', k: 'concept', q: 'Can the master method solve T(n) = 2T(n/2) + n lg n?', o: ['Yes, case 2: Θ(n lg n)', 'Yes, case 3: Θ(n lg n)', 'No: n lg n is larger than n but not polynomially larger', 'Yes, case 1: Θ(n)'], a: 2, w: 'L03 example 4. It falls in the gap between cases 2 and 3.' },
    { wk: 'F', k: 'concept', q: 'T(n) = 4T(n/2) + n³ (Tutorial 3). Tight bound?', o: ['Θ(n²)', 'Θ(n² lg n)', 'Θ(n³)', 'Θ(n³ lg n)'], a: 2, w: 'n^(log₂4) = n². f = n³ is polynomially larger and 4(n/2)³ = ½n³ satisfies regularity → case 3.' },
    { wk: 'F', k: 'calc', q: 'Algorithm A uses 8n lg n operations, B uses 2n². From which n₀ is A at least as good? (Tutorial 2)', o: ['4', '8', '16', '64'], a: 2, w: '8n lg n = 2n² ⇔ n = 4 lg n, true at n = 16.' },
    { wk: 'F', k: 'concept', q: 'Time complexity of: for (i=1;i<n;i*=2) for (j=n;j>0;j/=2) for (k=j;k<n;k+=2) … (Tutorial 3)', o: ['O(n log n)', 'O(n (log n)²)', 'O(n²)', 'O((log n)³)'], a: 1, w: 'Outer two loops log n each, inner loop O(n).' },
    { wk: 'F', k: 'concept', q: 'Quicksort using the first element as pivot on an already sorted array runs in', o: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], a: 2, w: 'Each partition removes only the pivot. Fix with a random, middle or median-of-three pivot.' },
    { wk: 'F', k: 'calc', q: 'Coins {1, 7, 10}, make 15. Largest-coin-first greedy uses how many coins, and is it optimal?', o: ['3, optimal', '6, not optimal (7+7+1 = 3 coins)', '2, optimal', '5, not optimal'], a: 1, w: 'L05 greedy failure example. DP coin change gives the optimum.' },
    { wk: 'F', k: 'concept', q: 'Greedy by value/weight ratio is optimal for', o: ['0/1 knapsack', 'fractional knapsack', 'both', 'neither'], a: 1, w: 'L05. For 0/1 the lecture example greedy gets 13 but the optimum is 14.' },
    { wk: 'F', k: 'calc', q: 'Rod cutting with prices 1, 5, 8, 9, 10 for lengths 1–5: max revenue for length 5? (Tutorial 5)', o: ['10', '11', '13', '15'], a: 2, w: 'Cut 2 + 3 = 5 + 8. r(n) = max p[i] + r(n − i).' },
    { wk: 'F', k: 'concept', q: 'Maximum number of non-overlapping meetings: which greedy rule is optimal?', o: ['Earliest start first', 'Shortest meeting first', 'Earliest end time first', 'Fewest conflicts first'], a: 2, w: 'Tutorial 5 Q3. Sort by end time, take each meeting that starts after the last chosen one ends.' },
    { wk: 'F', k: 'concept', q: 'Fast exponentiation computes t = power(x, n/2) once and returns t·t (·x if odd). Its time is', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], a: 1, w: 'T(n) = T(n/2) + 1. Calling power(x, n/2) twice would make it O(n).' },
    { wk: '8', k: 'calc', q: 'A non-inversion is a pair (i, j), i < j, with nums[i] ≤ nums[j]. How many non-inversions in [2,4,3,5,1]?', o: ['4', '5', '7', '6'], a: 1, w: 'Revision MCQ. (2,4), (2,3), (2,5), (4,5), (3,5) = 5. Or 10 pairs − 5 inversions.' },
    { wk: '8', k: 'calc', q: 'How many inversions does [5,4,3,2,1] have?', o: ['4', '5', '10', '25'], a: 2, w: 'Every pair is inverted: 4+3+2+1 = 10 = n(n−1)/2.' },
    { wk: '8', k: 'concept', q: 'Which is NOT a valid way to improve the time complexity of a divide-and-conquer solution?', o: ['Preprocessing', 'Reducing the number of subproblems', 'Debugging to resolve bugs', 'Pruning'], a: 2, w: 'Revision MCQ. Debugging fixes correctness, not complexity.' },
    { wk: '8', k: 'concept', q: 'During merge-and-count, L[i] > R[j]. How many inversions does R[j] add?', o: ['1', 'the number of items left in L (from i to the end)', 'j', 'the number of items left in R'], a: 1, w: 'L is sorted, so R[j] is smaller than L[i] and everything after it.' },
    { wk: '8', k: 'concept', q: 'In closest pair, each point in the 2δ strip (sorted by y) needs to be compared with at most how many following points?', o: ['3', '7', 'log n', 'n'], a: 1, w: 'The 2δ×δ box splits into 8 squares of side δ/2, at most one point each.' },
    { wk: '8', k: 'concept', q: 'Karatsuba multiplies two n-digit numbers using how many half-size multiplications?', o: ['2', '3', '4', '7'], a: 1, w: 'AC, BD and (A+B)(C+D). Middle term AD+BC = (A+B)(C+D) − AC − BD.' },
    { wk: '8', k: 'concept', q: 'Strassen multiplies two n×n matrices using how many n/2 block products?', o: ['4', '6', '7', '8'], a: 2, w: '7 instead of 8 → O(n^log₂7) ≈ O(n^2.81).' },
    { wk: '8', k: 'concept', q: 'QuickSelect with random partitioning has the same average time complexity as QuickSort.', o: TF, a: 1, w: 'QuickSelect recurses into one side: O(n) average. QuickSort: O(n log n). (The revision slide has these two numbers swapped; the answer False is right.)' },
    { wk: '8', k: 'concept', q: 'Finding the k-th smallest of n numbers with a max-heap holding the k smallest costs:', o: ['O(n)', 'O(n log k)', 'O(k log n)', 'O(n log n)'], a: 1, w: 'n insertions/replacements on a heap of size k.' },
    { wk: '8', k: 'calc', q: 'How many trominoes tile an 8×8 defective chessboard?', o: ['16', '21', '22', '64'], a: 1, w: '(n² − 1)/3 = 63/3 = 21.' },
    { wk: '8', k: 'concept', q: 'Worst-case time of QuickSelect with random pivots?', o: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], a: 2, w: 'Unlucky pivots each time. Median-of-medians fixes it to O(n).' },
    { wk: '8', k: 'concept', q: 'Maximum subarray by divide and conquer runs in O(n), the same as DP.', o: TF, a: 1, w: 'D&C is T(n) = 2T(n/2) + O(n) = O(n log n). Kadane DP is O(n).' },
    { wk: '9', k: 'concept', q: 'Which is NOT one of the two DP hallmarks from the lecture?', o: ['Optimal substructure', 'Overlapping subproblems', 'Greedy choice property', 'Both A and B are hallmarks'], a: 2, w: 'Greedy choice belongs to greedy algorithms.' },
    { wk: '9', k: 'concept', q: 'The longest simple path problem in a general graph has optimal substructure.', o: TF, a: 1, w: 'Lecture counterexample: sub-paths of a longest path need not be longest, because vertices cannot repeat.' },
    { wk: '9', k: 'concept', q: 'Climbing stairs where two 1-steps in a row are banned: why does dp[i] = dp[i−1] + dp[i−2] fail?', o: ['No overlapping subproblems', 'The next choice depends on the previous move, breaking the Markov property', 'It needs a 2D grid', 'It has no base case'], a: 1, w: 'Add the last jump to the state: dp[i][1], dp[i][2].' },
    { wk: '9', k: 'calc', q: 'Edit distance between "horse" and "ros"?', o: ['2', '3', '4', '5'], a: 1, w: 'Replace h→r, delete r, delete e.' },
    { wk: '9', k: 'concept', q: 'LCS: if s[i] ≠ t[j], dp[i][j] = ?', o: ['dp[i−1][j−1]', 'dp[i−1][j−1] + 1', 'max(dp[i−1][j], dp[i][j−1])', '0'], a: 2, w: 'Drop one of the two last characters. (0 is the longest common substring rule.)' },
    { wk: '9', k: 'concept', q: 'Longest common substring: if s[i] ≠ t[j], dp[i][j] = ?', o: ['max(dp[i−1][j], dp[i][j−1])', '0', 'dp[i−1][j−1]', '1'], a: 1, w: 'Substring = contiguous. A mismatch breaks the run. Answer = max over the table.' },
    { wk: '9', k: 'concept', q: 'Time complexity of the standard LIS DP?', o: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'], a: 2, w: 'n subproblems × O(n) scan of earlier j. (A binary-search variant gives n log n, not covered.)' },
    { wk: '9', k: 'concept', q: 'Max subarray DP: dp[i] is defined as', o: ['the best sum in nums[0..i]', 'the best sum of a subarray ending exactly at i', 'the sum of nums[0..i]', 'the best sum starting at i'], a: 1, w: 'Must include nums[i]. The final answer is max(dp), not dp[n−1].' },
    { wk: '10', k: 'concept', q: 'Which greedy rule solves 0/1 knapsack optimally?', o: ['Max value first', 'Min weight first', 'Max value/weight ratio first', 'None of the above'], a: 3, w: 'Lecture MCQ. Ratio greedy only works for fractional knapsack.' },
    { wk: '10', k: 'concept', q: '1D 0/1 knapsack loops j from W down to w[i]. Looping upward would instead solve:', o: ['Fractional knapsack', 'Unbounded knapsack (items reusable)', 'Target sum', 'Nothing; it is equivalent'], a: 1, w: 'Upward, dp[j − w] may already include item i, so it can be taken again.' },
    { wk: '10', k: 'calc', q: 'Coin change, coins [1,2,5], amount 11: fewest coins?', o: ['2', '3', '4', '11'], a: 1, w: '5 + 5 + 1.' },
    { wk: '10', k: 'calc', q: 'Target sum [1,1,1,1,1], target 3. After the reformulation p = (sum + target)/2, p =', o: ['3', '4', '5', '8'], a: 1, w: '(5 + 3)/2 = 4. Count subsets summing to 4: C(5,4) = 5 ways.' },
    { wk: '10', k: 'concept', q: 'Coin change recurrence uses dp[i][j − c] + 1 (same row i), not dp[i − 1][j − c] + 1, because', o: ['it is faster', 'each coin can be used unlimited times', 'coins are sorted', 'it avoids negative indices'], a: 1, w: 'Staying in row i allows coin i again.' },
    { wk: '10', k: 'concept', q: 'Weighted interval scheduling: total time with sorting and binary search for p[j]?', o: ['O(n)', 'O(n log n)', 'O(n²)', 'O(2ⁿ)'], a: 1, w: 'Sort O(n log n), then n binary searches.' },
    { wk: '10', k: 'concept', q: 'Longest palindromic subsequence dp[i][j]: correct fill order?', o: ['i increasing, j increasing', 'i decreasing, j increasing', 'i increasing, j decreasing', 'any order'], a: 1, w: 'dp[i][j] reads row i+1, so rows from the bottom; within a row, j−1 before j.' },
    { wk: '10', k: 'concept', q: 'Time complexity of minimum score polygon triangulation DP?', o: ['O(n)', 'O(n²)', 'O(n³)', 'O(2ⁿ)'], a: 2, w: 'O(n²) intervals × O(n) choices of apex k.' },
    { wk: '10', k: 'calc', q: 'Best time to buy and sell stock II, prices [7,1,5,3,6,4]: max profit?', o: ['5', '6', '7', '8'], a: 2, w: 'Buy 1 sell 5 (+4), buy 3 sell 6 (+3).' },
    { wk: '10', k: 'concept', q: 'TSP with bitmask DP runs in', o: ['O(n!)', 'O(2ⁿ)', 'O(n²·2ⁿ)', 'O(n³)'], a: 2, w: 'n·2ⁿ states (city, set), O(n) transition each.' },
    { wk: '10', k: 'concept', q: 'Which expression removes element j from bitmask S?', o: ['S | (1<<j)', 'S & ~(1<<j)', 'S ^ (1<<n)', 'S >> j'], a: 1, w: 'AND with a mask that has 0 only at bit j.' },
    { wk: '9', k: 'concept', q: 'DP time complexity = (number of subproblems) × (time per transition).', o: TF, a: 0, w: 'The "T" step of SRTBOT.' },
    { wk: '11', k: 'concept', q: 'DFS on a graph with n nodes and m edges (adjacency list) takes:', o: ['O(m)', 'O(n)', 'O(m + n)', 'O(m log n)'], a: 2, w: 'Revision MCQ. Each vertex and edge handled once.' },
    { wk: '11', k: 'concept', q: 'Which algorithm is O(n²) on a fully connected graph with n nodes?', o: ['Bellman–Ford', "Prim's with a binary heap", 'Dijkstra with a binary heap', 'BFS'], a: 3, w: 'Revision MCQ. m = Θ(n²): BFS O(n+m) = O(n²). Bellman–Ford O(nm) = O(n³). Heap Prim/Dijkstra O(m log n) = O(n² log n).' },
    { wk: '11', k: 'concept', q: 'BFS finds shortest paths in a weighted graph with positive weights.', o: TF, a: 1, w: 'BFS minimizes the number of edges, not total weight. Use Dijkstra.' },
    { wk: '11', k: 'concept', q: 'Dijkstra works correctly with negative edge weights as long as there is no negative cycle.', o: TF, a: 1, w: 'A finalized vertex could later be improved via a negative edge. Use Bellman–Ford.' },
    { wk: '11', k: 'concept', q: 'Adding a large constant to every edge weight makes Dijkstra correct on graphs with negative edges.', o: TF, a: 1, w: 'Paths with more edges get penalized more, so shortest paths can change. Johnson uses h(u) − h(v) instead.' },
    { wk: '11', k: 'concept', q: 'Bellman–Ford on n vertices needs how many relaxation passes (without the cycle check)?', o: ['n', 'n − 1', 'm', 'log n'], a: 1, w: 'A shortest simple path has at most n − 1 edges.' },
    { wk: '11', k: 'concept', q: 'How does Bellman–Ford detect a negative cycle?', o: ['A distance becomes negative', 'One extra pass after n − 1 still relaxes some edge', 'The queue becomes empty', 'It cannot'], a: 1, w: 'Without negative cycles, everything is settled after n − 1 passes.' },
    { wk: '11', k: 'concept', q: 'In Floyd–Warshall, which loop must be outermost?', o: ['i', 'j', 'k (the intermediate vertex)', 'any'], a: 2, w: 'Round k allows vertex k as an intermediate; all pairs must be updated before allowing k+1.' },
    { wk: '11', k: 'concept', q: 'Johnson\'s algorithm reweights each edge as', o: ['w + c', 'w · c', 'w + h(u) − h(v)', '|w|'], a: 2, w: 'h from Bellman–Ford from an added vertex. Every a→b path shifts by h(a) − h(b).' },
    { wk: '11', k: 'calc', q: 'Edges 0→1, 0→2, 1→3, 2→3. Which is a valid topological order?', o: ['[0,1,3,2]', '[0,2,1,3]', '[1,0,2,3]', '[0,2,3,1]'], a: 1, w: 'Slide quick check. 3 must come after both 1 and 2; 0 first.' },
    { wk: '11', k: 'concept', q: "Kahn's algorithm processes only 6 of 8 vertices. This means:", o: ['The graph is disconnected', 'The graph has a directed cycle', 'Two vertices are isolated', 'The order is not unique'], a: 1, w: 'Vertices on a cycle never reach in-degree 0.' },
    { wk: '11', k: 'concept', q: 'Shortest paths in a DAG via topological order work even with negative edge weights.', o: TF, a: 0, w: 'No cycles, so one pass in topological order finalizes every vertex. O(n + m).' },
    { wk: '11', k: 'concept', q: 'For longest path in a DAG with unit edges, processing u with edge u→v does:', o: ['dp[u] = max(dp[u], dp[v] + 1)', 'dp[v] = max(dp[v], dp[u] + 1)', 'dp[v] = dp[u]', 'dp[v] = min(dp[v], dp[u] + 1)'], a: 1, w: 'Extend the best path ending at u by one edge.' },
    { wk: '11', k: 'concept', q: 'A* and Dijkstra\'s algorithm could produce the same shortest path in a graph.', o: TF, a: 0, w: 'Revision T/F. With an admissible, consistent heuristic A* is optimal too (h = 0 is exactly Dijkstra).' },
    { wk: '11', k: 'calc', q: 'Branch and bound, maximizing, best feasible = 11. Node P: value 6, upper bound 10. Node Q: value 2, upper bound 14. Which can be pruned?', o: ['P only', 'Q only', 'Both', 'Neither'], a: 0, w: 'Slide quick check. Prune when UB ≤ best. Q\'s current value is irrelevant.' },
    { wk: '11', k: 'concept', q: 'In branch and bound for a maximization problem, a node is safely pruned when', o: ['its current value < best', 'its upper bound ≤ best', 'its lower bound ≥ best', 'it is deep in the tree'], a: 1, w: 'Only an optimistic bound justifies pruning.' },
    { wk: '11', k: 'concept', q: 'SPFA (queue Bellman–Ford) has a better worst-case time than Bellman–Ford.', o: TF, a: 1, w: 'Both are O(nm) worst case. SPFA is often faster in practice.' },
    { wk: '11', k: 'concept', q: 'Iterative deepening DFS combines', o: ["DFS's low memory with BFS's shallowest-first guarantee", "BFS's memory with DFS's speed", 'Dijkstra with DFS', 'two BFS searches'], a: 0, w: 'Depth-limited DFS with limits 0, 1, 2, …' },
    { wk: '12', k: 'concept', q: 'An undirected connected graph with n nodes and n edges must contain a cycle.', o: TF, a: 0, w: 'Revision T/F. A tree has n − 1 edges; one more edge always creates a cycle.' },
    { wk: '12', k: 'concept', q: 'For a connected weighted graph with n vertices and exactly n edges, an MST can be found in O(n) time.', o: TF, a: 0, w: 'Revision T/F. Find the single cycle by DFS and drop its heaviest edge.' },
    { wk: '12', k: 'concept', q: "Prim's algorithm with a binary heap runs in", o: ['O(n²)', 'O(m log n)', 'O(nm)', 'O(m + n)'], a: 1, w: 'Array/matrix version is O(n²), better for dense graphs.' },
    { wk: '12', k: 'concept', q: "Kruskal's algorithm decides whether an edge creates a cycle using", o: ['DFS from scratch each time', 'a priority queue', 'disjoint sets (union–find)', 'BFS levels'], a: 2, w: 'Same set ⇒ reject. Different ⇒ accept and union.' },
    { wk: '12', k: 'concept', q: "Kruskal's overall time is dominated by", o: ['union–find', 'sorting the edges: O(m log m)', 'BFS', 'the final output'], a: 1, w: 'Union–find ops are near-constant.' },
    { wk: '12', k: 'concept', q: 'Greedy MST algorithms still give a correct MST when some edge weights are equal.', o: TF, a: 0, w: 'The MST may just not be unique.' },
    { wk: '12', k: 'concept', q: 'Why does Ford–Fulkerson add backward edges in the residual graph?', o: ['To detect cycles', 'To allow later paths to cancel (reroute) earlier flow', 'To double the capacity', 'To make the graph undirected'], a: 1, w: 'Without them, a bad first path can get stuck in a blocking flow.' },
    { wk: '12', k: 'concept', q: 'Edmonds–Karp picks augmenting paths by ___ and runs in ___.', o: ['DFS; O(mF)', 'BFS (shortest path); O(nm²)', 'Dijkstra; O(m log n)', 'level graph; O(n²m)'], a: 1, w: 'Ford–Fulkerson is O(mF); Dinic (level graph + blocking flow) is O(n²m).' },
    { wk: '12', k: 'concept', q: 'Ford–Fulkerson\'s running time can depend on the value of the maximum flow.', o: TF, a: 0, w: 'O(mF). Each augmentation may add only 1 (the 200-iteration example).' },
    { wk: '12', k: 'concept', q: 'A triangle (3-cycle) is a bipartite graph.', o: TF, a: 1, w: 'An odd cycle cannot be 2-coloured.' },
    { wk: '12', k: 'concept', q: 'An augmenting path in bipartite matching always has odd length.', o: TF, a: 0, w: 'It starts and ends at unmatched vertices on opposite sides, with one more unmatched edge than matched.' },
    { wk: '12', k: 'concept', q: 'Maximum bipartite matching can be solved as max flow with all capacities 1.', o: TF, a: 0, w: 's → U, U → V (preferences), V → t, all capacity 1.' },
    { wk: '12', k: 'concept', q: 'Hungarian algorithm: the covering step stops when', o: ['all entries are zero', 'the minimum number of lines covering all zeros equals n', 'one line covers all zeros', 'every row has two zeros'], a: 1, w: 'Then an assignment of n independent zeros exists.' },
    { wk: '12', k: 'concept', q: 'Hungarian algorithm, when fewer than n lines: with k = smallest uncovered value,', o: ['subtract k from every cell', 'subtract k from uncovered cells, add k to doubly covered cells', 'add k to uncovered cells', 'subtract k from covered cells'], a: 1, w: 'Once-covered cells are unchanged.' },
    { wk: '12', k: 'concept', q: 'Hungarian algorithm time complexity?', o: ['O(n²)', 'O(n³)', 'O(2ⁿ)', 'O(n log n)'], a: 1, w: 'Requires a square cost matrix (|U| = |V| = n). For maximum weight, negate the weights.' },
    // ----- Foundations (extra)
    { wk: 'F', k: 'concept', q: 'f(n) = Θ(g(n)) means', o: ['f grows strictly slower than g', 'f is both O(g) and Ω(g)', 'f is O(g) only', 'f equals g exactly'], a: 1, w: 'Θ is the tight bound: upper and lower at the same time.', s: ['foundations', 'f-bigo'] },
    { wk: 'F', k: 'concept', q: 'O(n³) · O(n²) =', o: ['O(n³)', 'O(n⁵)', 'O(n⁶)', 'O(n³ + n²)'], a: 1, w: 'Product rule: multiply the bounds.', s: ['foundations', 'f-bigo'] },
    { wk: 'F', k: 'concept', q: 'O(n³) + O(n²) =', o: ['O(n⁵)', 'O(n²)', 'O(n³)', 'O(n⁶)'], a: 2, w: 'Sum rule: the larger term wins.', s: ['foundations', 'f-bigo'] },
    { wk: 'F', k: 'concept', q: 'Which recurrence describes merge sort?', o: ['T(n) = T(n/2) + 1', 'T(n) = 2T(n/2) + n', 'T(n) = 2T(n−1) + 1', 'T(n) = T(n−1) + n'], a: 1, w: 'Two halves, linear merge.', s: ['foundations', 'f-master'] },
    { wk: 'F', k: 'concept', q: 'Which recurrence gives Θ(n²)?', o: ['T(n) = 2T(n/2) + n', 'T(n) = T(n−1) + n', 'T(n) = T(n/2) + 1', 'T(n) = T(n−1) + 1'], a: 1, w: 'n + (n−1) + … + 1 = n(n+1)/2. Quicksort worst case looks like this.', s: ['foundations', 'f-solve'] },
    { wk: 'F', k: 'concept', q: 'Insertion sort on an already sorted array runs in', o: ['O(1)', 'O(n)', 'O(n log n)', 'O(n²)'], a: 1, w: 'Each new item is compared once and stays put.', s: ['foundations', 'f-sort'] },
    { wk: 'F', k: 'concept', q: 'Selection sort performs Θ(n²) comparisons even on a sorted array.', o: TF, a: 0, w: 'It always scans the whole unsorted part to find the minimum.', s: ['foundations', 'f-sort'] },
    { wk: 'F', k: 'concept', q: 'Merge sort is stable when ties are taken from the left half first.', o: TF, a: 0, w: 'L[i] <= R[j] keeps equal keys in their original order.', s: ['foundations', 'f-sort'] },
    { wk: 'F', k: 'concept', q: 'Binary search on a sorted array of n items takes', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], a: 1, w: 'T(n) = T(n/2) + O(1).', s: ['foundations', 'f-rec'] },
    { wk: 'F', k: 'concept', q: 'For the master method, case 3 also needs which extra condition?', o: ['a = b', 'regularity: a·f(n/b) ≤ c·f(n) for some c < 1', 'f(n) is a constant', 'b ≥ a'], a: 1, w: 'L03: polynomially larger AND regularity.', s: ['foundations', 'f-master'] },
    { wk: 'F', k: 'concept', q: 'A greedy algorithm always produces an optimal solution.', o: TF, a: 1, w: 'Coins {1, 7, 10} for 15: greedy 6 coins, optimum 3.', s: ['foundations', 'f-greedy'] },
    { wk: 'F', k: 'concept', q: 'Backtracking is based on', o: ['breadth-first search', 'depth-first search with undoing choices', 'sorting', 'a priority queue'], a: 1, w: 'Try a choice, recurse, undo if it fails.', s: ['foundations', 'f-back'] },
    { wk: 'F', k: 'concept', q: 'Linear search worst case?', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 2, w: 'Item last or absent: n comparisons.', s: ['foundations', 'f-brute'] },
    { wk: 'F', k: 'concept', q: 'Brute-force closest pair among n points takes', o: ['O(n)', 'O(n log n)', 'O(n²)', 'O(n³)'], a: 2, w: 'n(n−1)/2 pairs, O(1) each. Week 8 improves it to O(n log n).', s: ['foundations', 'f-brute'] },
    { wk: 'F', k: 'concept', q: 'Dijkstra, Prim and Kruskal are all greedy algorithms.', o: TF, a: 0, w: 'L05 lists all three as greedy algorithms that are optimal.', s: ['foundations', 'f-greedy'] },
    // ----- Week 8
    { wk: '8', k: 'concept', q: 'Counting inversions in O(n log n) piggybacks on which algorithm?', o: ['Quicksort', 'Merge sort', 'Binary search', 'Heap sort'], a: 1, w: 'Count crossing inversions during the merge step.', s: ['dnc', 'd-inv'] },
    { wk: '8', k: 'concept', q: 'A sorted (ascending) array has 0 inversions.', o: TF, a: 0, w: 'No pair i < j with nums[i] > nums[j].', s: ['dnc', 'd-inv'] },
    { wk: '8', k: 'concept', q: 'Maximum number of inversions in an array of n distinct items?', o: ['n', 'n − 1', 'n(n−1)/2', 'n²'], a: 2, w: 'Reverse-sorted: every pair is inverted.', s: ['dnc', 'd-inv'] },
    { wk: '8', k: 'concept', q: 'Divide & conquer answer for "pairs" problems is usually', o: ['left only', 'left + right + crossing', 'max(left, right)', 'crossing only'], a: 1, w: 'Both in left, both in right, or one on each side.', s: ['dnc', 'd-recipe'] },
    { wk: '8', k: 'concept', q: 'In closest pair, after recursion δ = min(δL, δR). How wide is the strip examined around the dividing line?', o: ['δ/2', 'δ', '2δ', '7δ'], a: 2, w: 'Points within δ on either side.', s: ['dnc', 'd-cp'] },
    { wk: '8', k: 'concept', q: 'Closest pair in 1D (points on a line) can be found by sorting and checking adjacent points.', o: TF, a: 0, w: 'The closest pair must be neighbours in sorted order: O(n log n).', s: ['dnc', 'd-cp'] },
    { wk: '8', k: 'concept', q: 'If the strip is re-sorted by y at every recursion level, closest pair costs', o: ['O(n log n)', 'O(n log² n)', 'O(n²)', 'O(n)'], a: 1, w: 'T(n) = 2T(n/2) + O(n log n). Presorting by y avoids this.', s: ['dnc', 'd-cp'] },
    { wk: '8', k: 'concept', q: 'Why can each square of side δ/2 in the closest-pair box hold at most one point?', o: ['Points are distinct', 'Its diagonal δ/√2 is less than δ, but points on one side are at least δ apart', 'The box is empty', 'Because of sorting'], a: 1, w: 'Two points in one square would be closer than δ, contradicting δ.', s: ['dnc', 'd-cp'] },
    { wk: '8', k: 'concept', q: 'Karatsuba: AD + BC equals', o: ['(A+B)(C+D) − AC − BD', '(A+B)(C+D)', 'AC + BD', '(A−B)(C−D)'], a: 0, w: 'Expand (A+B)(C+D) = AC + AD + BC + BD.', s: ['dnc', 'd-kara'] },
    { wk: '8', k: 'concept', q: 'Karatsuba and Strassen speed up D&C by reducing', o: ['f(n), the combine cost', 'a, the number of subproblems', 'b, the split factor', 'the recursion depth to 1'], a: 1, w: 'L08 "another improvement": derive some subproblem results from others by addition/subtraction.', s: ['dnc', 'd-kara'] },
    { wk: '8', k: 'concept', q: 'Naive D&C integer multiplication T(n) = 4T(n/2) + O(n) gives', o: ['O(n log n)', 'O(n^1.585)', 'O(n²)', 'O(n³)'], a: 2, w: 'n^(log₂4) = n², no better than grade school.', s: ['dnc', 'd-kara'] },
    { wk: '8', k: 'concept', q: 'QuickHull worst case happens when', o: ['points are sorted', 'all points lie on a circle (all on the hull)', 'there are duplicate x values', 'n is a power of 2'], a: 1, w: 'Nothing is ever discarded; each call finds one hull point: O(n²).', s: ['dnc', 'd-qh'] },
    { wk: '8', k: 'concept', q: 'In QuickHull, the point farthest from line PQ is always on the convex hull.', o: TF, a: 0, w: 'L08 observation 1: the farthest point in any direction is on the hull.', s: ['dnc', 'd-qh'] },
    { wk: '8', k: 'concept', q: 'Which convex hull algorithm runs in O(nh), h = hull size?', o: ['QuickHull', 'Graham scan', 'Gift wrapping', 'Brute force'], a: 2, w: 'Graham/Andrew: O(n log n) worst case.', s: ['dnc', 'd-qh'] },
    { wk: '8', k: 'concept', q: 'The main benefit of 3-way partitioning over 2-way is', o: ['fewer comparisons on distinct keys', 'handling many keys equal to the pivot in one go', 'stability', 'no recursion'], a: 1, w: 'All == p elements are placed once and excluded from recursion.', s: ['foundations', 'f-part'] },
    { wk: '8', k: 'concept', q: 'QuickSelect with a 3-way partition (L, M, R) returns the pivot when', o: ['k ≤ |L|', '|L| < k ≤ |L| + |M|', 'k > |L| + |M|', 'k = 1'], a: 1, w: 'The k-th smallest lies in the block equal to the pivot.', s: ['dnc', 'd-sel'] },
    { wk: '8', k: 'concept', q: 'Median-of-medians (BFPRT) guarantees selection in worst-case', o: ['O(log n)', 'O(n)', 'O(n log n)', 'O(n²)'], a: 1, w: 'Pivot is always reasonably central.', s: ['dnc', 'd-sel'] },
    { wk: '8', k: 'concept', q: 'Defective chessboard: what does the centre tromino do?', o: ['Covers the missing square', 'Covers one square in each of the three quadrants without the missing square', 'Splits the board into 2 halves', 'Covers the corners of the board'], a: 1, w: 'Those three squares become the "missing" squares of their quadrants.', s: ['dnc', 'd-chess'] },
    { wk: '8', k: 'concept', q: 'Maximum subarray D&C: the crossing sum is found in', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 2, w: 'Extend left from mid, extend right from mid+1, keep best sums.', s: ['dnc', 'd-msa'] },
    { wk: '8', k: 'concept', q: 'Strassen is asymptotically faster than the O(n³) method, so it is always faster in practice.', o: TF, a: 1, w: 'Big-O hides constants; for small matrices the extra additions cost more.', s: ['dnc', 'd-strassen'] },
    // ----- Week 9
    { wk: '9', k: 'concept', q: 'Recursion + memo table, solving from the original problem down, is called', o: ['bottom-up', 'top-down (memoization)', 'greedy', 'branch and bound'], a: 1, w: '"Recurse but re-use". Bottom-up is "careful brute force".', s: ['dp1', 'p-why'] },
    { wk: '9', k: 'concept', q: 'Naive recursive Fibonacci runs in', o: ['O(n)', 'O(n log n)', 'O(n²)', 'exponential time'], a: 3, w: 'Each call spawns two; same values recomputed. About O(1.6ⁿ).', s: ['dp1', 'p-why'] },
    { wk: '9', k: 'concept', q: 'Bottom-up Fibonacci needs only O(1) extra space.', o: TF, a: 0, w: 'Keep just the last two values.', s: ['dp1', 'p-why'] },
    { wk: '9', k: 'concept', q: 'Fast matrix exponentiation computes F(n) in', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 1, w: '[[1,1],[1,0]]^(n−1) by repeated squaring.', s: ['dp1', 'p-why'] },
    { wk: '9', k: 'concept', q: 'In SRTBOT, the "T" right after "R" stands for', o: ['Time', 'Topological order', 'Table', 'Trace'], a: 1, w: 'S-R-T(opological order)-B-O-T(ime).', s: ['dp1', 'p-srtbot'] },
    { wk: '9', k: 'concept', q: 'The Markov property says', o: ['each subproblem is solved once', 'the future depends only on the current state, not on how you got there', 'subproblems are independent', 'the answer is always in dp[n]'], a: 1, w: 'If it fails, add more information to the state.', s: ['dp1', 'p-hall'] },
    { wk: '9', k: 'concept', q: 'Merge sort is a DP algorithm because its subproblems overlap.', o: TF, a: 1, w: 'Merge sort halves are disjoint: no overlap, so no caching benefit. It is D&C.', s: ['dp1', 'p-hall'] },
    { wk: '9', k: 'concept', q: 'Unique paths base cases (move right/down only):', o: ['dp[0][0] = 0', 'first row and first column are all 1', 'dp[i][j] = i + j', 'last row all 0'], a: 1, w: 'Only one way to reach any cell on the top row or left column.', s: ['dp1', 'p-paths'] },
    { wk: '9', k: 'concept', q: 'If the robot could move up, down, left and right, the unique-paths DP still works.', o: TF, a: 1, w: 'Subproblems would depend on each other in cycles; no topological order.', s: ['dp1', 'p-paths'] },
    { wk: '9', k: 'concept', q: 'House robber recurrence:', o: ['dp[i] = dp[i−1] + nums[i]', 'dp[i] = max(dp[i−1], dp[i−2] + nums[i])', 'dp[i] = max(nums[i], dp[i−1] + nums[i])', 'dp[i] = dp[i−2] + nums[i]'], a: 1, w: 'Skip house i, or rob it and skip i−1.', s: ['dp1', 'p-rob'] },
    { wk: '9', k: 'concept', q: 'Kadane: the final answer is dp[n−1].', o: TF, a: 1, w: 'dp[i] must end at i; the best subarray may end anywhere, so take max(dp).', s: ['dp1', 'p-kadane'] },
    { wk: '9', k: 'concept', q: 'LCS: if s[i] == t[j], dp[i][j] =', o: ['max(dp[i−1][j], dp[i][j−1])', 'dp[i−1][j−1] + 1', 'dp[i−1][j−1]', '0'], a: 1, w: 'Use both matching characters.', s: ['dp1', 'p-lcs'] },
    { wk: '9', k: 'concept', q: 'Edit distance: dp[i][j−1] + 1 corresponds to which operation?', o: ['delete', 'insert', 'replace', 'no-op'], a: 1, w: 'You produced t[j] by inserting it. dp[i−1][j] = delete, dp[i−1][j−1] = replace.', s: ['dp1', 'p-edit'] },
    { wk: '9', k: 'concept', q: 'Edit distance base case dp[i][0] =', o: ['0', '1', 'i', 'j'], a: 2, w: 'Delete all i characters.', s: ['dp1', 'p-edit'] },
    { wk: '9', k: 'concept', q: 'For a strictly increasing subsequence, an equal value can extend the subsequence.', o: TF, a: 1, w: 'Need nums[j] < nums[i], strictly.', s: ['dp1', 'p-lis'] },
    { wk: '9', k: 'concept', q: 'LCS(s, reverse(s)) gives the longest palindromic subsequence of s.', o: TF, a: 0, w: 'Mentioned in DP2 as an alternative approach.', s: ['dp2', 'q-lps'] },
    { wk: '9', k: 'concept', q: 'Time complexity of LCS for strings of length n and m:', o: ['O(n + m)', 'O(nm)', 'O(n²m²)', 'O(2ⁿ)'], a: 1, w: '(n+1)(m+1) cells, O(1) each.', s: ['dp1', 'p-lcs'] },
    { wk: '9', k: 'concept', q: 'For a "subarray/substring" DP, the state is usually defined as', o: ['the best answer in the prefix', 'the best answer ending exactly at i', 'the best answer starting at 0', 'the number of items'], a: 1, w: 'Contiguity forces "ends here"; then take the max.', s: ['dp1', 'p-kadane'] },
    { wk: '9', k: 'concept', q: 'DP problems are often counting or optimization problems.', o: TF, a: 0, w: 'Lecture: "often useful for counting/optimization problems".', s: ['dp1', 'p-hall'] },
    // ----- Week 10
    { wk: '10', k: 'concept', q: '0/1 knapsack DP time O(nW) is called', o: ['linear', 'pseudo-polynomial', 'exponential', 'logarithmic'], a: 1, w: 'It depends on the numeric value W, not the input length.', s: ['dp2', 'q-knap'] },
    { wk: '10', k: 'concept', q: 'In the 2D 0/1 knapsack table, j (capacity) can be iterated in any order within a row.', o: TF, a: 0, w: 'Row i reads only row i−1, which is complete.', s: ['dp2', 'q-knap'] },
    { wk: '10', k: 'concept', q: 'Coin change initializes impossible states to INT_MAX/2 rather than INT_MAX because', o: ['it is faster', 'adding 1 to INT_MAX overflows', 'INT_MAX is negative', 'the slides say so'], a: 1, w: 'dp + 1 must stay a large positive number.', s: ['dp2', 'q-coin'] },
    { wk: '10', k: 'concept', q: 'Target sum: if (sum + target) is odd, the number of ways is', o: ['0', '1', 'sum', 'undefined'], a: 0, w: 'p = (sum + target)/2 must be an integer.', s: ['dp2', 'q-target'] },
    { wk: '10', k: 'concept', q: 'Counting knapsack ("number of ways") combines choices with', o: ['max', 'min', '+', '×'], a: 2, w: 'Optimization uses max/min; counting adds.', s: ['dp2', 'q-types'] },
    { wk: '10', k: 'concept', q: 'Weighted interval scheduling: p[j] is', o: ['the job with the highest value', 'the last job (in finish order) compatible with job j', 'j − 1', 'the next job after j'], a: 1, w: 'Found by binary search on finish times.', s: ['dp2', 'q-wis'] },
    { wk: '10', k: 'concept', q: 'WIS sorts jobs by', o: ['start time', 'finish time', 'value', 'length'], a: 1, w: 'So the compatible predecessors form a prefix.', s: ['dp2', 'q-wis'] },
    { wk: '10', k: 'concept', q: 'In interval DP, subproblems are solved from', o: ['longer to shorter intervals', 'shorter to longer intervals', 'left to right only', 'random order'], a: 1, w: 'dp[i][j] needs its sub-intervals first.', s: ['dp2', 'q-interval'] },
    { wk: '10', k: 'concept', q: 'Longest palindromic subsequence base case dp[i][i] =', o: ['0', '1', '2', 'i'], a: 1, w: 'A single character is a palindrome.', s: ['dp2', 'q-lps'] },
    { wk: '10', k: 'concept', q: 'Triangulating a convex n-gon always produces how many triangles?', o: ['n', 'n − 1', 'n − 2', 'n/2'], a: 2, w: 'Given in the problem statement.', s: ['dp2', 'q-tri'] },
    { wk: '10', k: 'concept', q: 'Polygon triangulation base case dp[i][i+1] =', o: ['0', '1', 'values[i]·values[i+1]', '∞'], a: 0, w: 'Two vertices form an edge, not a triangle.', s: ['dp2', 'q-tri'] },
    { wk: '10', k: 'concept', q: 'Stock II: the state before day 0 "holding a share" is initialized to', o: ['0', '−∞ (impossible)', 'prices[0]', '+∞'], a: 1, w: 'You cannot hold a share before buying one.', s: ['dp2', 'q-stock'] },
    { wk: '10', k: 'concept', q: 'Stock II returns dp[n−1][0] (not holding) because', o: ['holding is impossible', 'ending without the share is always at least as good', 'it is smaller', 'it is the base case'], a: 1, w: 'An unsold share adds nothing to profit.', s: ['dp2', 'q-stock'] },
    { wk: '10', k: 'concept', q: 'Brute-force TSP tries all orders: O(?)', o: ['n²', '2ⁿ', 'n!', 'n³'], a: 2, w: 'Bitmask DP reduces it to O(n²·2ⁿ).', s: ['dp2', 'q-bit'] },
    { wk: '10', k: 'concept', q: 'The full set of n elements as a bitmask is', o: ['1 << n', '(1 << n) − 1', '~0', 'n'], a: 1, w: 'n ones.', s: ['dp2', 'q-bit'] },
    { wk: '10', k: 'concept', q: 'Enumerating all subsets s of a set X uses', o: ['s = s + 1', 's = (s − 1) & X', 's = s >> 1', 's = s ^ X'], a: 1, w: 'Starts at X, walks down through its subsets.', s: ['dp2', 'q-bit'] },
    { wk: '10', k: 'concept', q: 'TSP base case d(i, ∅) =', o: ['0', 'dist[i][0]', '∞', 'dist[0][i] + dist[i][0]'], a: 1, w: 'All cities visited: return from i to the start.', s: ['dp2', 'q-bit'] },
    { wk: '10', k: 'concept', q: 'In "Numbers with repeated digits", it is easier to count numbers with NO repeated digit and subtract from n.', o: TF, a: 0, w: '"At least one" is hard; count the complement.', s: ['dp2', 'q-star'] },
    { wk: '10', k: 'concept', q: 'Digit DP flag isLimit = true means', o: ['the number is finished', 'the current digit is still bounded by n\'s digit', 'a digit has repeated', 'we skipped a position'], a: 1, w: 'Once you pick a smaller digit, later digits are free up to 9.', s: ['dp2', 'q-star'] },
    { wk: '10', k: 'concept', q: 'Unbounded knapsack 1D loop over capacity runs', o: ['from W down to w', 'from w up to W', 'only once', 'in any order'], a: 1, w: 'Upward lets an item be reused.', s: ['dp2', 'q-coin'] },
    // ----- Week 11
    { wk: '11', k: 'concept', q: 'DFS uses a ___; BFS uses a ___.', o: ['queue; stack', 'stack (or recursion); queue', 'heap; queue', 'stack; heap'], a: 1, w: 'LIFO goes deep, FIFO goes level by level.', s: ['graphs1', 'g-dfs'] },
    { wk: '11', k: 'concept', q: 'DFS extra space is proportional to', o: ['the number of edges', 'the depth (height) of the search', 'n²', 'the widest level'], a: 1, w: 'Only the current branch is on the stack. BFS stores a whole level.', s: ['graphs1', 'g-dfs'] },
    { wk: '11', k: 'concept', q: 'When generating permutations with DFS, after the recursive call you', o: ['mark the vertex visited forever', 'unmark the option (backtrack)', 'clear the result', 'push to a queue'], a: 1, w: 'The option is free again for other branches.', s: ['graphs1', 'g-dfs'] },
    { wk: '11', k: 'concept', q: 'Bidirectional BFS needs edges that can be traversed backwards.', o: TF, a: 0, w: 'The target-side search walks edges in reverse.', s: ['graphs1', 'g-better'] },
    { wk: '11', k: 'concept', q: 'Branch and bound: for a minimization problem, prune a node when', o: ['lower bound ≥ best', 'lower bound ≤ best', 'upper bound ≤ best', 'current cost > 0'], a: 0, w: 'Even the optimistic estimate cannot beat best.', s: ['graphs1', 'g-bb'] },
    { wk: '11', k: 'concept', q: 'For knapsack B&B, "current value + sum of all remaining values" is a safe upper bound.', o: TF, a: 0, w: 'Values are positive; ignoring weight can only overestimate.', s: ['graphs1', 'g-bb'] },
    { wk: '11', k: 'concept', q: 'Best-first B&B picks the waiting node with the', o: ['largest current value', 'largest bound', 'smallest depth', 'oldest insertion'], a: 1, w: 'Best-bound, via a priority queue. It can stop once the top bound ≤ best.', s: ['graphs1', 'g-bb'] },
    { wk: '11', k: 'concept', q: 'The fractional-knapsack bound is a feasible 0/1 solution.', o: TF, a: 1, w: 'It is tighter than the suffix-sum bound, but it takes fractions of items.', s: ['graphs1', 'g-bb'] },
    { wk: '11', k: 'concept', q: 'Relaxing edge u→v with weight w updates when', o: ['dist[v] + w < dist[u]', 'dist[u] + w < dist[v]', 'dist[u] < dist[v]', 'w < 0'], a: 1, w: 'A shorter path to v through u was found.', s: ['graphs1', 'g-relax'] },
    { wk: '11', k: 'concept', q: 'For dense graphs, Dijkstra with a plain array is O(n²), which can beat a binary heap.', o: TF, a: 0, w: 'Heap gives O(m log n) = O(n² log n) when m ≈ n².', s: ['graphs1', 'g-dij'] },
    { wk: '11', k: 'concept', q: 'Lazy Dijkstra pops (u, d) with u already visited. It should', o: ['relax u again', 'skip it (stale entry)', 'stop the algorithm', 'report a negative cycle'], a: 1, w: 'A better entry was processed earlier.', s: ['graphs1', 'g-dij'] },
    { wk: '11', k: 'concept', q: 'A shortest path from s exists to every reachable vertex iff', o: ['all weights are positive', 'no negative cycle is reachable from s', 'the graph is a DAG', 'the graph is connected'], a: 1, w: 'Negative edges are fine; negative cycles are not.', s: ['graphs1', 'g-bf'] },
    { wk: '11', k: 'concept', q: 'After k passes of Bellman–Ford, which paths are guaranteed correct?', o: ['all', 'shortest paths using at most k edges', 'paths of length exactly k', 'none until the end'], a: 1, w: 'Each pass extends correct paths by one edge.', s: ['graphs1', 'g-bf'] },
    { wk: '11', k: 'concept', q: 'SPFA enqueues v after a successful relaxation only if', o: ['v is the target', 'v is not already in the queue', 'v has no outgoing edges', 'dist[v] < 0'], a: 1, w: 'inQueue[] prevents duplicates.', s: ['graphs1', 'g-bf'] },
    { wk: '11', k: 'concept', q: 'In Floyd–Warshall, a negative value on the diagonal dist[i][i] means', o: ['an error', 'a negative cycle through i', 'i is unreachable', 'nothing'], a: 1, w: 'Going around a loop back to i costs less than 0.', s: ['graphs1', 'g-fw'] },
    { wk: '11', k: 'concept', q: 'Floyd–Warshall space complexity:', o: ['O(n)', 'O(n²)', 'O(n³)', 'O(m)'], a: 1, w: 'One n×n matrix, updated in place.', s: ['graphs1', 'g-fw'] },
    { wk: '11', k: 'concept', q: 'Johnson adds a vertex q with 0-weight edges to all vertices so that', o: ['the graph becomes connected', 'Bellman–Ford from q gives a potential h(v) for every vertex', 'Dijkstra can run once', 'cycles disappear'], a: 1, w: 'h(v) = shortest distance from q, used for reweighting.', s: ['graphs1', 'g-john'] },
    { wk: '11', k: 'concept', q: 'Johnson\'s reweighted edges w + h(u) − h(v) are never negative because', o: ['h is always 0', 'h(v) ≤ h(u) + w(u,v) (triangle inequality of shortest distances)', 'weights are squared', 'q has no incoming edges'], a: 1, w: 'Shortest distances satisfy the triangle inequality.', s: ['graphs1', 'g-john'] },
    { wk: '11', k: 'concept', q: 'Johnson beats Floyd–Warshall mainly on', o: ['dense graphs', 'sparse graphs', 'DAGs only', 'graphs with negative cycles'], a: 1, w: 'O(n² log n + nm) vs O(n³) when m ≪ n².', s: ['graphs1', 'g-john'] },
    { wk: '11', k: 'concept', q: 'A DAG has exactly one topological order.', o: TF, a: 1, w: 'Many orders can be valid (e.g. 0,1,2,3 and 0,2,1,3).', s: ['graphs1', 'g-dag'] },
    { wk: '11', k: 'concept', q: 'In DFS-based cycle detection, an edge to a GRAY vertex means', o: ['a tree edge', 'a directed cycle', 'a finished vertex', 'nothing special'], a: 1, w: 'GRAY = still on the current DFS path.', s: ['graphs1', 'g-dag'] },
    { wk: '11', k: 'concept', q: 'DFS topological sort outputs vertices in', o: ['discovery order', 'reverse finishing order', 'BFS order', 'numeric order'], a: 1, w: 'Reverse postorder, valid once cycles are ruled out.', s: ['graphs1', 'g-dag'] },
    { wk: '11', k: 'concept', q: 'Longest path is easy (O(n + m)) in a DAG but hard in general graphs.', o: TF, a: 0, w: 'No cycles means DP in topological order works.', s: ['graphs1', 'g-dag'] },
    { wk: '11', k: 'concept', q: 'Kahn\'s algorithm must initially enqueue', o: ['only vertex 0', 'every vertex with in-degree 0, including isolated ones', 'the vertex with the most edges', 'all vertices'], a: 1, w: 'Missing an isolated vertex is a common bug.', s: ['graphs1', 'g-dag'] },
    { wk: '11', k: 'concept', q: 'A DAG must be connected.', o: TF, a: 1, w: 'It just needs no directed cycle.', s: ['graphs1', 'g-dag'] },
    { wk: '11', k: 'concept', q: 'Which shortest-path algorithm is best for all pairs on a small dense graph with negative edges?', o: ['BFS', 'Dijkstra from each vertex', 'Floyd–Warshall', 'Kahn'], a: 2, w: 'O(n³), simple, negative edges ok.', s: ['graphs1', 'g-sum'] },
    { wk: '11', k: 'concept', q: 'A simple undirected graph with n vertices has at most how many edges?', o: ['n − 1', 'n', 'n(n−1)/2', 'n²'], a: 2, w: 'Directed: n(n−1).', s: ['graphs1', 'g-terms'] },
    // ----- Week 12
    { wk: '12', k: 'concept', q: 'A tree with n vertices has exactly', o: ['n edges', 'n − 1 edges', 'n + 1 edges', 'n(n−1)/2 edges'], a: 1, w: 'Fewer: disconnected. More: cycle.', s: ['graphs2', 'h-tree'] },
    { wk: '12', k: 'concept', q: 'A disconnected graph has an MST.', o: TF, a: 1, w: 'It has a minimum spanning forest: one MST per component.', s: ['graphs2', 'h-tree'] },
    { wk: '12', k: 'concept', q: 'Prim\'s key[v] stores', o: ['total distance from the start', 'the cheapest single edge connecting v to the tree', 'v\'s degree', 'the number of visited vertices'], a: 1, w: 'That is the difference from Dijkstra.', s: ['graphs2', 'h-prim'] },
    { wk: '12', k: 'concept', q: 'Prim grows ___; Kruskal grows ___.', o: ['a forest; one tree', 'one tree vertex by vertex; a forest edge by edge', 'BFS levels; DFS paths', 'both one tree'], a: 1, w: 'L12: Prim vertex-wise, Kruskal edge-wise.', s: ['graphs2', 'h-kruskal'] },
    { wk: '12', k: 'concept', q: 'Kruskal can stop once it has accepted', o: ['n edges', 'n − 1 edges', 'm edges', 'm − n edges'], a: 1, w: 'A spanning tree is complete.', s: ['graphs2', 'h-kruskal'] },
    { wk: '12', k: 'concept', q: 'Union by size (smaller tree under larger) keeps find() at', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], a: 1, w: 'Height grows only when sizes double.', s: ['graphs2', 'h-uf'] },
    { wk: '12', k: 'concept', q: 'Storing the root id in every item ("quick find") makes', o: ['find O(1), union O(n)', 'find O(n), union O(1)', 'both O(1)', 'both O(log n)'], a: 0, w: 'Union must relabel a whole set.', s: ['graphs2', 'h-uf'] },
    { wk: '12', k: 'concept', q: 'In A*, f(x) = g(x) + h(x), where g is', o: ['the heuristic', 'the actual cost from the start to x', 'the estimated cost to the goal', 'the number of edges'], a: 1, w: 'h = estimate to the goal.', s: ['graphs2', 'h-astar'] },
    { wk: '12', k: 'concept', q: 'An admissible heuristic', o: ['never underestimates', 'never overestimates the true remaining cost', 'is always 0', 'must be Manhattan distance'], a: 1, w: 'With consistency, A* stays optimal.', s: ['graphs2', 'h-astar'] },
    { wk: '12', k: 'concept', q: 'Greedy best-first search (priority = h only) always finds the shortest path.', o: TF, a: 1, w: 'It ignores the cost so far; fast but not optimal.', s: ['graphs2', 'h-astar'] },
    { wk: '12', k: 'concept', q: 'IDA* improves on A* mainly in', o: ['speed', 'memory use', 'path length', 'handling negative edges'], a: 1, w: 'Iterative deepening on an f-cost limit; no big open list.', s: ['graphs2', 'h-astar'] },
    { wk: '12', k: 'concept', q: 'Residual capacity of edge u→v carrying flow f with capacity c is', o: ['f', 'c', 'c − f', 'c + f'], a: 2, w: 'Plus a backward residual of f on v→u.', s: ['graphs2', 'h-flow'] },
    { wk: '12', k: 'concept', q: 'At every vertex other than s and t, flow in equals flow out.', o: TF, a: 0, w: 'Flow conservation.', s: ['graphs2', 'h-flow'] },
    { wk: '12', k: 'concept', q: 'A blocking flow is always a maximum flow.', o: TF, a: 1, w: 'The simple greedy gets stuck at a blocking flow below the max. (A max flow is blocking, not the reverse.)', s: ['graphs2', 'h-flow'] },
    { wk: '12', k: 'concept', q: 'The bottleneck of an augmenting path is', o: ['its largest residual', 'its smallest residual', 'the sum of residuals', 'the number of edges'], a: 1, w: 'You can push only as much as the tightest edge allows.', s: ['graphs2', 'h-flow'] },
    { wk: '12', k: 'concept', q: 'Dinic\'s algorithm runs at most how many phases?', o: ['log n', 'n − 1', 'm', 'F'], a: 1, w: 'The s–t distance in the level graph strictly increases.', s: ['graphs2', 'h-ek'] },
    { wk: '12', k: 'concept', q: 'Dinic builds a level graph using', o: ['DFS', 'BFS from s', 'Dijkstra', 'Kahn'], a: 1, w: 'Keep only edges from level i to i+1.', s: ['graphs2', 'h-ek'] },
    { wk: '12', k: 'concept', q: 'When no augmenting path remains, the vertices reachable from s define', o: ['a maximum matching', 'a minimum cut', 'a spanning tree', 'a negative cycle'], a: 1, w: 'Max flow = min cut.', s: ['graphs2', 'h-ek'] },
    { wk: '12', k: 'concept', q: 'Bipartite test: colour by BFS; output FALSE when', o: ['a vertex has no neighbours', 'an edge joins two vertices of the same colour', 'BFS finishes', 'there is an even cycle'], a: 1, w: 'That means an odd cycle.', s: ['graphs2', 'h-bip'] },
    { wk: '12', k: 'concept', q: 'Flipping the edges along an augmenting path changes the matching size by', o: ['0', '+1', '+2', '−1'], a: 1, w: 'It has one more unmatched edge than matched edge.', s: ['graphs2', 'h-match'] },
    { wk: '12', k: 'concept', q: 'Greedy matching (match each person to their first free choice) always finds a maximum matching.', o: TF, a: 1, w: 'Lecture: "Greedy algorithm can fail!"', s: ['graphs2', 'h-match'] },
    { wk: '12', k: 'concept', q: 'To use the Hungarian algorithm for MAXIMUM weight, you', o: ['run it unchanged', 'negate all weights (or use max − w)', 'sort the rows', 'transpose the matrix'], a: 1, w: 'Maximizing w = minimizing −w.', s: ['graphs2', 'h-hung'] },
    { wk: '12', k: 'concept', q: 'Hungarian: when choosing the final zeros, start with', o: ['the largest zero', 'rows or columns that have only one zero', 'the first row always', 'any random zero'], a: 1, w: 'Forced choices first, so you never block a row.', s: ['graphs2', 'h-hung'] },
    { wk: '12', k: 'concept', q: 'Hungarian output cost is the sum of the ___ costs at the chosen zeros.', o: ['reduced', 'original', 'row minimum', 'column minimum'], a: 1, w: 'The reduced matrix only locates the assignment.', s: ['graphs2', 'h-hung'] },
  ];

  /* ---------- randomness ---------- */
  const R = Math.random;
  const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
  const pick = a => a[Math.floor(R() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const distinctArr = (n, lo, hi) => shuffle([...Array(hi - lo + 1).keys()].map(x => x + lo)).slice(0, n);
  const randStr = (n, al) => Array.from({ length: n }, () => pick(al)).join('');
  // Build MCQ from a correct value and candidate wrong values (numbers or strings)
  function mcq(correct, wrongs) {
    const seen = new Set([String(correct)]), opts = [correct];
    for (const w of wrongs) { if (opts.length >= 4) break; if (!seen.has(String(w))) { seen.add(String(w)); opts.push(w); } }
    let n = 1; while (opts.length < 4 && typeof correct === 'number') { for (const c of [correct + n, correct - n]) if (opts.length < 4 && !seen.has(String(c)) && c >= 0) { seen.add(String(c)); opts.push(c); } n++; }
    const sh = shuffle(opts.map(String)); return { type: 'mcq', o: sh, a: sh.indexOf(String(correct)) };
  }
  const num = v => ({ type: 'num', a: v });
  const pw = x => x === 0 ? '1' : x === 1 ? 'n' : x === 2 ? 'n²' : x === 3 ? 'n³' : Number.isInteger(x) ? 'n^' + x : 'n^' + x.toFixed(2).replace(/0$/, '');

  /* ---------- graph helpers ---------- */
  const L = i => 'ABCDEFGH'[i];
  function dijkstraDist(n, edges, s) {
    const d = Array(n).fill(Infinity), done = Array(n).fill(false), prev = Array(n).fill(-1); d[s] = 0;
    for (let it = 0; it < n; it++) {
      let u = -1; for (let i = 0; i < n; i++) if (!done[i] && (u < 0 || d[i] < d[u])) u = i;
      if (u < 0 || d[u] === Infinity) break; done[u] = true;
      for (const [a, b, w] of edges) if (a === u && d[u] + w < d[b]) { d[b] = d[u] + w; prev[b] = u; }
    }
    return { d, prev };
  }
  function pathTo(prev, t) { const p = []; for (let x = t; x >= 0; x = prev[x]) p.unshift(x); return p; }
  function kruskal(n, edges) {
    const par = [...Array(n).keys()], f = x => (par[x] === x ? x : (par[x] = f(par[x])));
    const sorted = edges.slice().sort((a, b) => a[2] - b[2]); let w = 0; const log = [];
    for (const e of sorted) { const a = f(e[0]), b = f(e[1]); if (a !== b) { par[a] = b; w += e[2]; log.push([e, true]); } else log.push([e, false]); }
    return { w, log };
  }
  function maxflow(n, edges, s, t) {
    const c = [...Array(n)].map(() => Array(n).fill(0)); edges.forEach(([u, v, w]) => (c[u][v] += w)); let f = 0; const paths = [];
    while (true) {
      const par = Array(n).fill(-1); par[s] = s; const q = [s];
      while (q.length) { const u = q.shift(); for (let v = 0; v < n; v++) if (par[v] < 0 && c[u][v] > 0) { par[v] = u; q.push(v); } }
      if (par[t] < 0) return { f, paths, reach: [...Array(n).keys()].filter(v => par[v] >= 0) };
      let b = Infinity; const pth = [t]; for (let v = t; v !== s; v = par[v]) { b = Math.min(b, c[par[v]][v]); pth.unshift(par[v]); }
      for (let v = t; v !== s; v = par[v]) { c[par[v]][v] -= b; c[v][par[v]] += b; } f += b; paths.push([pth, b]);
    }
  }
  function randDAG(n, m) {
    const order = shuffle([...Array(n).keys()]), set = new Set(), edges = [];
    let guard = 0;
    while (edges.length < m && guard++ < 500) { let i = ri(0, n - 2), j = ri(i + 1, n - 1); const u = order[i], v = order[j], k = u + '>' + v; if (!set.has(k)) { set.add(k); edges.push([u, v]); } }
    return edges;
  }
  function kahn(n, edges) {
    const indeg = Array(n).fill(0), adj = [...Array(n)].map(() => []); edges.forEach(([u, v]) => { indeg[v]++; adj[u].push(v); }); adj.forEach(a => a.sort((x, y) => x - y));
    const q = [], out = []; for (let i = 0; i < n; i++) if (!indeg[i]) q.push(i);
    while (q.length) { const u = q.shift(); out.push(u); for (const v of adj[u]) if (--indeg[v] === 0) q.push(v); }
    return out;
  }
  const validTopo = (ord, edges) => edges.every(([u, v]) => ord.indexOf(u) < ord.indexOf(v));
  const edgeTxt = (edges, w = true, arrow = '→') => edges.map(e => `${L(e[0])}${arrow}${L(e[1])}${w && e[2] !== undefined ? ' ' + e[2] : ''}`).join(', ');
  function connectedRandom(n, extra, wlo, whi, distinctW) {
    const edges = [], set = new Set(), ws = distinctW ? shuffle([...Array(whi - wlo + 1).keys()].map(x => x + wlo)) : null; let wi = 0;
    const w = () => (distinctW ? ws[wi++] : ri(wlo, whi));
    const perm = shuffle([...Array(n).keys()]);
    for (let i = 1; i < n; i++) { const u = perm[ri(0, i - 1)], v = perm[i]; set.add(Math.min(u, v) + '-' + Math.max(u, v)); edges.push([Math.min(u, v), Math.max(u, v), w()]); }
    let g = 0; while (edges.length < n - 1 + extra && g++ < 300) { const u = ri(0, n - 1), v = ri(0, n - 1); if (u === v) continue; const k = Math.min(u, v) + '-' + Math.max(u, v); if (set.has(k)) continue; set.add(k); edges.push([Math.min(u, v), Math.max(u, v), w()]); }
    return edges;
  }

  /* ---------- generators: each returns a fresh question with a computed answer ---------- */
  const GEN = [
    // Foundations
    { id: 'g-master', wk: 'F', tag: 'Master theorem', s: ['foundations', 'f-master'], make() {
      const [a, b] = pick([[1, 2], [2, 2], [3, 2], [4, 2], [7, 2], [8, 2], [9, 3], [3, 3], [2, 4], [16, 4], [3, 4], [27, 3]]);
      const d = pick([0, 1, 2, 3]); const Lg = Math.log(a) / Math.log(b), eq = Math.abs(Lg - d) < 1e-9;
      const fx = d === 0 ? 'O(1)' : d === 1 ? 'n' : d === 2 ? 'n²' : 'n³';
      const lead = a === 1 ? 'T(n/' + b + ')' : `${a}T(n/${b})`;
      let ans, why;
      if (eq) { ans = `Θ(${d === 0 ? 'log n' : pw(d) + ' log n'})`; why = `n^(log_${b} ${a}) = ${pw(Lg)} = f(n): case 2, multiply by log n.`; }
      else if (Lg > d) { ans = `Θ(${pw(Lg)})`; why = `n^(log_${b} ${a}) = ${pw(Lg)} is polynomially bigger than f(n) = ${pw(d)}: case 1, leaves dominate.`; }
      else { ans = `Θ(${pw(d)})`; why = `f(n) = ${pw(d)} is polynomially bigger than n^(log_${b} ${a}) = ${pw(Lg)}, and regularity holds (${a}·(1/${b})^${d} < 1): case 3, root dominates.`; }
      const cands = [`Θ(${pw(Lg)})`, `Θ(${pw(d)})`, `Θ(${d === 0 ? 'log n' : pw(d) + ' log n'})`, `Θ(${pw(Lg)} log n)`, `Θ(${pw(d + 1)})`];
      return { q: `Solve T(n) = ${lead} + ${fx} with the master method.`, ...mcq(ans, cands), why, hint: `Compute n^(log_b a) = n^(log_${b} ${a}) and compare it with f(n).` };
    } },
    { id: 'g-crossover', wk: 'F', tag: 'Comparing growth', s: ['foundations', 'f-bigo'], make() {
      const c = pick([2, 4, 8]); // A = c n lg n, B = 2 n^2 → crossover where c lg n = 2n
      let n0 = 2; while (!(c * n0 * Math.log2(n0) <= 2 * n0 * n0 && [...Array(64).keys()].slice(n0).every(m => c * m * Math.log2(m) <= 2 * m * m))) n0++;
      return { q: `Algorithm A does ${c}n·lg n operations and B does 2n². What is the smallest n₀ ≥ 2 such that A ≤ B for every n ≥ n₀?`, ...num(n0), why: `Solve ${c}n lg n ≤ 2n² ⇔ ${c / 2}·lg n ≤ n. It first holds for all n from ${n0}.`, hint: 'Cancel n from both sides, then try powers of 2.' };
    } },
    { id: 'g-loops', wk: 'F', tag: 'Counting operations', s: ['foundations', 'f-count'], make() {
      const shapes = [
        ['for (i = 0; i < n; i++)\n  for (j = 0; j < n; j++)\n    x++;', 'O(n²)', 'n iterations × n iterations = n².'],
        ['for (i = 1; i < n; i *= 2)\n  x++;', 'O(log n)', 'i doubles: 1, 2, 4, … reaches n after log₂ n steps.'],
        ['for (i = 0; i < n; i++)\n  for (j = i; j < n; j++)\n    x++;', 'O(n²)', 'n + (n−1) + … + 1 = n(n+1)/2.'],
        ['for (i = 0; i < n; i++)\n  for (j = 1; j < n; j *= 2)\n    x++;', 'O(n log n)', 'n outer iterations × log n doubling steps.'],
        ['for (i = n; i > 0; i = i / 2)\n  for (j = 0; j < i; j++)\n    x++;', 'O(n)', 'Inner loop runs n + n/2 + n/4 + … < 2n times in total.'],
        ['for (i = 0; i < n; i++)\n  for (j = 0; j < n; j++)\n    for (k = 0; k < n; k++)\n      x++;', 'O(n³)', 'Three nested loops of n.'],
        ['for (i = 0; i < n; i += 2)\n  x++;', 'O(n)', 'n/2 iterations; constants drop.'],
        ['for (i = 1; i < n; i *= 2)\n  for (j = 1; j < n; j *= 2)\n    x++;', 'O(log² n)', 'log n × log n.'],
        ['for (i = 0; i < n; i++)\n  for (j = 0; j < 100; j++)\n    x++;', 'O(n)', 'The inner loop is a constant 100: 100n = O(n).'],
        ['for (i = 1; i * i <= n; i++)\n  x++;', 'O(√n)', 'Stops when i > √n.'],
      ];
      const [code, ans, extra] = pick(shapes);
      return { q: 'Tightest Big-O for this code?', code, ...mcq(ans, shuffle(['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)', 'O(n³)', 'O(log² n)', 'O(√n)'])), why: extra, hint: 'A loop that doubles or halves runs log n times.' };
    } },
    { id: 'g-qs-pass', wk: 'F', tag: 'Quicksort partition', s: ['foundations', 'f-sort'], make() {
      const a = distinctArr(7, 1, 9);
      const p = a[0], lo = a.filter(x => x < p), hi = a.filter(x => x > p);
      return { q: `Quicksort with the FIRST element as pivot on [${a.join(', ')}]. After the first partition, how many elements are on the left of the pivot?`, ...num(lo.length), why: `Pivot ${p}. Smaller: ${lo.join(', ') || 'none'} (${lo.length}). Larger: ${hi.join(', ') || 'none'}. The pivot ends at index ${lo.length}.`, hint: 'Count elements smaller than the first element.' };
    } },
    // Week 8
    { id: 'g-inv', wk: '8', tag: 'Counting inversions', s: ['dnc', 'd-inv'], make() {
      const a = distinctArr(ri(5, 7), 1, 9); const r = countInversions(a); const pairs = [];
      for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) pairs.push(`(${a[i]},${a[j]})`);
      return { q: `How many inversions does [${a.join(', ')}] have?`, ...num(r.total), why: `Pairs with the bigger number first: ${pairs.join(' ') || 'none'} = ${r.total}.`, hint: 'For each number, count smaller numbers to its right.' };
    } },
    { id: 'g-noninv', wk: '8', tag: 'Non-inversions', s: ['dnc', 'd-inv'], make() {
      const a = distinctArr(ri(5, 6), 1, 9); const n = a.length, inv = countInversions(a).total, all = n * (n - 1) / 2;
      return { q: `A non-inversion is a pair i < j with nums[i] ≤ nums[j]. How many non-inversions does [${a.join(', ')}] have?`, ...mcq(all - inv, [inv, all, all - inv + 1, all - inv - 1]), why: `Total pairs n(n−1)/2 = ${all}. Inversions = ${inv}. Non-inversions = ${all} − ${inv} = ${all - inv}.`, hint: 'Total pairs minus inversions.' };
    } },
    { id: 'g-cross', wk: '8', tag: 'Merge-and-count', s: ['dnc', 'd-inv'], make() {
      const all = distinctArr(8, 1, 20); const Lh = all.slice(0, 4).sort((x, y) => x - y), Rh = all.slice(4).sort((x, y) => x - y);
      const parts = Rh.map(r => Lh.filter(l => l > r).length);
      return { q: `Merging sorted halves L = [${Lh.join(', ')}] and R = [${Rh.join(', ')}]. How many crossing inversions does merge-and-count add?`, ...num(parts.reduce((s, x) => s + x, 0)), why: `Each R item adds the number of L items still bigger than it: ${Rh.map((r, i) => `${r}→${parts[i]}`).join(', ')}. Sum ${parts.reduce((s, x) => s + x, 0)}.`, hint: 'When R[j] < L[i], add the count of items left in L.' };
    } },
    { id: 'g-tromino', wk: '8', tag: 'Defective chessboard', s: ['dnc', 'd-chess'], make() {
      const k = ri(2, 6), n = 2 ** k;
      return { q: `How many L-trominoes tile a ${n}×${n} defective chessboard (one square missing)?`, ...num((n * n - 1) / 3), why: `(n² − 1)/3 = (${n * n} − 1)/3 = ${(n * n - 1) / 3}.`, hint: 'Each tromino covers 3 squares.' };
    } },
    { id: 'g-kara', wk: '8', tag: 'Karatsuba count', s: ['dnc', 'd-kara'], make() {
      const k = ri(1, 5), n = 2 ** k;
      return { q: `Multiplying two ${n}-digit numbers recursively down to single digits: how many single-digit multiplications does Karatsuba use?`, ...mcq(3 ** k, [4 ** k, n * n, 2 ** k, 3 * n]), why: `Each level triples the products: 3^(log₂ ${n}) = 3^${k} = ${3 ** k}. The naive 4-way split needs 4^${k} = ${4 ** k}.`, hint: 'Three half-size products per level, log₂ n levels.' };
    } },
    { id: 'g-qsel', wk: '8', tag: 'QuickSelect step', s: ['dnc', 'd-sel'], make() {
      const a = Array.from({ length: 8 }, () => ri(1, 9)); const p = pick(a), k = ri(1, 8);
      const Ls = a.filter(x => x < p).length, Ms = a.filter(x => x === p).length;
      let ans; if (k <= Ls) ans = `recurse into L with k = ${k}`; else if (k > Ls + Ms) ans = `recurse into R with k = ${k - Ls - Ms}`; else ans = `return the pivot ${p}`;
      const wrong = [`recurse into L with k = ${k}`, `recurse into R with k = ${k - Ls}`, `recurse into R with k = ${k - Ls - Ms}`, `return the pivot ${p}`, `recurse into R with k = ${k}`];
      return { q: `QuickSelect for the k = ${k}-th smallest of [${a.join(', ')}] with pivot ${p} and a 3-way partition. Next step?`, ...mcq(ans, wrong), why: `|L| (< ${p}) = ${Ls}, |M| (= ${p}) = ${Ms}. ${k <= Ls ? 'k ≤ |L|' : k > Ls + Ms ? `k > |L| + |M| = ${Ls + Ms}, so subtract ${Ls + Ms}` : `|L| < k ≤ |L| + |M|`}.`, hint: 'Compare k with |L| and |L| + |M|.' };
    } },
    { id: 'g-kadane', wk: '8', tag: 'Maximum subarray', s: ['dp1', 'p-kadane'], make() {
      let a; do { a = Array.from({ length: 8 }, () => ri(-6, 6)); } while (!a.some(x => x > 0));
      const r = dpKadane(a);
      return { q: `Maximum subarray sum of [${a.join(', ')}]?`, ...num(Math.max(...r.T[1])), why: `Kadane dp (best ending here): ${r.T[1].join(', ')}. Max = ${Math.max(...r.T[1])}.`, hint: 'dp[i] = max(nums[i], dp[i−1] + nums[i]); answer max(dp).' };
    } },
    // Week 9
    { id: 'g-stairs', wk: '9', tag: 'Climbing stairs', s: ['dp1', 'p-stairs'], make() {
      const n = ri(4, 14); const f = [1, 1]; for (let i = 2; i <= n; i++) f[i] = f[i - 1] + f[i - 2];
      return { q: `A staircase has ${n} steps; you climb 1 or 2 at a time. How many distinct ways to the top?`, ...num(f[n]), why: `dp[i] = dp[i−1] + dp[i−2], dp[0] = dp[1] = 1: ${f.slice(0, n + 1).join(', ')}.`, hint: 'Last move was a 1-step or a 2-step.' };
    } },
    { id: 'g-stairs11', wk: '9', tag: 'Stairs, no two 1-steps', s: ['dp1', 'p-stairs'], make() {
      const n = ri(4, 12), r = dpClimbNo11(n);
      return { q: `Climb ${n} steps with 1- or 2-steps, never two 1-steps in a row. How many ways?`, ...num(r.T[2][n - 1]), why: `dp[i][1] = dp[i−1][2], dp[i][2] = dp[i−2][1] + dp[i−2][2]. Totals for i = 1..${n}: ${r.T[2].join(', ')}.`, hint: 'Track the last jump in the state.' };
    } },
    { id: 'g-paths', wk: '9', tag: 'Unique paths', s: ['dp1', 'p-paths'], make() {
      const m = ri(2, 5), n = ri(2, 7); const dp = [...Array(m)].map(() => Array(n).fill(1));
      for (let i = 1; i < m; i++) for (let j = 1; j < n; j++) dp[i][j] = dp[i - 1][j] + dp[i][j - 1];
      return { q: `Robot on a ${m} × ${n} grid moves only right or down from the top-left to the bottom-right. How many paths?`, ...num(dp[m - 1][n - 1]), why: `dp[i][j] = dp[i−1][j] + dp[i][j−1], first row/column 1. Last row: ${dp[m - 1].join(', ')}.`, hint: 'Arrive from above or from the left.' };
    } },
    { id: 'g-rob', wk: '9', tag: 'House robber', s: ['dp1', 'p-rob'], make() {
      const a = Array.from({ length: ri(5, 7) }, () => ri(1, 15)), r = dpRob(a);
      return { q: `House robber on [${a.join(', ')}] (no two adjacent houses). Max money?`, ...num(r.T[1][a.length - 1]), why: `dp = ${r.T[1].join(', ')}.`, hint: 'dp[i] = max(dp[i−1], dp[i−2] + nums[i]).' };
    } },
    { id: 'g-lcs', wk: '9', tag: 'LCS', s: ['dp1', 'p-lcs'], make() {
      const s = randStr(ri(5, 7), 'ABCD'), t = randStr(ri(5, 7), 'ABCD'), r = dpLCS(s, t);
      return { q: `Length of the longest common subsequence of "${s}" and "${t}"?`, ...num(r.T[s.length][t.length]), why: r.answer, hint: 'Match: diagonal + 1. Otherwise max(up, left). Try it in the DP lab.' };
    } },
    { id: 'g-lcsub', wk: '9', tag: 'Longest common substring', s: ['dp1', 'p-substr'], make() {
      const s = randStr(ri(6, 8), 'AB'), t = randStr(ri(6, 8), 'AB'), r = dpLCSubstring(s, t);
      const best = Math.max(...r.T.flat());
      return { q: `Length of the longest common SUBSTRING of "${s}" and "${t}"?`, ...num(best), why: r.answer, hint: 'Contiguous: a mismatch resets to 0; answer is the table max.' };
    } },
    { id: 'g-edit', wk: '9', tag: 'Edit distance', s: ['dp1', 'p-edit'], make() {
      const pairs = [['kitten', 'sitting'], ['sunday', 'saturday'], ['horse', 'ros'], ['intention', 'execution'], ['flaw', 'lawn'], ['cat', 'cut'], ['abc', 'yabd'], ['algo', 'logo'], ['graph', 'giraffe'], ['dp', 'dfs']];
      const [s, t] = R() < 0.5 ? pick(pairs) : [randStr(ri(3, 5), 'abc'), randStr(ri(3, 5), 'abc')];
      const r = dpEdit(s, t);
      return { q: `Edit distance (insert / delete / replace) from "${s}" to "${t}"?`, ...num(r.T[s.length][t.length]), why: `${r.answer} Base: dp[i][0] = i, dp[0][j] = j.`, hint: 'Equal chars: copy diagonal. Else 1 + min(left, up, diagonal).' };
    } },
    { id: 'g-lis', wk: '9', tag: 'LIS', s: ['dp1', 'p-lis'], make() {
      const a = Array.from({ length: 8 }, () => ri(1, 20)), r = dpLIS(a);
      return { q: `Length of the longest strictly increasing subsequence of [${a.join(', ')}]?`, ...num(Math.max(...r.T[1])), why: `dp (LIS ending at i): ${r.T[1].join(', ')}.`, hint: 'dp[i] = 1 + max dp[j] over j < i with nums[j] < nums[i].' };
    } },
    { id: 'g-fibcalls', wk: '9', tag: 'Naive Fibonacci calls', s: ['dp1', 'p-why'], make() {
      const n = ri(3, 10); const F = [0, 1]; for (let i = 2; i <= n + 1; i++) F[i] = F[i - 1] + F[i - 2]; const calls = 2 * F[n + 1] - 1;
      return { q: `How many calls in total does naive fib(${n}) make (base case n ≤ 1, counting the first call)?`, ...num(calls), why: `C(n) = C(n−1) + C(n−2) + 1 with C(0) = C(1) = 1, which equals 2F(n+1) − 1 = ${calls}. Memoization cuts this to ${n + 1} distinct subproblems.`, hint: 'C(n) = 1 + C(n−1) + C(n−2).' };
    } },
    // Week 10
    { id: 'g-knap', wk: '10', tag: '0/1 knapsack', s: ['dp2', 'q-knap'], make() {
      const n = 4, w = Array.from({ length: n }, () => ri(1, 5)), v = Array.from({ length: n }, () => ri(2, 12)), W = ri(5, 9), r = dpKnap(w, v, W);
      return { q: `0/1 knapsack, capacity ${W}. Items (weight, value): ${w.map((x, i) => `(${x}, ${v[i]})`).join(', ')}. Max value?`, ...num(r.T[n][W]), why: r.answer, hint: 'dp[i][j] = max(dp[i−1][j], dp[i−1][j−w] + v).' };
    } },
    { id: 'g-coin', wk: '10', tag: 'Coin change', s: ['dp2', 'q-coin'], make() {
      const a = ri(3, 6), b = ri(a + 2, 12), coins = [1, a, b], amt = ri(8, 24), r = dpCoin(coins, amt);
      return { q: `Coins [${coins.join(', ')}] (unlimited). Fewest coins for amount ${amt}?`, ...num(r.T[3][amt]), why: r.answer, hint: 'dp[j] = min(dp[j], dp[j − c] + 1).' };
    } },
    { id: 'g-greedy', wk: '10', tag: 'Greedy vs DP coins', s: ['foundations', 'f-greedy'], make() {
      const a = ri(3, 7), b = ri(a + 2, 13), coins = [1, a, b], amt = ri(a + b, 30);
      let g = 0, x = amt; for (const c of [b, a, 1]) { g += Math.floor(x / c); x %= c; }
      const opt = dpCoin(coins, amt).T[3][amt];
      return { q: `Coins [${coins.join(', ')}], amount ${amt}. Largest-coin-first greedy gives an optimal (fewest-coin) answer.`, type: 'tf', o: TF, a: g === opt ? 0 : 1, why: `Greedy uses ${g} coins, DP optimum is ${opt}.`, hint: 'Run greedy, then check with the coin-change DP.' };
    } },
    { id: 'g-target', wk: '10', tag: 'Target sum', s: ['dp2', 'q-target'], make() {
      const nums = Array.from({ length: ri(4, 5) }, () => ri(1, 3)), sum = nums.reduce((s, x) => s + x, 0);
      let t; do { t = ri(-sum, sum); } while ((sum + t) % 2);
      const r = dpTargetSum(nums, t), ans = r.error ? 0 : r.T[nums.length][(sum + t) / 2];
      return { q: `Target sum: nums [${nums.join(', ')}], target ${t}. Number of +/− expressions?`, ...num(ans), why: `p = (sum + target)/2 = (${sum} + ${t})/2 = ${(sum + t) / 2}. Count subsets with that sum: ${ans}.`, hint: 'Reformulate to counting subsets summing to p.' };
    } },
    { id: 'g-lps', wk: '10', tag: 'Palindromic subsequence', s: ['dp2', 'q-lps'], make() {
      const s = randStr(ri(6, 8), 'abc'), r = dpLPS(s);
      return { q: `Longest palindromic subsequence length of "${s}"?`, ...num(r.T[0][s.length - 1]), why: r.answer, hint: 'Ends equal: inner + 2; else max of dropping one end.' };
    } },
    { id: 'g-tri', wk: '10', tag: 'Polygon triangulation', s: ['dp2', 'q-tri'], make() {
      const v = Array.from({ length: ri(4, 5) }, () => ri(1, 6)), r = dpTriangulation(v);
      return { q: `Minimum score triangulation of a convex polygon with vertex values [${v.join(', ')}]?`, ...num(r.T[0][v.length - 1]), why: r.answer, hint: 'Edge 0–(n−1) is in one triangle; try every apex k.' };
    } },
    { id: 'g-stock', wk: '10', tag: 'Stock II', s: ['dp2', 'q-stock'], make() {
      const p = Array.from({ length: 6 }, () => ri(1, 10)), r = dpStock2(p);
      return { q: `Best time to buy and sell stock II (many trades, hold ≤ 1 share): prices [${p.join(', ')}]. Max profit?`, ...num(r.T[0][p.length]), why: `${r.answer} Equivalent to summing every positive day-to-day rise.`, hint: 'Not holding: max(rest, sell). Holding: max(keep, buy).' };
    } },
    { id: 'g-bit', wk: '10', tag: 'Bitmask operations', s: ['dp2', 'q-bit'], make() {
      const S = ri(0, 63), j = ri(0, 5), op = pick(['add', 'remove', 'toggle']);
      const res = op === 'add' ? S | (1 << j) : op === 'remove' ? S & ~(1 << j) : S ^ (1 << j);
      const code = op === 'add' ? `S | (1 << ${j})` : op === 'remove' ? `S & ~(1 << ${j})` : `S ^ (1 << ${j})`;
      const b = x => x.toString(2).padStart(6, '0');
      return { q: `S = ${S} (binary ${b(S)}). What is ${code} in decimal?`, ...num(res), why: `${b(S)} → ${b(res)} = ${res}.`, hint: `1 << ${j} = ${1 << j}.` };
    } },
    { id: 'g-wis', wk: '10', tag: 'Weighted intervals', s: ['dp2', 'q-wis'], make() {
      const jobs = Array.from({ length: 5 }, () => { const s = ri(0, 8); return [s, s + ri(1, 4), ri(1, 9)]; }).sort((a, b) => a[1] - b[1]);
      const dp = [0]; for (let j = 1; j <= 5; j++) { const [s, , v] = jobs[j - 1]; let p = 0; for (let i = j - 1; i >= 1; i--) if (jobs[i - 1][1] <= s) { p = i; break; } dp[j] = Math.max(v + dp[p], dp[j - 1]); }
      return { q: `Weighted interval scheduling. Jobs (start, finish, value), sorted by finish: ${jobs.map(x => `(${x.join(', ')})`).join(' ')}. Max total value of non-overlapping jobs? (A job may start exactly when another finishes.)`, ...num(dp[5]), why: `dp[j] = max(v[j] + dp[p[j]], dp[j−1]): ${dp.join(', ')}.`, hint: 'p[j] = last job finishing ≤ start of j.' };
    } },
    { id: 'g-tspn', wk: '10', tag: 'TSP DP size', s: ['dp2', 'q-bit'], make() {
      const n = ri(4, 12);
      return { q: `Bitmask TSP with n = ${n} cities does about n²·2ⁿ work. Compute n²·2ⁿ.`, ...num(n * n * 2 ** n), why: `${n}² · 2^${n} = ${n * n} · ${2 ** n} = ${n * n * 2 ** n}. Brute force n! = ${[...Array(n).keys()].reduce((p, i) => p * (i + 1), 1)}.`, hint: 'States (city, mask) = n·2ⁿ, each O(n).' };
    } },
    // Week 11
    { id: 'g-dij', wk: '11', tag: 'Dijkstra', s: ['graphs1', 'g-dij'], make() {
      const n = 5, edges = []; const set = new Set();
      for (let i = 0; i < n - 1; i++) { edges.push([i, i + 1, ri(2, 9)]); set.add(i + '>' + (i + 1)); }
      let g = 0; while (edges.length < 8 && g++ < 100) { const u = ri(0, n - 1), v = ri(0, n - 1); if (u === v || set.has(u + '>' + v)) continue; set.add(u + '>' + v); edges.push([u, v, ri(1, 9)]); }
      const t = ri(2, n - 1), r = dijkstraDist(n, edges, 0);
      return { q: `Directed graph, weights: ${edgeTxt(shuffle(edges))}. Dijkstra from A: shortest distance to ${L(t)}?`, ...num(r.d[t]), why: `Final dist: ${r.d.map((x, i) => `${L(i)}=${x}`).join(', ')}. Path ${pathTo(r.prev, t).map(L).join('→')}.`, hint: 'Always finalize the smallest tentative distance next.' };
    } },
    { id: 'g-bf', wk: '11', tag: 'Bellman–Ford', s: ['graphs1', 'g-bf'], make() {
      const n = 5, raw = randDAG(n, 7); const edges = raw.map(([u, v]) => [u, v, ri(-4, 8)]);
      const src = kahn(n, raw)[0]; const d = Array(n).fill(Infinity); d[src] = 0;
      for (let k = 0; k < n - 1; k++) for (const [u, v, w] of edges) if (d[u] + w < d[v]) d[v] = d[u] + w;
      const reach = [...Array(n).keys()].filter(i => i !== src && d[i] < Infinity); if (!reach.length) return GEN.find(x => x.id === 'g-bf').make();
      const t = pick(reach);
      return { q: `Edges (some negative, no negative cycle): ${edgeTxt(edges)}. Bellman–Ford from ${L(src)}: final dist[${L(t)}]?`, ...num(d[t]), why: `After n−1 = ${n - 1} passes: ${d.map((x, i) => `${L(i)}=${x === Infinity ? '∞' : x}`).join(', ')}.`, hint: 'Relax every edge; repeat until nothing changes.' };
    } },
    { id: 'g-topo', wk: '11', tag: 'Topological order', s: ['graphs1', 'g-dag'], make() {
      const n = 5, edges = randDAG(n, 6), good = kahn(n, edges).map(L).join(', ');
      const bad = []; let g = 0; while (bad.length < 3 && g++ < 200) { const p = shuffle([...Array(n).keys()]); if (!validTopo(p, edges)) { const s = p.map(L).join(', '); if (!bad.includes(s)) bad.push(s); } }
      return { q: `Edges: ${edgeTxt(edges, false)}. Which is a valid topological order?`, ...mcq(good, bad), why: `Every edge u→v needs u before v. ${good} works (Kahn's order).`, hint: 'Check each edge against the order.' };
    } },
    { id: 'g-kahn', wk: '11', tag: "Kahn's algorithm", s: ['graphs1', 'g-dag'], make() {
      const n = 5, edges = randDAG(n, 5), good = kahn(n, edges);
      const gs = good.map(L).join(', '), alts = []; let g = 0;
      while (alts.length < 2 && g++ < 300) { const p = shuffle([...Array(n).keys()]); const s = p.map(L).join(', '); if (s !== gs && !alts.includes(s) && validTopo(p, edges)) alts.push(s); }
      g = 0; while (alts.length < 5 && g++ < 300) { const p = shuffle([...Array(n).keys()]); const s = p.map(L).join(', '); if (s !== gs && !alts.includes(s)) alts.push(s); }
      return { q: `Kahn's algorithm with a FIFO queue, starting with all in-degree-0 vertices in alphabetical order and visiting neighbours alphabetically. Edges: ${edgeTxt(edges, false)}. Output order?`, ...mcq(good.map(L).join(', '), alts), why: `Kahn FIFO gives ${good.map(L).join(', ')}. Other valid orders exist; FIFO + alphabetical fixes this one.`, hint: 'Queue all in-degree 0, pop, decrement successors.' };
    } },
    { id: 'g-daglong', wk: '11', tag: 'Longest path in a DAG', s: ['graphs1', 'g-dag'], make() {
      const n = 6, edges = randDAG(n, 8), ord = kahn(n, edges), dp = Array(n).fill(0);
      for (const u of ord) for (const [a, b] of edges) if (a === u) dp[b] = Math.max(dp[b], dp[u] + 1);
      return { q: `DAG edges: ${edgeTxt(edges, false)}. Largest number of edges on any path?`, ...num(Math.max(...dp)), why: `Topological order ${ord.map(L).join(', ')}; dp (longest path ending here): ${dp.map((x, i) => `${L(i)}=${x}`).join(', ')}.`, hint: 'dp[v] = max(dp[v], dp[u] + 1) in topological order.' };
    } },
    { id: 'g-bfs', wk: '11', tag: 'BFS distance', s: ['graphs1', 'g-bfs'], make() {
      const n = 7, edges = connectedRandom(n, 2, 1, 1); const adj = [...Array(n)].map(() => []); edges.forEach(([u, v]) => { adj[u].push(v); adj[v].push(u); });
      const d = Array(n).fill(-1); d[0] = 0; const q = [0]; while (q.length) { const u = q.shift(); for (const v of adj[u]) if (d[v] < 0) { d[v] = d[u] + 1; q.push(v); } }
      const t = ri(1, n - 1);
      return { q: `Undirected, unweighted edges: ${edgeTxt(edges, false, '–')}. BFS from A: how many edges on the shortest path to ${L(t)}?`, ...num(d[t]), why: `BFS levels: ${d.map((x, i) => `${L(i)}=${x}`).join(', ')}.`, hint: 'Level = 1 + level of the vertex that discovered it.' };
    } },
    { id: 'g-bb', wk: '11', tag: 'Branch & bound pruning', s: ['graphs1', 'g-bb'], make() {
      const max = R() < 0.6, best = ri(10, 30), bound = best + ri(-6, 6), cur = max ? ri(0, Math.min(bound, best + 3)) : ri(Math.max(0, bound - 10), bound);
      const prune = max ? bound <= best : bound >= best;
      return { q: `${max ? 'Maximizing' : 'Minimizing'}. Best feasible so far = ${best}. A node has current value ${cur} and ${max ? 'upper' : 'lower'} bound ${bound}. It can be pruned.`, type: 'tf', o: TF, a: prune ? 0 : 1, why: `${max ? 'Max: prune iff upper bound ≤ best' : 'Min: prune iff lower bound ≥ best'}. ${bound} ${max ? (prune ? '≤' : '>') : (prune ? '≥' : '<')} ${best}. The current value doesn't decide it.`, hint: 'Look only at the bound.' };
    } },
    { id: 'g-edges', wk: '11', tag: 'Graph size', s: ['graphs1', 'g-terms'], make() {
      const n = ri(5, 30), dir = R() < 0.5;
      return { q: `Maximum number of edges in a simple ${dir ? 'directed' : 'undirected'} graph with ${n} vertices?`, ...mcq(dir ? n * (n - 1) : n * (n - 1) / 2, [dir ? n * (n - 1) / 2 : n * (n - 1), n * n, n - 1]), why: dir ? `n(n−1) = ${n * (n - 1)}.` : `n(n−1)/2 = ${n * (n - 1) / 2}.`, hint: 'Count ordered vs unordered pairs.' };
    } },
    { id: 'g-floyd', wk: '11', tag: 'Floyd–Warshall', s: ['graphs1', 'g-fw'], make() {
      const n = 4, set = new Set(), edges = []; let g = 0;
      while (edges.length < 6 && g++ < 100) { const u = ri(0, 3), v = ri(0, 3); if (u === v || set.has(u + '>' + v)) continue; set.add(u + '>' + v); edges.push([u, v, ri(1, 9)]); }
      const snaps = floydWarshall(n, edges), D = snaps[n].D; const pairs = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j && D[i][j] < Infinity) pairs.push([i, j]);
      if (!pairs.length) return GEN.find(x => x.id === 'g-floyd').make();
      const [i, j] = pick(pairs);
      return { q: `Directed edges: ${edgeTxt(edges)}. After Floyd–Warshall, dist[${L(i)}][${L(j)}] = ?`, ...num(D[i][j]), why: `Final row ${L(i)}: ${D[i].map((x, c) => `${L(c)}=${x === Infinity ? '∞' : x}`).join(', ')}.`, hint: 'Shortest path allowing any intermediates.' };
    } },
    // Week 12
    { id: 'g-mst', wk: '12', tag: 'MST weight', s: ['graphs2', 'h-kruskal'], make() {
      const n = ri(5, 6), edges = connectedRandom(n, 3, 1, 15, true), r = kruskal(n, edges);
      return { q: `Undirected weighted edges: ${edgeTxt(edges, true, '–')}. Total weight of the minimum spanning tree?`, ...num(r.w), why: `Kruskal: ${r.log.filter(x => x[1]).map(([e]) => `${L(e[0])}–${L(e[1])}(${e[2]})`).join(', ')}. Sum ${r.w}.`, hint: 'Sort edges, accept unless it joins the same tree.' };
    } },
    { id: 'g-krej', wk: '12', tag: 'Kruskal rejection', s: ['graphs2', 'h-kruskal'], make() {
      const n = 5, edges = connectedRandom(n, 3, 1, 15, true), r = kruskal(n, edges);
      let acc = 0, first = null; for (const [e, ok] of r.log) { if (ok) acc++; else { first = e; break; } if (acc === n - 1) break; }
      if (!first) return GEN.find(x => x.id === 'g-mst').make();
      const f = e => `${L(e[0])}–${L(e[1])} (${e[2]})`;
      return { q: `Kruskal on edges ${edgeTxt(edges, true, '–')}. Which edge is the FIRST one rejected?`, ...mcq(f(first), shuffle(edges.filter(e => e !== first)).map(f)), why: `Sorted: ${r.log.map(([e, ok]) => `${f(e)} ${ok ? '✓' : '✗'}`).join(', ')}.`, hint: 'Rejected = both ends already in the same tree.' };
    } },
    { id: 'g-flow', wk: '12', tag: 'Max flow', s: ['graphs2', 'h-ff'], make() {
      // nodes: 0 = s, 1..3 middle, 4 = t
      const edges = [[0, 1, ri(2, 9)], [0, 2, ri(2, 9)], [1, 3, ri(1, 9)], [2, 3, ri(1, 9)], [1, 4, ri(1, 9)], [3, 4, ri(2, 9)], [2, 1, ri(1, 5)]];
      const name = i => ['s', 'a', 'b', 'c', 't'][i];
      const r = maxflow(5, edges, 0, 4), cut = edges.filter(e => r.reach.includes(e[0]) && !r.reach.includes(e[1]));
      return { q: `Capacities: ${edges.map(e => `${name(e[0])}→${name(e[1])} ${e[2]}`).join(', ')}. Maximum flow from s to t?`, ...num(r.f), why: `Edmonds–Karp paths: ${r.paths.map(([p, b]) => `${p.map(name).join('→')} (+${b})`).join(', ')} = ${r.f}. Min cut {${r.reach.map(name).join(', ')}}: ${cut.map(e => `${name(e[0])}→${name(e[1])} ${e[2]}`).join(' + ')} = ${cut.reduce((s, e) => s + e[2], 0)}.`, hint: 'Find augmenting paths and push the bottleneck; or find the smallest cut.' };
    } },
    { id: 'g-assign', wk: '12', tag: 'Assignment (Hungarian)', s: ['graphs2', 'h-hung'], make() {
      const C = [...Array(3)].map(() => Array.from({ length: 3 }, () => ri(1, 9)));
      let best = Infinity, bp; for (const p of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) { const c = p.reduce((s, j, i) => s + C[i][j], 0); if (c < best) { best = c; bp = p; } }
      return { q: `Cost matrix (rows = workers, columns = jobs): ${C.map(r => '[' + r.join(' ') + ']').join(' ')}. Minimum total assignment cost?`, ...num(best), why: `Optimal: ${bp.map((j, i) => `W${i + 1}→J${j + 1} (${C[i][j]})`).join(', ')} = ${best}.`, hint: 'Row reduce, column reduce, cover zeros; or check all 6 assignments.' };
    } },
    { id: 'g-hred', wk: '12', tag: 'Hungarian reduction', s: ['graphs2', 'h-hung'], make() {
      const C = [...Array(3)].map(() => Array.from({ length: 3 }, () => ri(1, 9)));
      const rm = C.map(r => Math.min(...r)), A = C.map((r, i) => r.map(x => x - rm[i])), cm = [0, 1, 2].map(j => Math.min(...A.map(r => r[j]))), B = A.map(r => r.map((x, j) => x - cm[j]));
      const zeros = B.flat().filter(x => x === 0).length;
      return { q: `Hungarian: matrix ${C.map(r => '[' + r.join(' ') + ']').join(' ')}. After subtracting row minima then column minima, how many zeros are there?`, ...num(zeros), why: `Row minima ${rm.join(', ')} → ${A.map(r => '[' + r.join(' ') + ']').join(' ')}. Column minima ${cm.join(', ')} → ${B.map(r => '[' + r.join(' ') + ']').join(' ')}.`, hint: 'Row step first, then columns of the new matrix.' };
    } },
    { id: 'g-bip', wk: '12', tag: 'Bipartite check', s: ['graphs2', 'h-bip'], make() {
      const n = 6, edges = connectedRandom(n, ri(0, 3), 1, 1); const adj = [...Array(n)].map(() => []); edges.forEach(([u, v]) => { adj[u].push(v); adj[v].push(u); });
      const col = Array(n).fill(-1); col[0] = 0; const q = [0]; let ok = true; while (q.length) { const u = q.shift(); for (const v of adj[u]) { if (col[v] < 0) { col[v] = 1 - col[u]; q.push(v); } else if (col[v] === col[u]) ok = false; } }
      return { q: `Undirected edges: ${edgeTxt(edges, false, '–')}. This graph is bipartite.`, type: 'tf', o: TF, a: ok ? 0 : 1, why: ok ? `2-colouring works: red {${[...Array(n).keys()].filter(i => !col[i]).map(L).join(', ')}}, blue {${[...Array(n).keys()].filter(i => col[i]).map(L).join(', ')}}.` : 'BFS 2-colouring finds an edge between two same-coloured vertices (an odd cycle).', hint: 'BFS-colour alternately; look for a clash.' };
    } },
    { id: 'g-cycle', wk: '12', tag: 'Trees and cycles', s: ['graphs2', 'h-tree'], make() {
      const n = ri(5, 40), m = pick([n - 2, n - 1, n, n + 1]);
      const conn = m >= n - 1;
      return { q: `A connected undirected graph has ${n} vertices and ${m} edges. It must contain a cycle.`, ...(m < n - 1 ? { q: `An undirected graph has ${n} vertices and ${m} edges. It can be connected.`, type: 'tf', o: TF, a: 1, why: `Connected needs at least n − 1 = ${n - 1} edges.` } : { type: 'tf', o: TF, a: m >= n ? 0 : 1, why: m >= n ? `A tree has n − 1 = ${n - 1} edges; ${m} > ${n - 1} forces a cycle.` : `${m} = n − 1: it is a tree, so no cycle.` }), hint: 'Tree ⇔ connected with n − 1 edges.' , _c: conn };
    } },
  ];
  const GENBY = Object.fromEntries(GEN.map(g => [g.id, g]));

  /* ---------- instances ---------- */
  BANK.forEach((b, i) => { b.id = 'b' + i; b.type = b.o === TF ? 'tf' : 'mcq'; });
  const BANKBY = Object.fromEntries(BANK.map(b => [b.id, b]));
  function instance(id) {
    if (BANKBY[id]) { const b = BANKBY[id]; return { id, wk: b.wk, kind: b.k, tag: b.tag || (b.k === 'calc' ? 'Calculation' : 'Concept'), q: b.q, o: b.o, a: b.a, type: b.type, why: b.w, hint: b.h || '', s: b.s || [WK[b.wk].view, ''] }; }
    const g = GENBY[id]; const x = g.make(); delete x._c;
    return { id, wk: g.wk, kind: 'calc', tag: g.tag, s: g.s, gen: true, ...x };
  }

  /* ---------- session ---------- */
  const DEF = { mode: 'guided', weeks: ['F', '8', '9', '10', '11', '12'], mix: 50, count: 20, source: 'all' };
  let cfg = Object.assign({}, DEF, store.get('pcfg', {}));
  let S = store.get('psession', null); // {mode, items:[inst], ans:[], checked:[], idx, endless, deadline, done}
  const stats = store.get('pstats', {}); // id -> {seen, right, last}
  const saveS = () => store.set('psession', S), saveStats = () => store.set('pstats', stats);

  function poolFor(weeks, source) {
    const ok = id => { const st = stats[id]; if (source === 'unseen') return !st; if (source === 'missed') return st && st.last === false; return true; };
    const concept = BANK.filter(b => weeks.includes(b.wk) && b.k !== 'calc' && ok(b.id)).map(b => b.id);
    const calc = BANK.filter(b => weeks.includes(b.wk) && b.k === 'calc' && ok(b.id)).map(b => b.id).concat(GEN.filter(g => weeks.includes(g.wk) && (source !== 'missed' || ok(g.id))).map(g => g.id));
    return { concept, calc };
  }
  function drawIds(n, weeks, mix, source, avoid) {
    const { concept, calc } = poolFor(weeks, source);
    const out = [], usedBank = new Set(avoid || []);
    const wantCalc = Math.round(n * mix / 100);
    const byWeek = (ids) => { const m = {}; ids.forEach(id => { const w = (BANKBY[id] || GENBY[id]).wk; (m[w] = m[w] || []).push(id); }); return m; };
    const takeFrom = (ids, k, allowRepeat) => {
      const m = byWeek(ids), ws = shuffle(Object.keys(m)); Object.keys(m).forEach(w => (m[w] = shuffle(m[w])));
      let i = 0, guard = 0;
      while (k > 0 && ws.length && guard++ < 5000) {
        const w = ws[i % ws.length], list = m[w];
        const id = list.find(x => GENBY[x] || !usedBank.has(x));
        if (id === undefined) { ws.splice(i % ws.length, 1); continue; }
        if (BANKBY[id]) usedBank.add(id); else if (!allowRepeat) list.splice(list.indexOf(id), 1);
        if (GENBY[id]) { list.push(list.splice(list.indexOf(id), 1)[0]); }
        out.push(id); k--; i++;
      }
      return k;
    };
    let leftCalc = takeFrom(calc, wantCalc, true);
    let leftCon = takeFrom(concept, n - wantCalc + leftCalc, false);
    if (leftCon > 0) takeFrom(calc, leftCon, true);
    return shuffle(out);
  }
  function start(ids, mode, endless) {
    const items = ids.map(instance);
    S = { mode, items, ans: items.map(() => null), checked: items.map(() => false), idx: 0, endless: !!endless, deadline: mode === 'exam' ? Date.now() + 50 * 60 * 1000 : null, done: false, hint: {} };
    saveS(); render();
  }

  /* ---------- rendering ---------- */
  const root = () => $('#prRoot');
  function render() { if (!S || S.done && S.reviewed === undefined && false) return renderSetup(); if (!S) return renderSetup(); if (S.done) return renderResults(); renderQ(); }

  function renderSetup() {
    const { concept, calc } = poolFor(cfg.weeks, cfg.source);
    const seen = Object.keys(stats).length, right = Object.values(stats).filter(s => s.last).length;
    const missed = Object.values(stats).filter(s => s.last === false).length;
    root().innerHTML = `
      <div class="pr-setup">
        <div class="pr-col">
          <div class="pr-block"><div class="pr-h"><span>Choose your session</span><span class="pr-step">01 / MODE</span></div>
            <div class="pr-modes">
              <button type="button" class="pr-mode${cfg.mode === 'guided' ? ' on' : ''}" data-mode="guided"><b>Guided practice</b><span>Untimed. Check each answer, see the working, hints and the lesson link.</span><em>Learn as you go</em></button>
              <button type="button" class="pr-mode${cfg.mode === 'exam' ? ' on' : ''}" data-mode="exam"><b>Exam rehearsal</b><span>25 questions, 50 minutes. No feedback until you finish.</span><em>Timed</em></button>
              <button type="button" class="pr-mode${cfg.mode === 'endless' ? ' on' : ''}" data-mode="endless"><b>Endless drill</b><span>Never runs out. Calculation questions get fresh numbers every time.</span><em>Spam mode</em></button>
            </div></div>
          <div class="pr-block"><div class="pr-h"><span>Pick your weeks</span><button type="button" class="pr-link" id="prAll">${cfg.weeks.length === WEEKS.length ? 'Clear all' : 'Select all'}</button></div>
            <div class="pr-weeks">${WEEKS.map(w => { const nb = BANK.filter(b => b.wk === w.id).length, ng = GEN.filter(g => g.wk === w.id).length; return `<label class="pr-week${cfg.weeks.includes(w.id) ? ' on' : ''}"><input type="checkbox" data-wk="${w.id}"${cfg.weeks.includes(w.id) ? ' checked' : ''}><span><b>${esc(w.label)}</b><small>${esc(w.sub)}</small></span><span class="pr-count">${nb} Qs · ${ng} generators</span></label>`; }).join('')}</div>
            <p class="note">Generators make a new question with fresh numbers every time, so they never run out.</p></div>
          <div class="pr-block"><div class="pr-h"><span>Question focus</span></div>
            <div class="pr-seg" id="prFocus">${[['Concepts', 15], ['Balanced', 50], ['Calculations', 85]].map(([l, v]) => `<button type="button" data-mix="${v}" class="${cfg.mix === v ? 'on' : ''}">${l}</button>`).join('')}</div>
            <label class="pr-range" for="prMix">Calculation share <b id="prMixV">${cfg.mix}%</b><input type="range" id="prMix" min="0" max="100" step="5" value="${cfg.mix}"></label>
            <p class="note">Calculations: traces, DP values, distances, flows. Concepts: definitions, complexities, T/F traps.</p></div>
          <div class="pr-block"><div class="pr-h"><span>Questions</span></div>
            <div class="pr-seg" id="prCount">${[10, 20, 40, 80].map(v => `<button type="button" data-count="${v}" class="${cfg.count === v ? 'on' : ''}">${v}</button>`).join('')}</div>
            <div class="pr-h" style="margin-top:12px"><span>Source</span></div>
            <div class="pr-seg" id="prSrc">${[['all', 'Everything'], ['unseen', 'Not seen yet'], ['missed', `My mistakes (${missed})`]].map(([v, l]) => `<button type="button" data-src="${v}" class="${cfg.source === v ? 'on' : ''}">${l}</button>`).join('')}</div>
          </div>
          <div class="pr-go"><div><b>${cfg.mode === 'exam' ? '25 questions · 50 min' : cfg.mode === 'endless' ? 'Endless' : cfg.count + ' questions'}</b><span class="note"> · pool: ${concept.length} concept + ${calc.length} calculation${cfg.source === 'missed' ? '' : ' (generators repeat with new numbers)'}</span></div>
            <button type="button" class="btn" id="prStart"${!cfg.weeks.length || !(concept.length + calc.length) ? ' disabled' : ''}>Start ${cfg.mode === 'exam' ? 'rehearsal' : 'practice'} ↳</button></div>
        </div>
        <aside class="pr-side">
          <div class="eyebrow">Test 2 · the real thing</div>
          <p class="pr-date">Tue 1 Dec 2026</p><p class="note">10:00–11:50 or 12:00–13:50 · E2-08-14</p>
          <ul class="pr-list"><li>SIT card</li><li>One A4 cheat sheet, both sides, handwritten or printed (handed in)</li><li>Calculator allowed, not needed</li><li>Closed book: MCQ, T/F, short answer</li><li>More than 15 min late = absent</li></ul>
          <div class="pr-stat"><div><b>${seen}</b><span>questions answered</span></div><div><b>${seen ? Math.round(100 * right / seen) : 0}%</b><span>right on last try</span></div><div><b>${missed}</b><span>to retry</span></div></div>
          ${seen ? '<button type="button" class="pr-link" id="prWipe">Reset my progress</button>' : ''}
          <p class="note">Fixed questions follow your week 8–12 slides and the revision deck. Generated questions are computed by the same code the labs use, so their answers are exact. Progress is saved in this browser only.</p>
        </aside>
      </div>`;
    root().querySelectorAll('[data-mode]').forEach(b => b.onclick = () => { cfg.mode = b.dataset.mode; saveCfg(); });
    root().querySelectorAll('[data-wk]').forEach(c => c.onchange = () => { cfg.weeks = WEEKS.map(w => w.id).filter(id => root().querySelector(`[data-wk="${id}"]`).checked); saveCfg(); });
    $('#prAll').onclick = () => { cfg.weeks = cfg.weeks.length === WEEKS.length ? [] : WEEKS.map(w => w.id); saveCfg(); };
    root().querySelectorAll('[data-mix]').forEach(b => b.onclick = () => { cfg.mix = +b.dataset.mix; saveCfg(); });
    $('#prMix').oninput = e => { $('#prMixV').textContent = e.target.value + '%'; };
    $('#prMix').onchange = e => { cfg.mix = +e.target.value; saveCfg(); };
    root().querySelectorAll('[data-count]').forEach(b => b.onclick = () => { cfg.count = +b.dataset.count; saveCfg(); });
    root().querySelectorAll('[data-src]').forEach(b => b.onclick = () => { cfg.source = b.dataset.src; saveCfg(); });
    const wipe = $('#prWipe'); if (wipe) wipe.onclick = () => { if (wipe.dataset.sure) { Object.keys(stats).forEach(k => delete stats[k]); saveStats(); renderSetup(); } else { wipe.dataset.sure = 1; wipe.textContent = 'Click again to confirm reset'; } };
    $('#prStart').onclick = () => {
      if (cfg.mode === 'exam') start(drawIds(25, cfg.weeks, cfg.mix, cfg.source), 'exam');
      else if (cfg.mode === 'endless') start(drawIds(5, cfg.weeks, cfg.mix, cfg.source), 'guided', true);
      else start(drawIds(cfg.count, cfg.weeks, cfg.mix, cfg.source), 'guided');
    };
  }
  function saveCfg() { store.set('pcfg', cfg); renderSetup(); }

  let timerId = null;
  function renderQ() {
    clearInterval(timerId);
    if (S.endless && S.idx >= S.items.length - 2) { const more = drawIds(5, cfg.weeks, cfg.mix, cfg.source, S.items.filter(x => !x.gen).map(x => x.id)); more.forEach(id => { S.items.push(instance(id)); S.ans.push(null); S.checked.push(false); }); saveS(); }
    const i = S.idx, it = S.items[i], exam = S.mode === 'exam', chk = S.checked[i], ans = S.ans[i];
    const right = chk && isRight(it, ans);
    const total = S.endless ? '∞' : S.items.length;
    const wk = WK[it.wk];
    let body = '';
    if (it.type === 'num') {
      body = `<div class="pr-num"><label for="prIn">Your answer</label><input id="prIn" type="text" inputmode="numeric" autocomplete="off" value="${ans === null ? '' : esc(ans)}"${chk ? ' disabled' : ''} placeholder="Type a number"></div>`;
    } else {
      body = `<div class="pr-opts" role="radiogroup">${it.o.map((o, k) => {
        let cls = 'pr-opt'; if (ans === k) cls += ' sel'; if (chk) { if (k === it.a) cls += ' right'; else if (k === ans) cls += ' wrong'; }
        return `<button type="button" class="${cls}" data-k="${k}"${chk ? ' disabled' : ''} role="radio" aria-checked="${ans === k}"><span class="pr-key">${it.type === 'tf' ? (k ? 'F' : 'T') : 'ABCD'[k]}</span><span>${esc(o)}</span></button>`;
      }).join('')}</div>`;
    }
    const fb = chk && !exam ? `<div class="pr-fb ${right ? 'ok' : 'no'}"><b>${right ? 'Correct.' : 'Not quite. Here is the working.'}</b>${right ? '' : `<p>Correct answer: <b>${esc(it.type === 'num' ? it.a : it.o[it.a])}</b></p>`}<p>${esc(it.why || '')}</p><p class="note">Source: ${esc(wk.label)}${it.s && it.s[1] ? ' · <a href="#' + it.s[0] + '" data-open="' + it.s[0] + '|' + it.s[1] + '">open lesson section</a>' : ''}</p></div>` : '';
    const dots = S.endless ? '' : `<div class="pr-dots">${S.items.map((x, k) => `<button type="button" class="pr-dot${k === i ? ' cur' : ''}${S.checked[k] && !exam ? (isRight(x, S.ans[k]) ? ' ok' : ' no') : S.ans[k] !== null ? ' ans' : ''}" data-go="${k}" aria-label="Question ${k + 1}"></button>`).join('')}</div>`;
    const sessionRight = S.items.reduce((s, x, k) => s + (S.checked[k] && isRight(x, S.ans[k]) ? 1 : 0), 0), sessionChecked = S.checked.filter(Boolean).length;
    root().innerHTML = `
      <div class="pr-top"><div><div class="eyebrow">${exam ? 'Exam rehearsal' : S.endless ? 'Endless drill' : 'Guided practice'}</div><span class="note">${exam ? 'Answers saved; feedback at the end' : 'Check each answer, then move on'}</span></div>
        <div class="pr-top-r">${exam ? '<span class="pr-timer" id="prTimer"></span>' : `<span class="pill">${sessionRight}/${sessionChecked} right</span>`}<button type="button" class="pr-link" id="prEnd">${exam ? 'Finish & see results' : 'End session'}</button></div></div>
      <div class="pr-main">
        <div class="pr-rail"><div class="pr-big">${String(i + 1).padStart(2, '0')}<small> / ${total}</small></div>
          <div class="eyebrow">${esc(wk.label.split('·')[0].trim())}</div><h3>${esc(wk.label.split('·')[1] ? wk.label.split('·')[1].trim() : wk.label)}</h3><p class="note">${esc(it.tag)}</p>${dots}</div>
        <div class="pr-card">
          <div class="pr-tags"><span class="pill">${it.type === 'num' ? 'Numeric' : it.type === 'tf' ? 'True / False' : 'Multiple choice'}</span><span class="pill">${it.kind === 'calc' ? 'Calculation' : 'Concept'}</span>${it.gen ? '<span class="pill star">fresh numbers</span>' : ''}</div>
          <h2 class="pr-q">${esc(it.q)}</h2>
          ${it.code ? `<pre><code>${esc(it.code)}</code></pre>` : ''}
          ${body}
          <div class="pr-help">${!exam && it.hint ? `<button type="button" class="btn ghost" id="prHint">Need a hint?</button>` : ''}${!exam && it.s && it.s[1] ? `<button type="button" class="btn ghost" data-open="${it.s[0]}|${it.s[1]}">Show the lesson</button>` : ''}</div>
          ${S.hint && S.hint[i] && !chk ? `<div class="pr-hint">${esc(it.hint)}</div>` : ''}
          ${fb}
          <div class="pr-nav"><button type="button" class="btn ghost" id="prBack"${i === 0 ? ' disabled' : ''}>Back</button>
            ${exam ? '' : `<button type="button" class="btn" id="prCheck"${chk || ans === null || ans === '' ? ' disabled' : ''}>Check answer</button>`}
            <button type="button" class="btn ${exam || chk ? '' : 'ghost'}" id="prNext">${!S.endless && i === S.items.length - 1 ? 'Finish' : 'Next question'}</button></div>
          <p class="note">Keys: ${it.type === 'num' ? 'type, then Enter' : '1–4 or A–D / T–F to choose, Enter'} to check, Enter again for next.</p>
        </div>
      </div>`;
    // events
    root().querySelectorAll('.pr-opt').forEach(b => b.onclick = () => { S.ans[i] = +b.dataset.k; saveS(); renderQ(); });
    const inp = $('#prIn'); if (inp) { inp.oninput = () => { S.ans[i] = inp.value.trim() === '' ? null : inp.value.trim(); saveS(); const c = $('#prCheck'); if (c) c.disabled = S.ans[i] === null; }; if (!chk) inp.focus(); }
    root().querySelectorAll('[data-go]').forEach(b => b.onclick = () => { S.idx = +b.dataset.go; saveS(); renderQ(); });
    root().querySelectorAll('[data-open]').forEach(b => b.onclick = e => { e.preventDefault(); const [v, id] = b.dataset.open.split('|'); location.hash = v; setTimeout(() => { const t = document.getElementById(id); if (t) t.scrollIntoView({ block: 'start' }); }, 60); });
    const h = $('#prHint'); if (h) h.onclick = () => { S.hint = S.hint || {}; S.hint[i] = true; saveS(); renderQ(); };
    $('#prBack').onclick = () => { S.idx--; saveS(); renderQ(); };
    const c = $('#prCheck'); if (c) c.onclick = check;
    $('#prNext').onclick = next;
    $('#prEnd').onclick = finish;
    if (exam) { const tick = () => { const left = Math.max(0, S.deadline - Date.now()); const el = $('#prTimer'); if (!el) return clearInterval(timerId); el.textContent = `${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')} left`; if (!left) finish(); }; tick(); timerId = setInterval(tick, 1000); }
  }
  function isRight(it, ans) {
    if (ans === null || ans === undefined) return false;
    if (it.type === 'num') { const v = Number(String(ans).replace(/[,\s]/g, '').replace('−', '-')); return !isNaN(v) && v === Number(it.a); }
    return ans === it.a;
  }
  function record(it, ok) { const st = stats[it.id] || (stats[it.id] = { seen: 0, right: 0 }); st.seen++; if (ok) st.right++; st.last = ok; saveStats(); }
  function check() { const i = S.idx, it = S.items[i]; if (S.checked[i] || S.ans[i] === null) return; S.checked[i] = true; record(it, isRight(it, S.ans[i])); saveS(); renderQ(); }
  function next() { if (!S.endless && S.idx === S.items.length - 1) return finish(); S.idx++; saveS(); renderQ(); }
  function finish() {
    clearInterval(timerId);
    if (S.mode === 'exam') S.items.forEach((it, k) => { if (!S.checked[k]) { S.checked[k] = true; record(it, isRight(it, S.ans[k])); } });
    S.done = true; saveS(); renderResults();
  }
  function renderResults() {
    const rows = S.items.map((it, k) => ({ it, k, chk: S.checked[k], ok: S.checked[k] && isRight(it, S.ans[k]) })).filter(r => r.chk);
    const right = rows.filter(r => r.ok).length;
    const per = WEEKS.map(w => { const rs = rows.filter(r => r.it.wk === w.id); return { w, n: rs.length, ok: rs.filter(r => r.ok).length }; }).filter(x => x.n);
    const missed = rows.filter(r => !r.ok);
    root().innerHTML = `
      <div class="pr-res">
        <div class="eyebrow">Session results</div>
        <h1>${right} / ${rows.length} correct${rows.length ? ` · ${Math.round(100 * right / rows.length)}%` : ''}</h1>
        <div class="pr-bars">${per.map(p => `<div class="pr-bar"><span>${esc(p.w.label)}</span><div class="pr-track"><i style="width:${Math.round(100 * p.ok / p.n)}%"></i></div><b>${p.ok}/${p.n}</b></div>`).join('')}</div>
        <div class="stepbar"><button type="button" class="btn" id="prAgain">New session</button>${missed.length ? `<button type="button" class="btn ghost" id="prRetry">Retry the ${missed.length} I missed</button>` : ''}</div>
        <h2>Review</h2>
        ${rows.map(r => `<details class="sol"${r.ok ? '' : ' open'}><summary>${r.ok ? '✓' : '✗'} ${esc(r.it.q.length > 110 ? r.it.q.slice(0, 110) + '…' : r.it.q)}</summary><div class="reveal">
          <p>${esc(r.it.q)}</p>${r.it.code ? `<pre><code>${esc(r.it.code)}</code></pre>` : ''}
          <p>Your answer: <b>${esc(S.ans[r.k] === null ? '(blank)' : r.it.type === 'num' ? S.ans[r.k] : r.it.o[S.ans[r.k]])}</b> · Correct: <b>${esc(r.it.type === 'num' ? r.it.a : r.it.o[r.it.a])}</b></p>
          <p>${esc(r.it.why || '')}</p><p class="note">${esc(WK[r.it.wk].label)} · ${esc(r.it.tag)}${r.it.s && r.it.s[1] ? ` · <a href="#${r.it.s[0]}" data-open="${r.it.s[0]}|${r.it.s[1]}">open lesson section</a>` : ''}</p></div></details>`).join('')}
      </div>`;
    $('#prAgain').onclick = () => { S = null; saveS(); renderSetup(); };
    const rt = $('#prRetry'); if (rt) rt.onclick = () => start(missed.map(r => r.it.id), 'guided');
    root().querySelectorAll('[data-open]').forEach(b => b.onclick = e => { e.preventDefault(); const [v, id] = b.dataset.open.split('|'); location.hash = v; setTimeout(() => { const t = document.getElementById(id); if (t) t.scrollIntoView({ block: 'start' }); }, 60); });
  }

  document.addEventListener('keydown', e => {
    const view = $('[data-view="practice"]'); if (!view || view.hidden || !S || S.done) return;
    const it = S.items[S.idx]; if (!it) return;
    if (e.target.matches('input[type=range], select, textarea')) return;
    if (e.key === 'Enter') { e.preventDefault(); if (S.mode !== 'exam' && !S.checked[S.idx] && S.ans[S.idx] !== null) check(); else next(); return; }
    if (e.target.matches('input')) return;
    if (S.checked[S.idx] || it.type === 'num') return;
    const k = e.key.toLowerCase(); let idx = -1;
    if (it.type === 'tf') idx = k === 't' || k === '1' ? 0 : k === 'f' || k === '2' ? 1 : -1;
    else idx = '1234'.indexOf(k) >= 0 ? '1234'.indexOf(k) : 'abcd'.indexOf(k);
    if (idx >= 0 && idx < it.o.length) { S.ans[S.idx] = idx; saveS(); renderQ(); }
  });

  window.practiceInit = function () { render(); };
  window.__practice = { BANK, GEN, instance, drawIds };
})();
