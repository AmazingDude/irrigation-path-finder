import React from "react";

const NetworkStats = ({ stats, path, distance }) => {
  if (!stats) return null;

  return (
    <div className="bg-card border border-border rounded-lg p-4 md:p-6 mb-4 md:mb-6">
      <h3 className="text-sm font-sans font-medium text-foreground mb-4">
        Network Statistics
      </h3>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <div className="bg-muted/30 rounded-lg p-2 md:p-3">
          <p className="text-xs font-mono text-muted-foreground mb-1">Nodes</p>
          <p className="text-xl md:text-2xl font-bold text-foreground">
            {stats.nodes}
          </p>
        </div>

        <div className="bg-muted/30 rounded-lg p-2 md:p-3">
          <p className="text-xs font-mono text-muted-foreground mb-1">Edges</p>
          <p className="text-xl md:text-2xl font-bold text-foreground">
            {stats.edges}
          </p>
        </div>

        <div className="bg-muted/30 rounded-lg p-2 md:p-3">
          <p className="text-xs font-mono text-muted-foreground mb-1">
            Total Cost
          </p>
          <p className="text-xl md:text-2xl font-bold text-foreground">
            {stats.totalCost}
          </p>
        </div>

        <div className="bg-muted/30 rounded-lg p-2 md:p-3">
          <p className="text-xs font-mono text-muted-foreground mb-1">
            Density
          </p>
          <p className="text-xl md:text-2xl font-bold text-foreground">
            {stats.density}%
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 mt-3 md:mt-4">
        <div className="bg-muted/30 rounded-lg p-2 md:p-3">
          <p className="text-xs font-mono text-muted-foreground mb-1">
            Avg Weight
          </p>
          <p className="text-base md:text-lg font-semibold text-foreground">
            {stats.avgWeight}
          </p>
        </div>

        <div className="bg-muted/30 rounded-lg p-2 md:p-3">
          <p className="text-xs font-mono text-muted-foreground mb-1">
            Min Weight
          </p>
          <p className="text-base md:text-lg font-semibold text-foreground">
            {stats.minWeight}
          </p>
        </div>

        <div className="bg-muted/30 rounded-lg p-2 md:p-3">
          <p className="text-xs font-mono text-muted-foreground mb-1">
            Max Weight
          </p>
          <p className="text-base md:text-lg font-semibold text-foreground">
            {stats.maxWeight}
          </p>
        </div>
      </div>

      {path.length > 0 && distance !== null && (
        <div className="mt-3 md:mt-4 pt-3 md:pt-4 border-t border-border">
          <div className="grid grid-cols-2 gap-3 md:gap-4">
            <div className="bg-accent/10 rounded-lg p-2 md:p-3">
              <p className="text-xs font-mono text-muted-foreground mb-1">
                Path Length
              </p>
              <p className="text-lg md:text-xl font-bold text-accent-foreground">
                {path.length} nodes
              </p>
            </div>

            <div className="bg-accent/10 rounded-lg p-2 md:p-3">
              <p className="text-xs font-mono text-muted-foreground mb-1">
                Efficiency
              </p>
              <p className="text-lg md:text-xl font-bold text-accent-foreground">
                {((distance / stats.totalCost) * 100).toFixed(1)}%
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NetworkStats;
