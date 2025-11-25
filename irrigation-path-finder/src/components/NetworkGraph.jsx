import React from "react";

const NetworkGraph = ({
  adjacencyMatrix,
  path = [],
  sourceNode,
  targetNode,
  onNodeClick,
}) => {
  if (!adjacencyMatrix || adjacencyMatrix.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 md:h-96 bg-card rounded-lg border border-dashed border-border p-4">
        <p className="text-xs md:text-sm text-muted-foreground text-center">
          Upload a network file to visualize the irrigation system
        </p>
      </div>
    );
  }

  const numNodes = adjacencyMatrix.length;

  // Calculate node positions in a circular layout - responsive
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
  const centerX = isMobile ? 200 : 400;
  const centerY = isMobile ? 200 : 300;
  const radius = isMobile ? 120 : 200;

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
    <div className="bg-card border border-border rounded-lg p-3 md:p-6 overflow-x-auto">
      <svg
        width={isMobile ? "400" : "800"}
        height={isMobile ? "400" : "600"}
        className="mx-auto"
        viewBox={isMobile ? "0 0 400 400" : "0 0 800 600"}
      >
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
                    className={`transition-all duration-300 ${
                      inPath ? "stroke-green-500" : "stroke-border"
                    }`}
                    strokeWidth={inPath ? 4 : 2}
                  />
                  <circle
                    cx={midX}
                    cy={midY}
                    r="14"
                    className={`transition-all duration-300 ${
                      inPath
                        ? "fill-green-500/10 stroke-green-500"
                        : "fill-card stroke-border"
                    }`}
                    strokeWidth="2"
                  />
                  <text
                    x={midX}
                    y={midY}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className={`text-xs font-bold transition-all duration-300 ${
                      inPath
                        ? "fill-green-600 dark:fill-green-400"
                        : "fill-foreground"
                    }`}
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

          // Colorful nodes using theme colors with increased contrast
          let nodeColor = "oklch(0.7857 0.0645 258.0839)"; // chart-5 for regular nodes (blue/purple)
          if (inPath) nodeColor = "oklch(0.80 0.15 165)"; // brighter green for path nodes
          if (isSource) nodeColor = "oklch(0.85 0.12 80)"; // brighter yellow for source
          if (isTarget) nodeColor = "oklch(0.85 0.12 10)"; // brighter red/pink for target

          return (
            <g
              key={`node-${i}`}
              onClick={() => onNodeClick(i)}
              className="cursor-pointer"
            >
              <circle
                cx={pos.x}
                cy={pos.y}
                r="30"
                fill={nodeColor}
                className="transition-all duration-300 hover:opacity-80"
                style={{ cursor: "pointer" }}
              />
              <circle
                cx={pos.x}
                cy={pos.y}
                r="35"
                fill="none"
                stroke={nodeColor}
                strokeWidth="0"
                className="transition-all duration-300 hover:stroke-2"
                style={{ cursor: "pointer" }}
              />
              <text
                x={pos.x}
                y={pos.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="text-white font-bold text-lg pointer-events-none"
                style={{ userSelect: "none" }}
              >
                {i}
              </text>
              {isSource && (
                <text
                  x={pos.x}
                  y={pos.y - 50}
                  textAnchor="middle"
                  className="text-xs font-medium fill-muted-foreground"
                >
                  Source
                </text>
              )}
              {isTarget && (
                <text
                  x={pos.x}
                  y={pos.y - 50}
                  textAnchor="middle"
                  className="text-xs font-medium fill-muted-foreground"
                >
                  Target
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="mt-4 md:mt-6 flex flex-wrap justify-center gap-3 md:gap-6 text-xs text-muted-foreground">
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: "oklch(0.85 0.12 80)" }}
          ></div>
          <span className="text-xs">Source Node</span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: "oklch(0.85 0.12 10)" }}
          ></div>
          <span className="text-xs">Target Node</span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: "oklch(0.80 0.15 165)" }}
          ></div>
          <span className="text-xs">Path Node</span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="w-3 h-3 rounded-full"
            style={{ backgroundColor: "oklch(0.7857 0.0645 258.0839)" }}
          ></div>
          <span className="text-xs">Regular Node</span>
        </div>
      </div>
    </div>
  );
};

export default NetworkGraph;
