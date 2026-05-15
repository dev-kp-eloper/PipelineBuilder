/**
 * Utility functions for pipeline graph analysis and validation
 */

/**
 * Extract unique node IDs from nodes array
 * @param {Array} nodes - Array of node objects
 * @returns {Array} Array of unique node IDs
 */
function extractNodeIds(nodes) {
  const ids = new Set();
  if (Array.isArray(nodes)) {
    nodes.forEach((node) => {
      if (node && typeof node.id === 'string') {
        ids.add(node.id);
      }
    });
  }
  return Array.from(ids);
}

/**
 * Kahn's algorithm for DAG (Directed Acyclic Graph) detection
 * Returns true if the graph is a DAG, false if it contains a cycle
 * @param {Array} nodes - Array of node objects with 'id' property
 * @param {Array} edges - Array of edge objects with 'source' and 'target' properties
 * @returns {boolean} True if it's a valid DAG, false otherwise
 */
function isDAGKahn(nodes, edges) {
  const nodeIds = extractNodeIds(nodes);
  const allNodes = new Set(nodeIds);

  // Build adjacency list and in-degree map
  const adjacency = {};
  const inDegree = {};

  // Initialize nodes from nodes array
  allNodes.forEach((nodeId) => {
    adjacency[nodeId] = [];
    inDegree[nodeId] = 0;
  });

  // Process edges
  if (Array.isArray(edges)) {
    edges.forEach((edge) => {
      const source = edge?.source;
      const target = edge?.target;

      // Validate edge has string source and target
      if (typeof source === 'string' && typeof target === 'string') {
        // Handle cases where edge refers to node IDs not in the official nodes array
        if (!allNodes.has(source)) {
          adjacency[source] = [];
          inDegree[source] = 0;
          allNodes.add(source);
        }
        if (!allNodes.has(target)) {
          adjacency[target] = [];
          inDegree[target] = 0;
          allNodes.add(target);
        }

        // Add edge to adjacency list
        adjacency[source].push(target);
        inDegree[target] = (inDegree[target] || 0) + 1;
      }
    });
  }

  // Kahn's algorithm: find all nodes with in-degree 0
  const queue = [];
  allNodes.forEach((nodeId) => {
    if (inDegree[nodeId] === 0) {
      queue.push(nodeId);
    }
  });

  let visited = 0;

  // Process queue
  while (queue.length > 0) {
    const current = queue.shift();
    visited += 1;

    // For each neighbor of current node
    if (adjacency[current]) {
      adjacency[current].forEach((next) => {
        inDegree[next] -= 1;
        if (inDegree[next] === 0) {
          queue.push(next);
        }
      });
    }
  }

  // If all nodes were visited, it's a DAG; otherwise, there's a cycle
  return visited === allNodes.size;
}

module.exports = {
  extractNodeIds,
  isDAGKahn,
};
