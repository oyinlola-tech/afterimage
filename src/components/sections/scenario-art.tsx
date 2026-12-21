import type { Scenario } from "../../content/scenarios";
import { LogoMark } from "../logo";

export function ScenarioArt({ scenario }: { scenario: Scenario }) {
  return (
    <div
      className="scenario-art"
      style={{ "--tone": scenario.tone } as React.CSSProperties}
      aria-hidden="true"
    >
      <span className="scenario-art-glow" />
      <span className="scenario-art-name">{scenario.name}</span>
      <div className="scenario-art-flow">
        {scenario.systems.map((system, index) => (
          <span
            key={system}
            className="scenario-art-node"
            style={{ animationDelay: `${index * 0.15}s` }}
          >
            {system}
          </span>
        ))}
      </div>
      <span className="scenario-art-mark">
        <LogoMark size={22} invert />
      </span>
    </div>
  );
}
