import { useState } from "react";
import NetworkGraph from "./components/NetworkGraph";
import { dijkstra, parseAdjacencyMatrix } from "./utils/dijkstra";

function App() {
  const [adjacencyMatrix, setAdjacencyMatrix] = useState(null);
  const [sourceNode, setSourceNode] = useState(0);
  const [targetNode, setTargetNode] = useState(0);
  const [path, setPath] = useState([]);
  const [distance, setDistance] = useState(null);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");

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
    const result = dijkstra(adjacencyMatrix, sourceNode, targetNode);

    if (!result.found) {
      setError(`No path found from node ${sourceNode} to node ${targetNode}`);
      setPath([]);
      setDistance(null);
    } else {
      setPath(result.path);
      setDistance(result.distance);
    }
  };

  const numNodes = adjacencyMatrix ? adjacencyMatrix.length : 0;

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-green-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🚰 Irrigation Path Finder
          </h1>
          <p className="text-gray-600">
            Find the optimal water distribution path in your farm's irrigation
            network
          </p>
        </div>

        {/* Control Panel */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <div className="grid md:grid-cols-2 gap-6">
            {/* File Upload Section */}
            <div>
              <h2 className="text-xl font-semibold mb-4 text-gray-700">
                Network Configuration
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Upload Adjacency Matrix (.txt)
                  </label>
                  <input
                    type="file"
                    accept=".txt"
                    onChange={handleFileUpload}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                  />
                  {fileName && (
                    <p className="mt-2 text-sm text-gray-600">
                      Loaded: <span className="font-medium">{fileName}</span>
                    </p>
                  )}
                </div>

                <button
                  onClick={handleLoadExample}
                  className="w-full py-2 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
                >
                  Load Example Network
                </button>

                {numNodes > 0 && (
                  <div className="pt-2 border-t">
                    <p className="text-sm text-gray-600">
                      Network has{" "}
                      <span className="font-semibold text-blue-600">
                        {numNodes} nodes
                      </span>
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Path Finding Section */}
            <div>
              <h2 className="text-xl font-semibold mb-4 text-gray-700">
                Path Configuration
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Source Node (Water Source)
                  </label>
                  <select
                    value={sourceNode}
                    onChange={(e) => setSourceNode(Number(e.target.value))}
                    disabled={!adjacencyMatrix}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                  >
                    {Array.from({ length: numNodes }, (_, i) => (
                      <option key={i} value={i}>
                        Node {i}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Target Node (Destination Plot)
                  </label>
                  <select
                    value={targetNode}
                    onChange={(e) => setTargetNode(Number(e.target.value))}
                    disabled={!adjacencyMatrix}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100"
                  >
                    {Array.from({ length: numNodes }, (_, i) => (
                      <option key={i} value={i}>
                        Node {i}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={handleFindPath}
                  disabled={!adjacencyMatrix}
                  className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-semibold rounded-lg transition-colors shadow-md hover:shadow-lg disabled:cursor-not-allowed"
                >
                  🔍 Find Optimal Path
                </button>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {/* Path Result */}
          {path.length > 0 && distance !== null && (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <h3 className="font-semibold text-green-800 mb-2">Path Found!</h3>
              <p className="text-green-700">
                <span className="font-medium">Route:</span>{" "}
                {path.map((node, idx) => (
                  <span key={idx}>
                    Node {node}
                    {idx < path.length - 1 && " → "}
                  </span>
                ))}
              </p>
              <p className="text-green-700 mt-1">
                <span className="font-medium">Total Distance/Cost:</span>{" "}
                {distance}
              </p>
            </div>
          )}
        </div>

        {/* Visualization */}
        <NetworkGraph
          adjacencyMatrix={adjacencyMatrix}
          path={path}
          sourceNode={sourceNode}
          targetNode={targetNode}
        />

        {/* Instructions */}
        <div className="mt-8 bg-blue-50 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-3">
            How to Use
          </h3>
          <ol className="list-decimal list-inside space-y-2 text-blue-800">
            <li>
              Upload a .txt file containing your irrigation network as an
              adjacency matrix, or load the example
            </li>
            <li>
              Select the source node (water source) and target node (destination
              plot)
            </li>
            <li>Click "Find Optimal Path" to compute the shortest route</li>
            <li>View the highlighted path in the network visualization</li>
          </ol>

          <div className="mt-4 pt-4 border-t border-blue-200">
            <p className="text-sm text-blue-700 font-medium mb-1">
              Adjacency Matrix Format:
            </p>
            <pre className="text-xs bg-white p-3 rounded border border-blue-200 text-gray-700">
              0 5 10 0{"\n"}5 0 3 0{"\n"}10 3 0 2{"\n"}0 0 2 0
            </pre>
            <p className="text-xs text-blue-600 mt-2">
              Each row represents a node, values represent edge weights (0 = no
              connection)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
