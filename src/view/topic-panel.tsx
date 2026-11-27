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
 * Der Inhalt eines V-Codes: Kurzbeschreibung, Kundennutzen, Beschreibung,
 * technische Daten, Hinweise und Downloads – in Reihenfolge und mit den
 * Überschriften des Katalogs. Gibt es getrennte Fassungen je Antriebsart,
 * steht darüber eine Umschaltung.
 */

import React, { useState } from "react";

import { CatalogEntry, portfolioUrl } from "../catalog/catalog-index";
import type { CatalogSource } from "../catalog/catalog-source";
import type { ListingItem } from "../catalog/listing-model";
import type { Topic } from "../catalog/topic-parser";
import type { Labels } from "../labels";
import { useTopic } from "./use-catalog";

export const variantLabel = (entry: CatalogEntry): string =>
  entry.drives.map((drive) => entry.driveLabels[drive] ?? drive).join(" + ");

export function CodeChips({ item }: { item: Pick<ListingItem, "vcode"> }): React.ReactElement {
  return <span className="pcl-chip">{item.vcode}</span>;
}

export function DriveTags({ item }: { item: ListingItem }): React.ReactElement | null {
  const labels = item.drives.map((drive) => item.variants.find((variant) => variant.driveLabels[drive])?.driveLabels[drive] ?? drive);
  if (labels.length === 0) return null;
  return (
    <span className="pcl-drives">
      {labels.map((label) => (
        <span key={label} className="pcl-drive">
          {label}
        </span>
      ))}
    </span>
  );
}

function TopicBody({ topic, labels }: { topic: Topic; labels: Labels }): React.ReactElement {
  return (
    <div className="pcl-content">
      {topic.sections.map((section, index) => (
        <section key={index} className={`pcl-section pcl-section--${section.kind}`}>
          {section.heading !== "" && <h4 className="pcl-section__heading">{section.heading}</h4>}
          {/* Bereinigt in topic-parser.ts: nur Tags einer festen Liste, Text maskiert. */}
          <div className="pcl-section__body" dangerouslySetInnerHTML={{ __html: section.html }} />
        </section>
      ))}
      {topic.downloads.length > 0 && (
        <section className="pcl-section pcl-section--downloads">
          {topic.downloadsHeading !== "" && <h4 className="pcl-section__heading">{topic.downloadsHeading}</h4>}
          <ul className="pcl-downloads">
            {topic.downloads.map((download, index) => (
              <li key={`${index}-${download.href}`}>
                <a href={download.href} target="_blank" rel="noopener noreferrer" className="pcl-download">
                  {download.label}
                </a>
                <span className="pcl-download__note">{labels.portalLogin}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

export interface TopicPanelProps {
  item: ListingItem;
  source: CatalogSource;
  labels: Labels;
  /** Kopf mit Code und Bezeichnung; im Akkordeon steht beides schon in der Zeile. */
  showHeader?: boolean;
}

/**
 * Wird je V-Code mit eigenem `key` gerendert: ein anderer Code beginnt mit
 * frischem Zustand (erste Fassung, nichts geladen) statt mit dem alten.
 */
export function TopicPanel({ item, source, labels, showHeader = true }: TopicPanelProps): React.ReactElement {
  const [variantIndex, setVariantIndex] = useState(0);
  const entry = item.variants[Math.min(variantIndex, item.variants.length - 1)];
  const state = useTopic(source, entry);

  return (
    <div className="pcl-topic" data-testid="pcl-topic">
      {showHeader && (
        <header className="pcl-topic__head">
          {item.category.length > 0 && <p className="pcl-eyebrow">{item.category.join(" › ")}</p>}
          <div className="pcl-topic__codes">
            <CodeChips item={item} />
            <DriveTags item={item} />
          </div>
          <h3 className="pcl-topic__title">{entry?.title || item.title}</h3>
        </header>
      )}
      {/* Immer dieselbe Leiste: links ggf. die Fassungen, rechts der Deeplink. */}
      <div className="pcl-topic__bar">
        {item.variants.length > 1 ? (
          <div className="pcl-variants" role="group" aria-label={labels.variant}>
            {item.variants.map((variant, index) => (
              <button
                key={variant.fileName}
                type="button"
                className="pcl-variants__button"
                aria-pressed={variant === entry}
                onClick={() => setVariantIndex(index)}
              >
                {variantLabel(variant)}
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        {entry !== undefined && portfolioUrl(entry) !== null && (
          <a className="pcl-portfolio" href={portfolioUrl(entry) ?? undefined} target="_blank" rel="noopener noreferrer">
            {labels.portfolio}
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M5 2H2v10h10V9M8 2h4v4M12 2L6 8" stroke="currentColor" strokeWidth="1.6" />
            </svg>
          </a>
        )}
      </div>
      {state?.status === "loading" && <p className="pcl-status">{labels.loading}</p>}
      {state?.status === "error" && (
        <p className="pcl-status pcl-status--error" role="alert">
          {labels.topicError}
        </p>
      )}
      {state?.status === "ready" && <TopicBody topic={state.value} labels={labels} />}
    </div>
  );
}
