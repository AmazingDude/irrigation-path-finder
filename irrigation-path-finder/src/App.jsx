import { useState } from "react";
import NetworkGraph from "./components/NetworkGraph";
import NetworkStats from "./components/NetworkStats";
import AlgorithmVisualization from "./components/AlgorithmVisualization";
import { dijkstra, parseAdjacencyMatrix } from "./utils/dijkstra";
import {
  dijkstraWithSteps,
  bfs,
  calculateNetworkStats,
  findAllPaths,
} from "./utils/algorithms";

function App() {
  const [adjacencyMatrix, setAdjacencyMatrix] = useState(null);
  const [sourceNode, setSourceNode] = useState(0);
  const [targetNode, setTargetNode] = useState(0);
  const [path, setPath] = useState([]);
  const [distance, setDistance] = useState(null);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const [selectionMode, setSelectionMode] = useState(null); // 'source' or 'target'
  const [networkStats, setNetworkStats] = useState(null);
  const [algorithmSteps, setAlgorithmSteps] = useState(null);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState("dijkstra");
  const [showVisualization, setShowVisualization] = useState(false);
  const [allPaths, setAllPaths] = useState([]);
  const [isDarkMode, setIsDarkMode] = useState(true);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle("dark");
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setFileName(file.name);
    setError("");

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const matrix = parseAdjacencyMatrix(e.target.result);
        setAdjacencyMatrix(matrix);
        setSourceNode(0);
        setTargetNode(matrix.length > 1 ? matrix.length - 1 : 0);
        setPath([]);
        setDistance(null);
        setNetworkStats(calculateNetworkStats(matrix));
      } catch (err) {
        setError(err.message);
        setAdjacencyMatrix(null);
      }
    };
    reader.readAsText(file);
  };

  const handleLoadExample = async () => {
    try {
      setError("");
      const response = await fetch("/network.txt");
      const text = await response.text();
      const matrix = parseAdjacencyMatrix(text);
      setAdjacencyMatrix(matrix);
      setSourceNode(0);
      setTargetNode(matrix.length > 1 ? matrix.length - 1 : 0);
      setPath([]);
      setDistance(null);
      setFileName("network.txt (example)");
      setNetworkStats(calculateNetworkStats(matrix));
    } catch (err) {
      setError("Failed to load example file");
    }
  };

  const handleFindPath = () => {
    if (!adjacencyMatrix) {
      setError("Please upload a network file first");
      return;
    }

    if (sourceNode === targetNode) {
      setError("Source and target nodes must be different");
      return;
    }

    setError("");

    let result;
    if (selectedAlgorithm === "dijkstra") {
      result = dijkstra(adjacencyMatrix, sourceNode, targetNode);
    } else if (selectedAlgorithm === "dijkstra-viz") {
      result = dijkstraWithSteps(adjacencyMatrix, sourceNode, targetNode);
      setAlgorithmSteps(result.steps);
      setShowVisualization(true);
    } else if (selectedAlgorithm === "bfs") {
      result = bfs(adjacencyMatrix, sourceNode, targetNode);
    }

    if (!result.found) {
      setError(`No path found from node ${sourceNode} to node ${targetNode}`);
      setPath([]);
      setDistance(null);
    } else {
      setPath(result.path);
      setDistance(result.distance);

      // Find alternative paths
      const alternatives = findAllPaths(
        adjacencyMatrix,
        sourceNode,
        targetNode
      );
      setAllPaths(alternatives);
    }
  };

  const handleNodeClick = (nodeIndex) => {
    if (selectionMode === "source") {
      setSourceNode(nodeIndex);
      setSelectionMode(null);
      setPath([]);
      setDistance(null);
    } else if (selectionMode === "target") {
      setTargetNode(nodeIndex);
      setSelectionMode(null);
      setPath([]);
      setDistance(null);
    }
  };

  const numNodes = adjacencyMatrix ? adjacencyMatrix.length : 0;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        {/* Header */}
        <div className="mb-8 md:mb-12 animate-in fade-in slide-in-from-top-4 duration-700">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-foreground mb-2">
                Irrigation Path Finder
              </h1>
              <p className="text-xs md:text-sm font-mono text-muted-foreground">
                Find the optimal water distribution path in your irrigation
                network
              </p>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-3 rounded-lg bg-card border border-border hover:bg-accent/20 transition-all duration-200 group cursor-pointer"
              aria-label="Toggle theme"
            >
              {isDarkMode ? (
                <svg
                  className="w-5 h-5 text-foreground group-hover:text-yellow-400 transition-colors"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
                  />
                </svg>
              ) : (
                <svg
                  className="w-5 h-5 text-foreground group-hover:text-blue-400 transition-colors"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Compact Control Panel */}
        <div className="bg-card border border-border rounded-lg p-4 md:p-6 mb-6 md:mb-8 transition-all duration-300 hover:shadow-xl">
          <div className="flex flex-col md:flex-row gap-4 items-start md:items-end">
            {/* File Upload Section */}
            <div className="flex-1 w-full">
              <label className="block text-xs font-mono font-medium text-muted-foreground mb-2">
                Upload Network (.txt) or
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="file"
                  accept=".txt"
                  onChange={handleFileUpload}
                  className="block flex-1 text-xs sm:text-sm text-muted-foreground file:mr-2 file:py-2 file:px-3 file:rounded-md file:border file:border-border file:text-xs sm:file:text-sm file:font-medium file:bg-muted file:text-muted-foreground hover:file:bg-accent cursor-pointer"
                />
                <button
                  onClick={handleLoadExample}
                  className="py-2 px-4 bg-muted hover:bg-accent/50 active:scale-[0.98] text-muted-foreground text-xs sm:text-sm font-medium rounded-md transition-all duration-200 cursor-pointer whitespace-nowrap w-full sm:w-auto"
                >
                  Load Example
                </button>
              </div>
              {fileName && (
                <p className="mt-1.5 text-xs font-mono text-muted-foreground">
                  <span className="font-medium text-foreground">
                    {fileName}
                  </span>
                  {numNodes > 0 && <span> • {numNodes} nodes</span>}
                </p>
              )}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-3 p-3 bg-destructive/10 border border-destructive/20 rounded-md animate-in fade-in slide-in-from-top-2 duration-300">
              <p className="text-destructive font-mono text-sm">{error}</p>
            </div>
          )}
        </div>

        {/* Node Selection & Action Bar */}
        {adjacencyMatrix && (
          <div className="bg-card border border-border rounded-lg p-3 md:p-4 mb-4 md:mb-6 sticky top-2 md:top-4 z-10 shadow-lg animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row gap-3">
                {/* Source Selection */}
                <div className="flex-1 flex flex-col sm:flex-row items-start sm:items-center gap-2">
                  <label className="text-xs font-mono font-medium text-muted-foreground whitespace-nowrap">
                    Source:
                  </label>
                  <div className="flex gap-2 w-full sm:flex-1">
                    <select
                      value={sourceNode}
                      onChange={(e) => {
                        setSourceNode(Number(e.target.value));
                        setPath([]);
                        setDistance(null);
                      }}
                      className="flex-1 px-2.5 py-1.5 bg-input border border-border rounded text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
                    >
                      {Array.from({ length: numNodes }, (_, i) => (
                        <option key={i} value={i}>
                          Node {i}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() =>
                        setSelectionMode(
                          selectionMode === "source" ? null : "source"
                        )
                      }
                      className={`px-2 sm:px-3 py-1.5 text-xs font-medium rounded transition-all duration-200 cursor-pointer active:scale-[0.98] whitespace-nowrap ${
                        selectionMode === "source"
                          ? "bg-accent text-accent-foreground"
                          : "bg-muted text-muted-foreground hover:bg-accent/50"
                      }`}
                    >
                      {selectionMode === "source" ? "Selecting..." : "Click"}
                    </button>
                  </div>
                </div>

                {/* Target Selection */}
                <div className="flex-1 flex flex-col sm:flex-row items-start sm:items-center gap-2">
                  <label className="text-xs font-mono font-medium text-muted-foreground whitespace-nowrap">
                    Target:
                  </label>
                  <div className="flex gap-2 w-full sm:flex-1">
                    <select
                      value={targetNode}
                      onChange={(e) => {
                        setTargetNode(Number(e.target.value));
                        setPath([]);
                        setDistance(null);
                      }}
                      className="flex-1 px-2.5 py-1.5 bg-input border border-border rounded text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
                    >
                      {Array.from({ length: numNodes }, (_, i) => (
                        <option key={i} value={i}>
                          Node {i}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() =>
                        setSelectionMode(
                          selectionMode === "target" ? null : "target"
                        )
                      }
                      className={`px-2 sm:px-3 py-1.5 text-xs font-medium rounded transition-all duration-200 cursor-pointer active:scale-[0.98] whitespace-nowrap ${
                        selectionMode === "target"
                          ? "bg-accent text-accent-foreground"
                          : "bg-muted text-muted-foreground hover:bg-accent/50"
                      }`}
                    >
                      {selectionMode === "target" ? "Selecting..." : "Click"}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 items-stretch">
                {/* Algorithm Selection */}
                <div className="flex-1 flex items-center gap-2">
                  <label className="text-xs font-mono font-medium text-muted-foreground whitespace-nowrap">
                    Algorithm:
                  </label>
                  <select
                    value={selectedAlgorithm}
                    onChange={(e) => setSelectedAlgorithm(e.target.value)}
                    className="flex-1 px-2.5 py-1.5 bg-input border border-border rounded text-xs sm:text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer"
                  >
                    <option value="dijkstra">Dijkstra</option>
                    <option value="dijkstra-viz">Dijkstra (Animated)</option>
                    <option value="bfs">BFS</option>
                  </select>
                </div>

                {/* Find Path Button */}
                <button
                  onClick={handleFindPath}
                  disabled={sourceNode === targetNode}
                  className="px-6 py-2 bg-primary hover:bg-primary/90 active:scale-[0.98] disabled:opacity-50 text-primary-foreground text-xs sm:text-sm font-medium rounded transition-all duration-200 cursor-pointer disabled:cursor-not-allowed hover:shadow-lg disabled:hover:shadow-none disabled:active:scale-100 whitespace-nowrap"
                >
                  Find Path
                </button>
              </div>

              {/* Selection Mode Indicator */}
              {selectionMode && (
                <div className="mt-3 pt-3 border-t border-border">
                  <p className="text-accent-foreground font-mono text-xs">
                    👆 Click a node in the graph below to select{" "}
                    {selectionMode === "source" ? "source" : "target"}
                  </p>
                </div>
              )}

              {/* Path Result */}
              {path.length > 0 && distance !== null && (
                <div className="mt-3 pt-3 border-t border-border">
                  <p className="text-xs sm:text-sm font-mono text-accent-foreground">
                    <span className="text-muted-foreground">Route:</span>{" "}
                    {path.map((node, idx) => (
                      <span key={idx} className="font-medium">
                        Node {node}
                        {idx < path.length - 1 && " → "}
                      </span>
                    ))}
                    <span className="text-muted-foreground ml-3">Cost:</span>{" "}
                    <span className="font-medium">{distance}</span>
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Network Statistics */}
        {networkStats && (
          <NetworkStats stats={networkStats} path={path} distance={distance} />
        )}

        {/* Algorithm Visualization */}
        {showVisualization && algorithmSteps && (
          <AlgorithmVisualization
            adjacencyMatrix={adjacencyMatrix}
            source={sourceNode}
            target={targetNode}
            steps={algorithmSteps}
          />
        )}

        {/* Alternative Paths */}
        {allPaths.length > 1 && (
          <div className="bg-card border border-border rounded-lg p-6 mb-6">
            <h3 className="text-sm font-sans font-medium text-foreground mb-4">
              Alternative Paths
            </h3>
            <div className="space-y-2">
              {allPaths.slice(0, 5).map((altPath, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg border ${
                    idx === 0
                      ? "bg-accent/10 border-accent"
                      : "bg-muted/30 border-border"
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <p className="text-sm font-mono text-foreground">
                      {idx === 0 && (
                        <span className="text-accent-foreground font-bold">
                          Shortest:{" "}
                        </span>
                      )}
                      {altPath.path.map((node, i) => (
                        <span key={i}>
                          Node {node}
                          {i < altPath.path.length - 1 && " → "}
                        </span>
                      ))}
                    </p>
                    <span className="text-sm font-bold text-foreground ml-4">
                      Cost: {altPath.distance}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Visualization */}
        <NetworkGraph
          adjacencyMatrix={adjacencyMatrix}
          path={path}
          sourceNode={sourceNode}
          targetNode={targetNode}
          onNodeClick={handleNodeClick}
        />

        {/* Instructions */}
        <div className="mt-8 bg-card border border-border rounded-lg p-6 transition-all duration-300 hover:shadow-lg">
          <h3 className="text-sm font-sans font-medium text-foreground mb-3">
            📖 How to Use
          </h3>
          <ol className="list-decimal list-inside space-y-2 text-sm font-mono text-muted-foreground">
            <li>
              💧 Upload a .txt file containing your irrigation network as an
              adjacency matrix, or load the example
            </li>
            <li>
              🎯 Select source (water source) and target (field destination)
              nodes using dropdowns or click "Click to Select" then click a node
              in the graph
            </li>
            <li>
              🔍 Click "Find Path" to compute the optimal water route using
              Dijkstra's algorithm
            </li>
            <li>
              ✅ View the highlighted path and total pipeline cost in the sticky
              control bar
            </li>
          </ol>

          <div className="mt-6 pt-6 border-t border-border">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2 h-2 rounded-full bg-accent"></div>
              <p className="text-sm font-mono text-foreground font-semibold">
                Irrigation Network Matrix Format
              </p>
            </div>

            <div className="bg-linear-to-br from-muted/30 to-muted/10 p-4 rounded-lg border border-border/50">
              <div className="overflow-x-auto">
                <table className="w-full text-xs font-mono">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="px-2 py-2 text-left text-muted-foreground font-semibold">
                        From\To
                      </th>
                      <th className="px-2 py-2 text-center text-accent-foreground font-semibold">
                        Node 0
                      </th>
                      <th className="px-2 py-2 text-center text-accent-foreground font-semibold">
                        Node 1
                      </th>
                      <th className="px-2 py-2 text-center text-accent-foreground font-semibold">
                        Node 2
                      </th>
                      <th className="px-2 py-2 text-center text-accent-foreground font-semibold">
                        Node 3
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-border/30">
                      <td className="px-2 py-2 text-accent-foreground font-semibold">
                        Node 0
                      </td>
                      <td className="px-2 py-2 text-center text-muted-foreground">
                        0
                      </td>
                      <td className="px-2 py-2 text-center text-green-400 font-bold">
                        5
                      </td>
                      <td className="px-2 py-2 text-center text-green-400 font-bold">
                        10
                      </td>
                      <td className="px-2 py-2 text-center text-muted-foreground">
                        0
                      </td>
                    </tr>
                    <tr className="border-b border-border/30">
                      <td className="px-2 py-2 text-accent-foreground font-semibold">
                        Node 1
                      </td>
                      <td className="px-2 py-2 text-center text-green-400 font-bold">
                        5
                      </td>
                      <td className="px-2 py-2 text-center text-muted-foreground">
                        0
                      </td>
                      <td className="px-2 py-2 text-center text-green-400 font-bold">
                        3
                      </td>
                      <td className="px-2 py-2 text-center text-muted-foreground">
                        0
                      </td>
                    </tr>
                    <tr className="border-b border-border/30">
                      <td className="px-2 py-2 text-accent-foreground font-semibold">
                        Node 2
                      </td>
                      <td className="px-2 py-2 text-center text-green-400 font-bold">
                        10
                      </td>
                      <td className="px-2 py-2 text-center text-green-400 font-bold">
                        3
                      </td>
                      <td className="px-2 py-2 text-center text-muted-foreground">
                        0
                      </td>
                      <td className="px-2 py-2 text-center text-green-400 font-bold">
                        2
                      </td>
                    </tr>
                    <tr>
                      <td className="px-2 py-2 text-accent-foreground font-semibold">
                        Node 3
                      </td>
                      <td className="px-2 py-2 text-center text-muted-foreground">
                        0
                      </td>
                      <td className="px-2 py-2 text-center text-muted-foreground">
                        0
                      </td>
                      <td className="px-2 py-2 text-center text-green-400 font-bold">
                        2
                      </td>
                      <td className="px-2 py-2 text-center text-muted-foreground">
                        0
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="mt-4 pt-3 border-t border-border/30 space-y-2">
                <div className="flex items-start gap-2 text-xs">
                  <span className="text-green-400 font-bold mt-0.5">•</span>
                  <p className="text-muted-foreground">
                    <span className="text-green-400 font-semibold">
                      Non-zero values
                    </span>{" "}
                    = Pipeline cost between nodes (distance, maintenance, etc.)
                  </p>
                </div>
                <div className="flex items-start gap-2 text-xs">
                  <span className="text-muted-foreground font-bold mt-0.5">
                    •
                  </span>
                  <p className="text-muted-foreground">
                    <span className="text-foreground font-semibold">0</span> =
                    No direct connection
                  </p>
                </div>
                <div className="flex items-start gap-2 text-xs">
                  <span className="text-blue-400 font-bold mt-0.5">•</span>
                  <p className="text-muted-foreground">
                    Matrix is{" "}
                    <span className="text-blue-400 font-semibold">
                      symmetric
                    </span>{" "}
                    (undirected graph)
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-accent/5 border border-accent/20 rounded-md">
              <p className="text-xs font-mono text-muted-foreground">
                <span className="text-accent-foreground font-bold">
                  💡 Example File Format:
                </span>{" "}
                Each row on a new line, values separated by spaces
              </p>
              <pre className="text-xs mt-2 text-foreground font-mono opacity-70">
                0 5 10 0{"\n"}5 0 3 0{"\n"}10 3 0 2{"\n"}0 0 2 0
              </pre>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 pb-8 text-center">
          <p className="text-sm font-mono text-muted-foreground">
            Made by Group 7 with <span className="text-red-500">❤️</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default App;
