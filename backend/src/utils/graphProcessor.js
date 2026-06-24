/**
 * Graph Processing utility for Chitkara Full Stack Engineering Challenge.
 */

function processGraph(data) {
  const invalid_entries = [];
  const duplicate_edges = [];
  const seen_edges = new Set();
  
  // Graph representations
  const parent = {}; // child -> parent
  const children = {}; // parent -> list of children
  const all_nodes = new Set();

  if (!Array.isArray(data)) {
    return {
      hierarchies: [],
      invalid_entries: [],
      duplicate_edges: [],
      summary: {
        total_trees: 0,
        total_cycles: 0,
        largest_tree_root: ""
      }
    };
  }

  // 1. Validation, Duplicate Detection, and Parent Assignment
  for (const entry of data) {
    if (typeof entry !== 'string') {
      invalid_entries.push(String(entry));
      continue;
    }

    const trimmed = entry.trim();

    // Validate format: X->Y where X and Y are single uppercase letters, X != Y
    const formatMatch = trimmed.match(/^([A-Z])->([A-Z])$/);
    if (!formatMatch) {
      invalid_entries.push(trimmed);
      continue;
    }

    const [, u, v] = formatMatch;
    if (u === v) {
      // Self loop is invalid (e.g. A->A)
      invalid_entries.push(trimmed);
      continue;
    }

    const edgeKey = `${u}->${v}`;

    // Duplicate check
    if (seen_edges.has(edgeKey)) {
      if (!duplicate_edges.includes(edgeKey)) {
        duplicate_edges.push(edgeKey);
      }
      continue;
    }
    seen_edges.add(edgeKey);

    // Multi-parent check (First parent wins)
    if (parent[v]) {
      // Ignore subsequent parent relationships silently
      continue;
    }

    // Accept edge
    parent[v] = u;
    if (!children[u]) {
      children[u] = [];
    }
    children[u].push(v);
    all_nodes.add(u);
    all_nodes.add(v);
  }

  // Helper to build a tree recursively
  function getTreeForNode(node) {
    const nodeChildren = children[node] || [];
    const sortedChildren = [...nodeChildren].sort();
    const result = {};
    for (const child of sortedChildren) {
      result[child] = getTreeForNode(child);
    }
    return result;
  }

  // Helper to calculate depth (longest root-to-leaf path)
  function getDepth(node) {
    const nodeChildren = children[node] || [];
    if (nodeChildren.length === 0) {
      return 1;
    }
    let maxChildDepth = 0;
    for (const child of nodeChildren) {
      maxChildDepth = Math.max(maxChildDepth, getDepth(child));
    }
    return 1 + maxChildDepth;
  }

  // 2. Build Trees (starting from nodes that have no parent)
  const tree_roots = Array.from(all_nodes).filter(node => !parent[node]).sort();
  const hierarchies = [];
  const visited_in_trees = new Set();

  // Helper to collect all nodes reachable from a node
  function collectReachableNodes(node, visitedSet) {
    visitedSet.add(node);
    const nodeChildren = children[node] || [];
    for (const child of nodeChildren) {
      if (!visitedSet.has(child)) {
        collectReachableNodes(child, visitedSet);
      }
    }
  }

  for (const root of tree_roots) {
    const depth = getDepth(root);
    hierarchies.push({
      root: root,
      depth: depth,
      tree: { [root]: getTreeForNode(root) }
    });
    // Mark these nodes as visited in trees
    collectReachableNodes(root, visited_in_trees);
  }

  // 3. Cycle Detection (nodes not visited in any tree are part of cycles)
  const cyclic_nodes_pool = new Set(
    Array.from(all_nodes).filter(node => !visited_in_trees.has(node))
  );

  // Group cyclic nodes into components using undirected BFS/DFS
  const cyclic_components = [];
  const processed_cyclic_nodes = new Set();

  for (const node of cyclic_nodes_pool) {
    if (processed_cyclic_nodes.has(node)) continue;

    // BFS/DFS to find all connected nodes in the component within the pool
    const component = [];
    const queue = [node];
    const visited_in_component = new Set([node]);

    while (queue.length > 0) {
      const curr = queue.shift();
      component.push(curr);

      // Neighbors in the undirected version
      const neighbors = new Set();
      // Parent connection
      if (parent[curr] && cyclic_nodes_pool.has(parent[curr])) {
        neighbors.add(parent[curr]);
      }
      // Children connections
      const currChildren = children[curr] || [];
      for (const child of currChildren) {
        if (cyclic_nodes_pool.has(child)) {
          neighbors.add(child);
        }
      }

      for (const n of neighbors) {
        if (!visited_in_component.has(n)) {
          visited_in_component.add(n);
          queue.push(n);
        }
      }
    }

    // Add component nodes to processed
    for (const n of component) {
      processed_cyclic_nodes.add(n);
    }
    cyclic_components.push(component);
  }

  // Process each cyclic component
  for (const component of cyclic_components) {
    // Sort to find the lexicographically smallest node
    component.sort();
    const cyclic_root = component[0];

    hierarchies.push({
      root: cyclic_root,
      tree: {},
      has_cycle: true
    });
  }

  // Sort hierarchies lexicographically by their root name
  hierarchies.sort((a, b) => a.root.localeCompare(b.root));

  // 4. Summary Calculation
  const total_trees = tree_roots.length;
  const total_cycles = cyclic_components.length;

  let largest_tree_root = "";
  let max_depth = -1;

  // Non-cyclic trees only for largest_tree_root
  const trees_only = hierarchies.filter(h => !h.has_cycle);
  for (const tree of trees_only) {
    if (tree.depth > max_depth) {
      max_depth = tree.depth;
      largest_tree_root = tree.root;
    } else if (tree.depth === max_depth) {
      // Tie breaker: lexicographically smaller root wins
      if (tree.root < largest_tree_root) {
        largest_tree_root = tree.root;
      }
    }
  }

  return {
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary: {
      total_trees,
      total_cycles,
      largest_tree_root: largest_tree_root || null
    }
  };
}

module.exports = { processGraph };
