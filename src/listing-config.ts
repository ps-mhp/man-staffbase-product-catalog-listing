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
 * Die Konfiguration eines Blocks in einem Attribut: `catalog-listing-config`,
 * kodiert wie die übrigen JSON-Attribute (`@shared/payload`).
 *
 * Gespeichert werden nur die V-Codes und die Darstellung. Bezeichnungen und
 * Inhalte kommen beim Laden aus dem Katalog – so zeigt die Seite immer den
 * aktuellen Stand und jede Sprache.
 */

import { decodePayload, encodePayload } from "@shared/payload";

import { normalizeVcode } from "./catalog/catalog-index";
import type { DriveFilter } from "./catalog/listing-model";

export type ListingLayout = "browser" | "accordion";

export const LAYOUTS: readonly ListingLayout[] = ["browser", "accordion"];

/** Höchstzahl je Block: Mehr ist keine Liste mehr, sondern der Katalog. */
export const MAX_CODES = 200;

export interface ListingConfig {
  /** V-Codes in der Reihenfolge der Redaktion, ohne Doppelte. */
  codes: string[];
  layout: ListingLayout;
  /** Antriebsart, mit der die Seite startet. */
  drive: DriveFilter;
  showDriveFilter: boolean;
  showCategoryFilter: boolean;
  showSearch: boolean;
  /** Überschrift über dem Block; leer: keine. */
  heading: string;
  /** Aufklappliste: so viele Einträge, dann „Weitere n einblenden“; 0 zeigt alle. */
  listLimit: number;
}

export const DEFAULT_CONFIG: ListingConfig = {
  codes: [],
  layout: "browser",
  drive: "all",
  showDriveFilter: true,
  showCategoryFilter: true,
  showSearch: true,
  heading: "",
  listLimit: 5,
};

/** Größte einstellbare Zahl sichtbarer Einträge; mehr ist „alle“ (0). */
export const MAX_LIST_LIMIT = 50;

/** Gespeicherte Zahl sichtbarer Einträge; Unbrauchbares wird zur Vorgabe, 0 heißt „alle“. */
export function clampListLimit(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return DEFAULT_CONFIG.listLimit;
  return Math.min(Math.floor(value), MAX_LIST_LIMIT);
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const DRIVE_FILTERS: readonly DriveFilter[] = ["all", "diesel", "electric"];

/** Gültige V-Codes, groß geschrieben, ohne Doppelte, höchstens {@link MAX_CODES}. */
export function cleanCodes(values: readonly unknown[]): string[] {
  const codes: string[] = [];
  for (const value of values) {
    const code = normalizeVcode(value);
    if (code !== null && !codes.includes(code)) codes.push(code);
  }
  return codes.slice(0, MAX_CODES);
}

/** V-Codes aus eingefügtem Text: getrennt durch Leerzeichen, Komma, Semikolon oder Zeilen. */
export function codesFromText(text: string): string[] {
  return cleanCodes(text.split(/[\s,;]+/));
}

const bool = (value: unknown, fallback: boolean): boolean => (typeof value === "boolean" ? value : fallback);

function configOf(value: Record<string, unknown>): ListingConfig {
  return {
    codes: Array.isArray(value.codes) ? cleanCodes(value.codes) : [],
    layout: LAYOUTS.includes(value.layout as ListingLayout) ? (value.layout as ListingLayout) : DEFAULT_CONFIG.layout,
    drive: DRIVE_FILTERS.includes(value.drive as DriveFilter) ? (value.drive as DriveFilter) : DEFAULT_CONFIG.drive,
    showDriveFilter: bool(value.showDriveFilter, DEFAULT_CONFIG.showDriveFilter),
    showCategoryFilter: bool(value.showCategoryFilter, DEFAULT_CONFIG.showCategoryFilter),
    showSearch: bool(value.showSearch, DEFAULT_CONFIG.showSearch),
    heading: typeof value.heading === "string" ? value.heading : "",
    listLimit: clampListLimit(value.listLimit),
  };
}

/** Liest das Attribut; Leeres und Kaputtes ergibt die Vorgaben. */
export function parseListingConfig(raw: unknown): ListingConfig {
  if (typeof raw !== "string" || raw.trim() === "") return { ...DEFAULT_CONFIG };
  const text = decodePayload(raw.trim()) ?? raw.trim();
  try {
    const value: unknown = JSON.parse(text);
    return isRecord(value) ? configOf(value) : { ...DEFAULT_CONFIG };
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

export function serializeListingConfig(config: ListingConfig): string {
  return encodePayload(JSON.stringify({ ...config, codes: cleanCodes(config.codes) }));
}
