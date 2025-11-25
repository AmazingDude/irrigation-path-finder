/**
 * Dijkstra's Algorithm to find shortest path in a weighted graph
 * @param {number[][]} adjacencyMatrix - The graph represented as adjacency matrix
 * @param {number} source - Starting node index
 * @param {number} target - Target node index
 * @returns {Object} - Contains path array and distance
 */
export function dijkstra(adjacencyMatrix, source, target) {
  const n = adjacencyMatrix.length;
  const distances = new Array(n).fill(Infinity);
  const visited = new Array(n).fill(false);
  const previous = new Array(n).fill(null);
  
  distances[source] = 0;

  for (let i = 0; i < n; i++) {
    // Find unvisited node with minimum distance
    let minDistance = Infinity;
    let currentNode = -1;
    
    for (let j = 0; j < n; j++) {
      if (!visited[j] && distances[j] < minDistance) {
        minDistance = distances[j];
        currentNode = j;
      }
    }

    if (currentNode === -1) break; // No more reachable nodes
    
    visited[currentNode] = true;

    // Update distances to neighbors
    for (let neighbor = 0; neighbor < n; neighbor++) {
      const weight = adjacencyMatrix[currentNode][neighbor];
      
      if (weight > 0 && !visited[neighbor]) {
        const newDistance = distances[currentNode] + weight;
        
        if (newDistance < distances[neighbor]) {
          distances[neighbor] = newDistance;
          previous[neighbor] = currentNode;
        }
      }
    }
  }

  // Reconstruct path
  const path = [];
  let current = target;
  
  if (distances[target] === Infinity) {
    return { path: [], distance: Infinity, found: false };
  }
  
  while (current !== null) {
    path.unshift(current);
    current = previous[current];
  }

  return {
    path,
    distance: distances[target],
    found: true
  };
}

/**
 * Parse adjacency matrix from text content
 * @param {string} text - Text content from file
 * @returns {number[][]} - Adjacency matrix
 */
export function parseAdjacencyMatrix(text) {
  const lines = text.trim().split('\n');
  const matrix = lines.map(line => 
    line.trim().split(/\s+/).map(Number)
  );
  
  // Validate square matrix
  const n = matrix.length;
  for (let row of matrix) {
    if (row.length !== n) {
      throw new Error('Invalid matrix: must be square');
    }
  }
  
  return matrix;
}
