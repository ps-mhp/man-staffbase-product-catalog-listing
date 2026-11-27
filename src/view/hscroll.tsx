/*!
 * Copyright 2026, MHP Management und IT-Beratung GmbH and contributors.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

/**
 * Eine waagerechte Leiste, die überlaufen darf: ohne Scrollbalken, mit einem
 * Pfeil am Rand, solange in diese Richtung noch etwas kommt. Ein Klick blättert
 * um gut zwei Drittel der Breite; ein per Tastatur fokussierter Knopf rückt
 * von selbst ins Bild.
 */

import React, { useCallback, useEffect, useRef, useState } from "react";

export interface HScrollProps {
  className?: string;
  backLabel: string;
  forwardLabel: string;
  children: React.ReactNode;
}

const STEP = 0.7;

const Chevron = ({ forward }: { forward: boolean }): React.ReactElement => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <path d={forward ? "M7 3l6 6-6 6" : "M11 3L5 9l6 6"} stroke="currentColor" strokeWidth="2" />
  </svg>
);

const prefersReducedMotion = (): boolean =>
  typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function HScroll({ className, backLabel, forwardLabel, children }: HScrollProps): React.ReactElement {
  const scroller = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ back: false, forward: false });

  const update = useCallback(() => {
    const element = scroller.current;
    if (element === null) return;
    setEdges({
      back: element.scrollLeft > 1,
      forward: element.scrollLeft + element.clientWidth < element.scrollWidth - 1,
    });
  }, []);

  useEffect(() => {
    const element = scroller.current;
    if (element === null) return undefined;
    update();
    if (typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [update, children]);

  const page = (direction: 1 | -1) => {
    const element = scroller.current;
    element?.scrollBy?.({ left: direction * element.clientWidth * STEP, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  return (
    <div className={`pcl-hscroll ${className ?? ""}`}>
      <div
        ref={scroller}
        className="pcl-hscroll__track"
        onScroll={update}
        onFocus={(event) => (event.target as HTMLElement).scrollIntoView?.({ block: "nearest", inline: "nearest" })}
      >
        {children}
      </div>
      {edges.back && (
        <button type="button" tabIndex={-1} className="pcl-hscroll__arrow pcl-hscroll__arrow--back" aria-label={backLabel} onClick={() => page(-1)}>
          <Chevron forward={false} />
        </button>
      )}
      {edges.forward && (
        <button type="button" tabIndex={-1} className="pcl-hscroll__arrow pcl-hscroll__arrow--forward" aria-label={forwardLabel} onClick={() => page(1)}>
          <Chevron forward />
        </button>
      )}
    </div>
  );
}

export interface FilterOption {
  id: string;
  label: string;
  count?: number;
}

export interface FilterBarProps {
  label: string;
  options: readonly FilterOption[];
  value: string;
  onChange: (id: string) => void;
  className?: string;
  backLabel: string;
  forwardLabel: string;
}

/** Umschaltknöpfe in einer {@link HScroll}-Leiste; genau einer ist gedrückt. */
export function FilterBar({ label, options, value, onChange, className, backLabel, forwardLabel }: FilterBarProps): React.ReactElement {
  return (
    <HScroll className={className} backLabel={backLabel} forwardLabel={forwardLabel}>
      <div className="pcl-filter" role="group" aria-label={label}>
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            className="pcl-filter__button"
            aria-pressed={option.id === value}
            onClick={() => onChange(option.id)}
          >
            {option.label}
            {option.count !== undefined && <span className="pcl-filter__count">{option.count}</span>}
          </button>
        ))}
      </div>
    </HScroll>
  );
}
