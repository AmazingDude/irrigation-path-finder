import React, { useState, useEffect } from "react";

const AlgorithmVisualization = ({ adjacencyMatrix, source, target, steps }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(500);

  useEffect(() => {
    if (!isPlaying || !steps || currentStep >= steps.length) {
      setIsPlaying(false);
      return;
    }

    const timer = setTimeout(() => {
      setCurrentStep((prev) => prev + 1);
    }, speed);

    return () => clearTimeout(timer);
  }, [isPlaying, currentStep, steps, speed]);

  if (!steps || steps.length === 0) return null;

  const currentStepData = steps[currentStep];
  const progress = ((currentStep + 1) / steps.length) * 100;

  return (
    <div className="bg-card border border-border rounded-lg p-6 mb-6">
      <h3 className="text-sm font-sans font-medium text-foreground mb-4">
        Algorithm Visualization
      </h3>

      {/* Progress Bar */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-mono text-muted-foreground">
            Step {currentStep + 1} of {steps.length}
          </span>
          <span className="text-xs font-mono text-muted-foreground">
            {progress.toFixed(0)}%
          </span>
        </div>
        <div className="w-full bg-muted rounded-full h-2">
          <div
            className="bg-accent h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Current Step Info */}
      {currentStepData && (
        <div className="bg-muted/30 rounded-lg p-4 mb-4 animate-in fade-in slide-in-from-left-2 duration-300">
          <p className="text-sm font-mono text-foreground">
            {currentStepData.type === "visit" ? (
              <>
                <span className="text-green-400 font-bold">Visiting</span> node{" "}
                <span className="font-bold text-foreground">
                  {currentStepData.node}
                </span>{" "}
                with distance{" "}
                <span className="font-bold text-foreground">
                  {currentStepData.distance}
                </span>
              </>
            ) : (
              <>
                <span className="text-blue-400 font-bold">Updated</span> node{" "}
                <span className="font-bold text-foreground">
                  {currentStepData.node}
                </span>{" "}
                distance to{" "}
                <span className="font-bold text-foreground">
                  {currentStepData.distance}
                </span>{" "}
                via node{" "}
                <span className="font-bold text-foreground">
                  {currentStepData.from}
                </span>
              </>
            )}
          </p>
        </div>
      )}

      {/* Current Distances */}
      {currentStepData && (
        <div className="mb-4">
          <p className="text-xs font-mono text-muted-foreground mb-2">
            Current Distances:
          </p>
          <div className="flex flex-wrap gap-2">
            {currentStepData.distances.map((dist, idx) => (
              <div
                key={idx}
                className={`px-3 py-1.5 rounded-md text-xs font-mono transition-all duration-300 ${
                  currentStepData.visited[idx]
                    ? "bg-green-500/20 text-green-400 border border-green-500/30"
                    : "bg-muted/50 text-foreground border border-border"
                }`}
              >
                Node {idx}: {dist === Infinity ? "∞" : dist}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setCurrentStep(0)}
          disabled={currentStep === 0}
          className="px-3 py-2 bg-muted hover:bg-accent/50 disabled:opacity-30 disabled:cursor-not-allowed text-sm font-mono rounded-md transition-all duration-200 hover:scale-105 active:scale-95"
        >
          ⏮ Reset
        </button>

        <button
          onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
          disabled={currentStep === 0}
          className="px-3 py-2 bg-muted hover:bg-accent/50 disabled:opacity-30 disabled:cursor-not-allowed text-sm font-mono rounded-md transition-all duration-200 hover:scale-105 active:scale-95"
        >
          ◀ Prev
        </button>

        <button
          onClick={() => setIsPlaying(!isPlaying)}
          disabled={currentStep >= steps.length - 1}
          className={`px-5 py-2 ${
            isPlaying
              ? "bg-orange-500 hover:bg-orange-600"
              : "bg-primary hover:bg-primary/90"
          } disabled:opacity-30 disabled:cursor-not-allowed text-primary-foreground text-sm font-mono font-bold rounded-md transition-all duration-200 hover:scale-105 active:scale-95 shadow-lg`}
        >
          {isPlaying ? "⏸ Pause" : "▶ Play"}
        </button>

        <button
          onClick={() =>
            setCurrentStep((prev) => Math.min(steps.length - 1, prev + 1))
          }
          disabled={currentStep >= steps.length - 1}
          className="px-3 py-2 bg-muted hover:bg-accent/50 disabled:opacity-30 disabled:cursor-not-allowed text-sm font-mono rounded-md transition-all duration-200 hover:scale-105 active:scale-95"
        >
          Next ▶
        </button>

        <button
          onClick={() => setCurrentStep(steps.length - 1)}
          disabled={currentStep >= steps.length - 1}
          className="px-3 py-2 bg-muted hover:bg-accent/50 disabled:opacity-30 disabled:cursor-not-allowed text-sm font-mono rounded-md transition-all duration-200 hover:scale-105 active:scale-95"
        >
          End ⏭
        </button>

        <div className="ml-auto flex items-center gap-2">
          <label className="text-xs font-mono text-muted-foreground">
            Speed:
          </label>
          <select
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="px-3 py-1.5 bg-input border border-border rounded-md text-xs font-mono text-foreground hover:border-ring transition-all duration-200 cursor-pointer"
          >
            <option value={1000}>Slow</option>
            <option value={500}>Normal</option>
            <option value={200}>Fast</option>
          </select>
        </div>
      </div>
    </div>
  );
};

export default AlgorithmVisualization;
