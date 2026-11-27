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
 * Die zwei Gestaltungen aus dem Konzept (Varianten C und D):
 *
 * - **Katalog-Browser**: links Suche und Codeliste, rechts das gewählte Topic;
 *   der Kategoriefilter steht über dem Topic auf Höhe der Suche.
 * - **Aufklappliste**: eine Zeile je Code, aufgeklappt das Topic; Suche und
 *   Kategoriefilter in einer Leiste darüber, gleich hoch.
 */

import React, { useEffect, useId, useRef, useState } from "react";

import type { CatalogSource } from "../catalog/catalog-source";
import type { ListingItem } from "../catalog/listing-model";
import type { Labels } from "../labels";
import { FilterBar, FilterOption } from "./hscroll";
import { CodeChips, DriveTags, TopicPanel } from "./topic-panel";

export interface LayoutProps {
  visible: readonly ListingItem[];
  source: CatalogSource;
  labels: Labels;
  query: string;
  onQueryChange: (query: string) => void;
  categories: readonly FilterOption[];
  category: string;
  onCategoryChange: (category: string) => void;
  showSearch: boolean;
  /** Aufklappliste: sichtbare Einträge vor „Weitere n einblenden“; 0 zeigt alle. */
  listLimit: number;
}

const SearchIcon = (): React.ReactElement => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.6" />
    <path d="M11 11l3.5 3.5" stroke="currentColor" strokeWidth="1.6" />
  </svg>
);

function SearchBox({ labels, query, onQueryChange, className }: Pick<LayoutProps, "labels" | "query" | "onQueryChange"> & { className: string }): React.ReactElement {
  return (
    <label className={`pcl-search ${className}`}>
      <SearchIcon />
      <input
        type="search"
        value={query}
        placeholder={labels.searchPlaceholder}
        aria-label={labels.search}
        onChange={(event) => onQueryChange(event.target.value)}
      />
    </label>
  );
}

function CategoryBar(props: LayoutProps & { className: string }): React.ReactElement | null {
  if (props.categories.length === 0) return <div className={props.className} />;
  return (
    <FilterBar
      className={props.className}
      label={props.labels.category}
      options={props.categories}
      value={props.category}
      onChange={props.onCategoryChange}
      backLabel={props.labels.scrollBack}
      forwardLabel={props.labels.scrollForward}
    />
  );
}

const Empty = ({ labels }: { labels: Labels }): React.ReactElement => (
  <p className="pcl-status" role="status">
    {labels.noResults}
  </p>
);

const ToggleChevron = (): React.ReactElement => (
  <svg className="pcl-browser__chevron" width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
    <path d="M3 7l6 6 6-6" stroke="currentColor" strokeWidth="2" />
  </svg>
);

interface CodeToggleProps {
  current: ListingItem | undefined;
  labels: Labels;
  open: boolean;
  controls: string;
  onToggle: () => void;
}

/**
 * Nur auf schmalem Platz sichtbar (Stylesheet, `@container`): der gewählte
 * Code als Kopf der Liste. Er klappt die Liste, wie sie ist, auf und zu —
 * kein `select` (Vorgabe 27.11.2026).
 */
function CodeToggle({ current, labels, open, controls, onToggle }: CodeToggleProps): React.ReactElement {
  return (
    <button type="button" className="pcl-browser__toggle" aria-expanded={open} aria-controls={controls} onClick={onToggle}>
      {current === undefined ? (
        <span className="pcl-browser__title pcl-browser__title--wide">{labels.codes}</span>
      ) : (
        <>
          <span className="pcl-sr-only">{`${labels.codes}: `}</span>
          <span className="pcl-browser__code">{current.vcode}</span>
          <span className="pcl-browser__title">{current.title}</span>
        </>
      )}
      <ToggleChevron />
    </button>
  );
}

