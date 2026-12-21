"use client";

import { useEffect, useState } from "react";
import { DEMO_LABEL } from "../../content/demo";
import { SCENARIO_LIST } from "../../content/scenarios";
import { SCENARIOS } from "../../content/sections";
import { LINKS } from "../../content/site";
import { ButtonLink, SmartLink } from "../button-link";
import { Icon } from "../icon";
import { ScenarioArt } from "./scenario-art";
import { UI_TIMING } from "../../constants";

export function ScenariosSection() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const active = SCENARIO_LIST[index];
  const next = SCENARIO_LIST[(index + 1) % SCENARIO_LIST.length];

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(
      () => setIndex((current) => (current + 1) % SCENARIO_LIST.length),
      UI_TIMING.carouselRotationMs,
    );
    return () => window.clearTimeout(timer);
  }, [index, paused]);

  return (
    <section
      id="scenarios"
      className="scenarios shell"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="scenarios-copy">
        <p className="scenarios-rating">
          <span className="scenarios-rating-mark">
            <Icon name="shield-check" size={14} />
          </span>
          Synthetic scenarios
        </p>
        <h2 className="text-h2">
          {SCENARIOS.title[0]}
          <br />
          {SCENARIOS.title[1]}
        </h2>
        <ButtonLink href={SCENARIOS.link.href} variant="outline">
          {SCENARIOS.link.label}
        </ButtonLink>
        <div className="scenario-tiles" role="tablist" aria-label="Synthetic scenarios">
          {SCENARIO_LIST.map((scenario, tileIndex) => (
            <button
              key={scenario.id}
              type="button"
              role="tab"
              aria-selected={tileIndex === index}
              className="scenario-tile"
              onFocus={() => setPaused(true)}
              onClick={() => {
                setIndex(tileIndex);
                setPaused(true);
              }}
            >
              {scenario.name}
            </button>
          ))}
        </div>
      </div>
      <div className="scenario-stack" aria-live="polite">
        <div className="scenario-card is-back" aria-hidden="true">
          <ScenarioArt scenario={next} />
        </div>
        <article className="scenario-card is-front" key={active.id}>
          <ScenarioArt scenario={active} />
          <span className="demo-tag">{DEMO_LABEL}</span>
          <h3 className="scenario-title">{active.title}</h3>
          <SmartLink href={LINKS.quickstart} className="text-link scenario-link">
            See how {active.name} uses Afterimage
          </SmartLink>
        </article>
      </div>
      <ul className="scenario-badges" aria-label="Principles">
        {SCENARIOS.badges.map((badge) => (
          <li key={badge}>
            <Icon name="shield-check" size={18} />
            {badge}
          </li>
        ))}
      </ul>
    </section>
  );
}
