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
 * Das Verzeichnis des Produktkatalogs: welche Topics es je V-Code und Sprache
 * gibt, für welche Antriebsart sie gelten und in welcher Kategorie der
 * Vertriebscodestruktur sie stehen.
 *
 * Quelle ist bis zur Katalog-API die `meta.json` des Exports (Feld `topics`).
 * Ein V-Code hat je Sprache ein oder mehrere Topics: getrennte Fassungen für
 * Diesel und Elektro (0P0DI) oder mehrere Fassungen derselben Antriebsart, die
 * sich nur im Bild unterscheiden (0P1SG).
 */

/** Antriebsarten des Katalogs, unter ihrem Katalog-Code (`antriebskonzept[].code`). */
export type Drive = "diesel" | "electric";

export const DRIVE_CODES: Readonly<Record<string, Drive>> = {
  "0P4Y1": "diesel",
  "0PIB0": "electric",
};

export const DRIVES: readonly Drive[] = ["diesel", "electric"];

export interface CatalogEntry {
  vcode: string;
  /** Katalog-Schreibweise, etwa `de_DE`. */
  locale: string;
  /** Dateiname des Exports ohne Ordner, etwa `0P0BF_de_DE_….xml`. */
  fileName: string;
  /** Bezeichnung des Topics in seiner Sprache. */
  title: string;
  /** Kennung des Topics über Sprachen hinweg. */
  ioId: string;
  /** Kennung dieser Fassung im Portal: `<ioId>_<Version>_<locale>`; leer, wenn unbrauchbar. */
  topicId: string;
  drives: Drive[];
  /** Name der Antriebsart in der Sprache des Topics, je Antriebsart. */
  driveLabels: Partial<Record<Drive, string>>;
  /** Pfad in der Vertriebscodestruktur ohne Wurzel, in der Sprache des Topics. */
  category: string[];
}

export interface CatalogIndex {
  /** Je V-Code alle Topics aller Sprachen, in Reihenfolge der Quelle. */
  byCode: ReadonlyMap<string, readonly CatalogEntry[]>;
  /** Alle V-Codes, sortiert. */
  codes: readonly string[];
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const str = (value: unknown): string => (typeof value === "string" ? value.trim() : "");

/** `0P1SG`, groß geschrieben; alles andere ist kein V-Code. */
export function normalizeVcode(value: unknown): string | null {
  const code = str(value).toUpperCase();
  return /^[0-9A-Z]{5}$/.test(code) ? code : null;
}

/** „0P4Y1 – Diesel“ ohne Code: die Bezeichnung hinter dem Strich. */
function driveName(entry: Record<string, unknown>): string {
  const name = str(entry.name);
  if (name !== "") return name;
  return str(entry.value).replace(/^\S+\s*[–—-]\s*/, "");
}

function drivesOf(raw: unknown): Pick<CatalogEntry, "drives" | "driveLabels"> {
  const drives: Drive[] = [];
  const driveLabels: Partial<Record<Drive, string>> = {};
  for (const item of Array.isArray(raw) ? raw : []) {
    if (!isRecord(item)) continue;
    const drive = DRIVE_CODES[str(item.code)];
    if (drive === undefined || drives.includes(drive)) continue;
    drives.push(drive);
    driveLabels[drive] = driveName(item);
  }
  return { drives: DRIVES.filter((drive) => drives.includes(drive)), driveLabels };
}

/** Der erste Pfad der Vertriebscodestruktur, ohne die Wurzel „Vertriebscodestruktur“. */
function categoryOf(raw: unknown): string[] {
  const first = Array.isArray(raw) ? raw.find(isRecord) : undefined;
  const path = first && Array.isArray(first.path) ? first.path.map(str).filter((part) => part !== "") : [];
  return path.slice(1);
}

function entryOf(raw: unknown): CatalogEntry | null {
  if (!isRecord(raw)) return null;
  const vcode = normalizeVcode(raw.vcode);
  const locale = str(raw.locale);
  const fileName = str(raw.file).split("/").pop() ?? "";
  if (vcode === null || locale === "" || fileName === "") return null;
  return {
    vcode,
    locale,
    fileName,
    title: str(raw.topicName),
    ioId: str(raw.ioId),
    topicId: /^[0-9a-f]{32}_\d+_[a-z]{2}_[A-Z]{2}$/.test(str(raw.topicId)) ? str(raw.topicId) : "",
    ...drivesOf(raw.antriebskonzept),
    category: categoryOf(raw.vertriebscodestruktur),
  };
}

/** Liest die `meta.json` des Exports; Unbrauchbares wird übergangen, nie geworfen. */
export function parseCatalogMeta(raw: unknown): CatalogIndex {
  const byCode = new Map<string, CatalogEntry[]>();
  const topics = isRecord(raw) && Array.isArray(raw.topics) ? raw.topics : [];
  for (const item of topics) {
    const entry = entryOf(item);
    if (entry === null) continue;
    byCode.set(entry.vcode, [...(byCode.get(entry.vcode) ?? []), entry]);
  }
  return { byCode, codes: [...byCode.keys()].sort() };
}

/** Startadresse der Topics im Sales Truck Portal (Produktportfolio). */
export const PORTFOLIO_TOPIC_URL = "https://topicpilot-stp.man.eu/tpmtb1/resources/tenants/salestruckportal/webclient/#/topic/";

/** Deeplink auf diese Fassung im Produktportfolio; `null` ohne gültige Kennung. */
export function portfolioUrl(entry: Pick<CatalogEntry, "topicId">): string | null {
  return entry.topicId === "" ? null : `${PORTFOLIO_TOPIC_URL}${entry.topicId}`;
}
