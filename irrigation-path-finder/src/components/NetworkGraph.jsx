import React from "react";

const NetworkGraph = ({
  adjacencyMatrix,
  path = [],
  sourceNode,
  targetNode,
}) => {
  if (!adjacencyMatrix || adjacencyMatrix.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
        <p className="text-gray-500">
          Upload a network file to visualize the irrigation system
        </p>
      </div>
    );
  }

  const numNodes = adjacencyMatrix.length;

  // Calculate node positions in a circular layout
  const centerX = 400;
  const centerY = 300;
  const radius = 200;

  const nodePositions = [];
  for (let i = 0; i < numNodes; i++) {
    const angle = (2 * Math.PI * i) / numNodes - Math.PI / 2;
    nodePositions.push({
      x: centerX + radius * Math.cos(angle),
      y: centerY + radius * Math.sin(angle),
    });
  }

  // Check if edge is in the path
  const isEdgeInPath = (from, to) => {
    for (let i = 0; i < path.length - 1; i++) {
      if (
        (path[i] === from && path[i + 1] === to) ||
        (path[i] === to && path[i + 1] === from)
      ) {
        return true;
      }
    }
    return false;
  };

  // Check if node is in the path
  const isNodeInPath = (nodeIndex) => {
    return path.includes(nodeIndex);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-4">
      <svg width="800" height="600" className="mx-auto">
        {/* Draw edges */}
        {adjacencyMatrix.map((row, i) =>
          row.map((weight, j) => {
            if (weight > 0 && i < j) {
              // Draw each edge only once
              const inPath = isEdgeInPath(i, j);
              const pos1 = nodePositions[i];
              const pos2 = nodePositions[j];

              // Calculate midpoint for weight label
              const midX = (pos1.x + pos2.x) / 2;
              const midY = (pos1.y + pos2.y) / 2;

              return (
                <g key={`edge-${i}-${j}`}>
                  <line
                    x1={pos1.x}
                    y1={pos1.y}
                    x2={pos2.x}
                    y2={pos2.y}
                    stroke={inPath ? "#10b981" : "#d1d5db"}
                    strokeWidth={inPath ? 4 : 2}
                    className="transition-all duration-300"
                  />
                  <circle
                    cx={midX}
                    cy={midY}
                    r="15"
                    fill="white"
                    stroke={inPath ? "#10b981" : "#9ca3af"}
                    strokeWidth="2"
                  />
                  <text
                    x={midX}
                    y={midY}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="text-xs font-semibold"
                    fill={inPath ? "#10b981" : "#6b7280"}
                  >
                    {weight}
                  </text>
                </g>
              );
            }
            return null;
          })
        )}

        {/* Draw nodes */}
        {nodePositions.map((pos, i) => {
          const inPath = isNodeInPath(i);
          const isSource = i === sourceNode;
          const isTarget = i === targetNode;

          let nodeColor = inPath ? "#10b981" : "#3b82f6";
          if (isSource) nodeColor = "#8b5cf6";
          if (isTarget) nodeColor = "#ef4444";

          return (
            <g key={`node-${i}`}>
              <circle
                cx={pos.x}
                cy={pos.y}
                r="30"
                fill={nodeColor}
                className="transition-all duration-300"
              />
              <text
                x={pos.x}
                y={pos.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="text-white font-bold text-lg"
                style={{ userSelect: "none" }}
              >
                {i}
              </text>
              {isSource && (
                <text
                  x={pos.x}
                  y={pos.y - 50}
                  textAnchor="middle"
                  className="text-sm font-semibold text-purple-600"
                >
                  Source
                </text>
              )}
              {isTarget && (
                <text
                  x={pos.x}
                  y={pos.y - 50}
                  textAnchor="middle"
                  className="text-sm font-semibold text-red-600"
                >
                  Target
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="mt-4 flex justify-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-purple-600"></div>
          <span>Source Node</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-red-600"></div>
          <span>Target Node</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-green-500"></div>
          <span>Path Node</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-blue-500"></div>
          <span>Regular Node</span>
        </div>
      </div>
    </div>
  );
};

export default NetworkGraph;
