"use client";

import { useState } from "react";

const layers = ["Interface", "API", "Domain", "Data"] as const;

type Layer = (typeof layers)[number];

export function HeroMap() {
  const [activeLayer, setActiveLayer] = useState<Layer | null>(null);

  return (
    <section
      id="project-map"
      aria-labelledby="map-title"
      className="rounded-2xl border border-line bg-surface p-5 shadow-[0_16px_48px_rgba(20,33,61,0.06)] sm:p-7"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-secondary">
            Follow the request
          </p>
          <h2 id="map-title" className="mt-2 text-xl font-semibold">
            EMS <span className="font-normal text-secondary">/ IKEN</span>
          </h2>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-line px-3 py-1.5 font-mono text-[11px] uppercase tracking-wide text-secondary">
          <span aria-hidden="true" className="size-2 rounded-full bg-link" />
          Architecture draft
        </span>
      </div>

      <div
        role="group"
        aria-label="EMS architecture layers"
        className="mt-5 space-y-2"
      >
        {layers.map((layer, index) => {
          const isActive = activeLayer === layer;

          return (
            <button
              key={layer}
              type="button"
              aria-pressed={isActive}
              onClick={() => setActiveLayer(isActive ? null : layer)}
              className={`grid w-full grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border px-3 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link sm:px-4 ${
                isActive
                  ? "border-link bg-page"
                  : "border-transparent hover:border-line hover:bg-page"
              }`}
            >
              <span className="font-mono text-xs text-secondary">
                0{index + 1}
              </span>
              <span className="min-w-0">
                <span className="block font-medium">{layer}</span>
                <span className="mt-0.5 block truncate text-xs text-secondary">
                  Component details pending confirmation
                </span>
              </span>
              <span
                aria-hidden="true"
                className={`size-3 rounded-full border-2 ${
                  isActive
                    ? "border-amber bg-amber"
                    : "border-secondary/50 bg-transparent"
                }`}
              />
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className="mt-5 min-h-12 text-sm leading-6 text-secondary">
        {activeLayer
          ? `${activeLayer} components for EMS are not confirmed yet. No request path is drawn.`
          : "Select a layer to inspect its draft status. The request path stays hidden until its components and flow are confirmed."}
      </p>
    </section>
  );
}
