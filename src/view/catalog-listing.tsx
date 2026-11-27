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
 * Der Block auf der Seite: Überschrift, Antriebsfilter und die gewählte
 * Gestaltung. Der Antriebsfilter wirkt vor Kategorie und Suche; Kategorien
 * ohne Treffer verschwinden.
 */

import React, { useMemo, useState } from "react";

import { useHotStyle } from "@shared/hot-style";

import type { CatalogIndex } from "../catalog/catalog-index";
import type { CatalogSource } from "../catalog/catalog-source";
import { DriveFilter, ListingItem, buildListing, categoriesOf, driveOptions, topCategory } from "../catalog/listing-model";
import { Labels, labelsFor } from "../labels";
import type { ListingConfig } from "../listing-config";
import css from "../styles/catalog-listing.scss";
import { FilterBar, FilterOption } from "./hscroll";
import { AccordionLayout, BrowserLayout, LayoutProps } from "./layouts";
import { useCatalogIndex } from "./use-catalog";
import { useReaderLanguage } from "./use-reader-language";

export const WIDGET_TAG = "product-catalog-listing";

export interface CatalogListingProps {
  config: ListingConfig;
  contentLanguage?: string;
  source: CatalogSource;
  /** Im Studio und in der Vorschau: unbekannte Codes und leere Blöcke ansagen. */
  editing?: boolean;
}

const ALL = "all";

/** Sucht in Code, Bezeichnung und Kategorie – also in dem, was ohne Nachladen bekannt ist. */
function matches(item: ListingItem, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (needle === "") return true;
  const haystack = `${item.vcode} ${item.title} ${item.category.join(" ")}`.toLowerCase();
  return needle.split(/\s+/).every((word) => haystack.includes(word));
}

function categoryOptions(items: readonly ListingItem[], labels: Labels): FilterOption[] {
  const categories = categoriesOf(items);
  if (categories.length < 2) return [];
  return [
    { id: ALL, label: labels.all, count: items.length },
    ...categories.map((category) => ({ id: category, label: category, count: items.filter((item) => topCategory(item) === category).length })),
  ];
}

interface ReadyProps extends CatalogListingProps {
  index: CatalogIndex;
  labels: Labels;
}

function ReadyListing({ config, contentLanguage, source, editing, index, labels }: ReadyProps): React.ReactElement | null {
  const [drive, setDrive] = useState<DriveFilter>(config.drive);
  const [category, setCategory] = useState(ALL);
  const [query, setQuery] = useState("");

  const drives = useMemo(() => driveOptions(config.codes, index, contentLanguage), [config.codes, index, contentLanguage]);
  // Gibt es die gewählte Antriebsart unter den Codes nicht, gilt „Alle“.
  const activeDrive: DriveFilter = drive !== ALL && !drives.some((option) => option.drive === drive) ? ALL : drive;
  const listing = useMemo(() => buildListing(config.codes, index, contentLanguage, activeDrive), [config.codes, index, contentLanguage, activeDrive]);
  const categories = config.showCategoryFilter ? categoryOptions(listing.items, labels) : [];
  const activeCategory = categories.some((option) => option.id === category) ? category : ALL;
  const visible = useMemo(
    () => listing.items.filter((item) => (activeCategory === ALL || topCategory(item) === activeCategory) && matches(item, query)),
    [listing.items, activeCategory, query],
  );

  if (config.codes.length === 0) {
    return editing ? <p className="pcl-status">Noch keine V-Codes gewählt. Füge sie im Fenster „Produktcodes“ hinzu.</p> : null;
  }

  const layoutProps: LayoutProps = {
    visible,
    source,
    labels,
    query,
    onQueryChange: setQuery,
    categories,
    category: activeCategory,
    onCategoryChange: setCategory,
    showSearch: config.showSearch,
    listLimit: config.listLimit,
  };
  const driveFilter: FilterOption[] = [
    { id: ALL, label: labels.all },
    ...drives.map((option) => ({ id: option.drive, label: option.label })),
  ];

  return (
    <>
      {(config.heading.trim() !== "" || (config.showDriveFilter && drives.length > 1)) && (
        <div className="pcl-head">
          {config.heading.trim() !== "" && <h2 className="pcl-heading">{config.heading.trim()}</h2>}
          {config.showDriveFilter && drives.length > 1 && (
            <div className="pcl-drive-filter">
              <span className="pcl-drive-filter__label">{labels.drive}</span>
              <FilterBar
                className="pcl-drive-filter__bar"
                label={labels.drive}
                options={driveFilter}
                value={activeDrive}
                onChange={(id) => setDrive(id as DriveFilter)}
                backLabel={labels.scrollBack}
                forwardLabel={labels.scrollForward}
              />
            </div>
          )}
        </div>
      )}
      <p className="pcl-sr-only" role="status" aria-live="polite">
        {visible.length} {labels.codes}
      </p>
      {editing && listing.missing.length > 0 && (
        <p className="pcl-status pcl-status--warning">Nicht im Katalog: {listing.missing.join(", ")}</p>
      )}
      {config.layout === "accordion" ? <AccordionLayout {...layoutProps} /> : <BrowserLayout {...layoutProps} />}
    </>
  );
}

export function CatalogListing(props: CatalogListingProps): React.ReactElement {
  const liveCss = useHotStyle(css, WIDGET_TAG, "styles/catalog-listing.scss");
  const language = useReaderLanguage(props.contentLanguage);
  const labels = labelsFor(language ?? props.contentLanguage);
  const state = useCatalogIndex(props.source);
  const ready = state.status === "ready" && language !== undefined;

  return (
    <div className="pcl" data-testid="pcl">
      <style>{liveCss}</style>
      {(state.status === "loading" || (state.status === "ready" && !ready)) && <p className="pcl-status">{labels.loading}</p>}
      {state.status === "error" && (
        <p className="pcl-status pcl-status--error" role="alert">
          {labels.loadError}
        </p>
      )}
      {/* Neu aufgesetzt, wenn die Redaktion den Start-Antrieb ändert: sonst bliebe die Vorschau beim alten. */}
      {state.status === "ready" && ready && (
        <ReadyListing key={props.config.drive} {...props} contentLanguage={language} index={state.value} labels={labels} />
      )}
    </div>
  );
}
