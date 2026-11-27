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
 * Aus den gewählten V-Codes und dem Katalogverzeichnis wird die Liste, die das
 * Widget zeigt: je V-Code ein Eintrag in der Sprache der Seite, gefiltert nach
 * Antriebsart.
 *
 * Fassungen eines V-Codes mit derselben Antriebsart unterscheiden sich im
 * Export nur im Bild; ohne Bilder zeigt das Widget davon die erste. Getrennte
 * Fassungen für Diesel und Elektro bleiben als Varianten erhalten.
 */

import { CatalogEntry, CatalogIndex, DRIVES, Drive } from "./catalog-index";

export type DriveFilter = "all" | Drive;

export interface ListingItem {
  vcode: string;
  title: string;
  /** Pfad in der Vertriebscodestruktur ohne Wurzel. */
  category: string[];
  /** Alle Antriebsarten, für die eine der Varianten gilt. */
  drives: Drive[];
  /** Je Antriebs-Kombination eine Fassung, in Reihenfolge des Katalogs. */
  variants: CatalogEntry[];
}

export interface Listing {
  items: ListingItem[];
  /** Gewählte V-Codes, die der Katalog nicht kennt. */
  missing: string[];
}

const languageOf = (locale: string): string => locale.slice(0, 2).toLowerCase();

/** `de-DE`, `de_de` oder `de` → Vergleichsform `de_DE` bzw. `de`. */
function canonical(locale: string | undefined): string {
  const [lang = "", region = ""] = (locale ?? "").trim().split(/[-_]/);
  return region === "" ? lang.toLowerCase() : `${lang.toLowerCase()}_${region.toUpperCase()}`;
}

/** Fallback, wenn es das Topic in der Sprache der Seite nicht gibt. */
const FALLBACK_LOCALES = ["en_GB", "de_DE"];

/**
 * Die Katalogsprache für die Sprache der Seite: genau, dann dieselbe Sprache
 * in anderer Region, dann Englisch, Deutsch, sonst die erste vorhandene.
 */
export function resolveLocale(contentLanguage: string | undefined, available: readonly string[]): string | null {
  if (available.length === 0) return null;
  const wanted = canonical(contentLanguage);
  const exact = available.find((locale) => canonical(locale) === wanted);
  if (exact !== undefined) return exact;
  const sameLanguage = available.find((locale) => languageOf(locale) === languageOf(wanted));
  if (wanted !== "" && sameLanguage !== undefined) return sameLanguage;
  return FALLBACK_LOCALES.find((locale) => available.includes(locale)) ?? available[0];
}

const drivesKey = (entry: CatalogEntry): string => entry.drives.join("+");

function variantsFor(entries: readonly CatalogEntry[], filter: DriveFilter): CatalogEntry[] {
  const seen = new Set<string>();
  const variants: CatalogEntry[] = [];
  for (const entry of entries) {
    if (filter !== "all" && !entry.drives.includes(filter)) continue;
    const key = drivesKey(entry);
    if (seen.has(key)) continue;
    seen.add(key);
    variants.push(entry);
  }
  return variants;
}

/** Die Einträge eines V-Codes in der passenden Sprache. */
export function entriesInLocale(
  entries: readonly CatalogEntry[],
  contentLanguage: string | undefined,
): CatalogEntry[] {
  const locales = [...new Set(entries.map((entry) => entry.locale))];
  const locale = resolveLocale(contentLanguage, locales);
  return entries.filter((entry) => entry.locale === locale);
}

export function buildListing(
  codes: readonly string[],
  index: CatalogIndex,
  contentLanguage: string | undefined,
  filter: DriveFilter,
): Listing {
  const items: ListingItem[] = [];
  const missing: string[] = [];
  for (const vcode of codes) {
    const entries = index.byCode.get(vcode);
    if (entries === undefined || entries.length === 0) {
      missing.push(vcode);
      continue;
    }
    // Erst nach Antriebsart, dann nach Sprache: Fehlt die passende Fassung in
    // der Sprache der Seite, kommt sie aus der Rückfallsprache statt zu fehlen.
    const matching = filter === "all" ? entries : entries.filter((entry) => entry.drives.includes(filter));
    const variants = variantsFor(entriesInLocale(matching, contentLanguage), filter);
    if (variants.length === 0) continue;
    const drives = DRIVES.filter((drive) => variants.some((variant) => variant.drives.includes(drive)));
    items.push({ vcode, title: variants[0].title || vcode, category: variants[0].category, drives, variants });
  }
  return { items, missing };
}

/** Die Antriebsarten, nach denen sich die gewählten V-Codes filtern lassen, mit Bezeichnung. */
export function driveOptions(
  codes: readonly string[],
  index: CatalogIndex,
  contentLanguage: string | undefined,
): { drive: Drive; label: string }[] {
  const labels = new Map<Drive, string>();
  for (const vcode of codes) {
    for (const entry of entriesInLocale(index.byCode.get(vcode) ?? [], contentLanguage)) {
      for (const drive of entry.drives) {
        if (!labels.has(drive)) labels.set(drive, entry.driveLabels[drive] ?? drive);
      }
    }
  }
  return DRIVES.filter((drive) => labels.has(drive)).map((drive) => ({ drive, label: labels.get(drive) ?? drive }));
}

/** Die oberste Kategorie eines Eintrags: Grundlage des Themenfilters. */
export const topCategory = (item: ListingItem): string => item.category[0] ?? "";

/** Die obersten Kategorien in Reihenfolge des ersten Auftretens. */
export function categoriesOf(items: readonly ListingItem[]): string[] {
  return [...new Set(items.map(topCategory).filter((category) => category !== ""))];
}