export function BrowserLayout(props: LayoutProps): React.ReactElement {
  const { visible, labels } = props;
  const [selected, setSelected] = useState<string | null>(null);
  // Nur auf schmalem Platz wirksam; daneben steht die Liste immer offen.
  const [listOpen, setListOpen] = useState(false);
  const listId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const current = visible.find((item) => item.vcode === selected) ?? visible[0];
  const hasBar = props.showSearch || props.categories.length > 0;

  const choose = (vcode: string): void => {
    setSelected(vcode);
    setListOpen(false);
  };
  const closeOnEscape = (event: React.KeyboardEvent): void => {
    if (event.key !== "Escape" || !listOpen) return;
    setListOpen(false);
    listRef.current?.querySelector<HTMLElement>(".pcl-browser__toggle")?.focus();
  };

  return (
    <div className={`pcl-browser${hasBar ? "" : " pcl-browser--bare"}`} data-testid="pcl-browser">
      {hasBar && (props.showSearch ? <SearchBox {...props} className="pcl-browser__search" /> : <div className="pcl-browser__search" />)}
      {hasBar && <CategoryBar {...props} className="pcl-browser__filter" />}
      <div className={`pcl-browser__list${listOpen ? " is-open" : ""}`} onKeyDown={closeOnEscape} ref={listRef}>
        <CodeToggle
          current={current}
          labels={labels}
          open={listOpen}
          controls={listId}
          onToggle={() => setListOpen((open) => !open)}
        />
        <nav id={listId} className="pcl-browser__codes" aria-label={labels.codes}>
          {visible.length === 0 ? (
            <Empty labels={labels} />
          ) : (
            <ul className="pcl-browser__items">
              {visible.map((item) => (
                <li key={item.vcode}>
                  <button
                    type="button"
                    aria-current={item === current ? "true" : undefined}
                    className="pcl-browser__item"
                    onClick={() => choose(item.vcode)}
                  >
                    <span className="pcl-browser__code">{item.vcode}</span>
                    <span className="pcl-browser__title">{item.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </nav>
      </div>
      <div className="pcl-browser__pane">
        {current !== undefined && <TopicPanel key={current.vcode} item={current} source={props.source} labels={labels} />}
      </div>
    </div>
  );
}

function AccordionRow({ item, open, onToggle, ...props }: LayoutProps & { item: ListingItem; open: boolean; onToggle: () => void }): React.ReactElement {
  const id = useId();
  return (
    <div className={`pcl-accordion__row${open ? " is-open" : ""}`}>
      <h3 className="pcl-accordion__heading">
        <button
          type="button"
          id={`${id}-button`}
          className="pcl-accordion__summary"
          aria-expanded={open}
          aria-controls={open ? `${id}-panel` : undefined}
          onClick={onToggle}
        >
          <span className="pcl-accordion__codes">
            <CodeChips item={item} />
          </span>
          <span className="pcl-accordion__title">{item.title}</span>
          <DriveTags item={item} />
          <span className="pcl-accordion__toggle" aria-hidden="true" />
        </button>
      </h3>
      {open && (
        <div id={`${id}-panel`} role="region" aria-labelledby={`${id}-button`} className="pcl-accordion__panel">
          <TopicPanel key={item.vcode} item={item} source={props.source} labels={props.labels} showHeader={false} />
        </div>
      )}
    </div>
  );
}

export function AccordionLayout(props: LayoutProps): React.ReactElement {
  const { visible, labels } = props;
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const [expanded, setExpanded] = useState(false);
  const limit = props.listLimit;
  const hidden = limit > 0 && visible.length > limit ? visible.length - limit : 0;
  const shown = expanded || hidden === 0 ? visible : visible.slice(0, limit);
  // Eine Suche klappt ihren einzigen Treffer auf, statt ihn zu verstecken.
  const onlyMatch = visible.length === 1 ? visible[0].vcode : null;
  useEffect(() => {
    if (onlyMatch !== null) setOpen((previous) => (previous.has(onlyMatch) ? previous : new Set(previous).add(onlyMatch)));
  }, [onlyMatch]);

  const toggle = (vcode: string) =>
    setOpen((previous) => {
      const next = new Set(previous);
      if (next.has(vcode)) next.delete(vcode);
      else next.add(vcode);
      return next;
    });

  return (
    <div className="pcl-accordion" data-testid="pcl-accordion">
      {(props.showSearch || props.categories.length > 0) && (
        <div className="pcl-toolbar">
          {props.showSearch && <SearchBox {...props} className="pcl-toolbar__search" />}
          {props.categories.length > 0 && <CategoryBar {...props} className="pcl-toolbar__filter" />}
        </div>
      )}
      <div className="pcl-accordion__list">
        {visible.length === 0 && <Empty labels={labels} />}
        {shown.map((item) => (
          <AccordionRow key={item.vcode} {...props} item={item} open={open.has(item.vcode)} onToggle={() => toggle(item.vcode)} />
        ))}
      </div>
      {hidden > 0 && (
        <button type="button" className="pcl-more" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}>
          {expanded ? labels.showLess : labels.showMore(hidden)}
        </button>
      )}
    </div>
  );
}
