/**
 * Dijkstra's Algorithm with step-by-step tracking
 */
export function dijkstraWithSteps(adjacencyMatrix, source, target) {
  const n = adjacencyMatrix.length;
  const distances = new Array(n).fill(Infinity);
  const visited = new Array(n).fill(false);
  const previous = new Array(n).fill(null);
  const steps = [];
  
  distances[source] = 0;

  for (let i = 0; i < n; i++) {
    let minDistance = Infinity;
    let currentNode = -1;
    
    for (let j = 0; j < n; j++) {
      if (!visited[j] && distances[j] < minDistance) {
        minDistance = distances[j];
        currentNode = j;
      }
    }

    if (currentNode === -1) break;
    
    visited[currentNode] = true;
    steps.push({
      type: 'visit',
      node: currentNode,
      distance: distances[currentNode],
      visited: [...visited],
      distances: [...distances]
    });

    for (let neighbor = 0; neighbor < n; neighbor++) {
      const weight = adjacencyMatrix[currentNode][neighbor];
      
      if (weight > 0 && !visited[neighbor]) {
        const newDistance = distances[currentNode] + weight;
        
        if (newDistance < distances[neighbor]) {
          distances[neighbor] = newDistance;
          previous[neighbor] = currentNode;
          steps.push({
            type: 'update',
            node: neighbor,
            from: currentNode,
            distance: newDistance,
            visited: [...visited],
            distances: [...distances]
          });
        }
      }
    }
  }

  const path = [];
  let current = target;
  
  if (distances[target] === Infinity) {
    return { path: [], distance: Infinity, found: false, steps };
  }
  
  while (current !== null) {
    path.unshift(current);
    current = previous[current];
  }

  return { path, distance: distances[target], found: true, steps };
}

/**
 * BFS Algorithm for shortest path (unweighted)
 */
export function bfs(adjacencyMatrix, source, target) {
  const n = adjacencyMatrix.length;
  const visited = new Array(n).fill(false);
  const previous = new Array(n).fill(null);
  const queue = [source];
  
  visited[source] = true;

  while (queue.length > 0) {
    const current = queue.shift();
    
    if (current === target) break;

    for (let neighbor = 0; neighbor < n; neighbor++) {
      if (adjacencyMatrix[current][neighbor] > 0 && !visited[neighbor]) {
        visited[neighbor] = true;
        previous[neighbor] = current;
        queue.push(neighbor);
      }
    }
  }

  const path = [];
  let current = target;
  
  if (!visited[target]) {
    return { path: [], distance: null, found: false };
  }
  
  let distance = 0;
  while (current !== null) {
    path.unshift(current);
    if (previous[current] !== null) {
      distance += adjacencyMatrix[previous[current]][current];
    }
    current = previous[current];
  }

  return { path, distance, found: true };
}

/**
 * Calculate network statistics
 */
export function calculateNetworkStats(adjacencyMatrix) {
  const n = adjacencyMatrix.length;
  let totalEdges = 0;
  let totalWeight = 0;
  let minWeight = Infinity;
  let maxWeight = 0;

  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      if (adjacencyMatrix[i][j] > 0) {
        totalEdges++;
        totalWeight += adjacencyMatrix[i][j];
        minWeight = Math.min(minWeight, adjacencyMatrix[i][j]);
        maxWeight = Math.max(maxWeight, adjacencyMatrix[i][j]);
      }
    }
  }

  const avgWeight = totalEdges > 0 ? totalWeight / totalEdges : 0;
  const density = (2 * totalEdges) / (n * (n - 1));

  return {
    nodes: n,
    edges: totalEdges,
    totalCost: totalWeight,
    avgWeight: avgWeight.toFixed(2),
    minWeight: minWeight === Infinity ? 0 : minWeight,
    maxWeight,
    density: (density * 100).toFixed(1)
  };
}

/**
 * Find all simple paths between source and target
 */
export function findAllPaths(adjacencyMatrix, source, target, maxPaths = 5) {
  const paths = [];
  const visited = new Array(adjacencyMatrix.length).fill(false);
  
  function dfs(current, path, distance) {
    if (paths.length >= maxPaths) return;
    
    if (current === target) {
      paths.push({ path: [...path], distance });
      return;
    }
    
    visited[current] = true;
    
    for (let neighbor = 0; neighbor < adjacencyMatrix.length; neighbor++) {
      const weight = adjacencyMatrix[current][neighbor];
      if (weight > 0 && !visited[neighbor]) {
        path.push(neighbor);
        dfs(neighbor, path, distance + weight);
        path.pop();
      }
    }
    
    visited[current] = false;
  }
  
  dfs(source, [source], 0);
  
  return paths.sort((a, b) => a.distance - b.distance);
}
