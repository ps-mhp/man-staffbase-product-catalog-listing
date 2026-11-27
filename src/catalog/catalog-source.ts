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
 * Woher das Widget den Katalog liest.
 *
 * Bis zur Katalog-API stellt eine Sammlung der Staffbase-Mediathek den Export
 * bereit: `meta.json` als Verzeichnis und je Topic eine XHTML-Datei. Beides
 * wird mit der Sitzung des Lesers geladen; die Dateien sind nicht
 * veröffentlicht und bleiben hinter der Staffbase-Anmeldung.
 *
 * Die API ersetzt später nur diese Datei: Ansichten und Editor kennen allein
 * {@link CatalogSource}.
 */

import { CatalogEntry, CatalogIndex, parseCatalogMeta } from "./catalog-index";
import { Topic, parseTopicXml } from "./topic-parser";

export interface CatalogSource {
  /** Das Verzeichnis aller V-Codes; einmal je Seite geladen. */
  loadIndex(): Promise<CatalogIndex>;
  /** Der Inhalt eines Topics; je Topic einmal geladen. */
  loadTopic(entry: CatalogEntry): Promise<Topic>;
}

/** Sammlung „Produktkatalog-Export“ auf truck (27.11.2026). */
export const DEFAULT_COLLECTION_ID = "6b095e08d842a37574267134";

export const META_FILE_NAME = "meta.json";

const PAGE_SIZE = 100;
/** Schutz gegen einen Cursor, der nie endet: 100 Seiten à 100 Dateien. */
const MAX_PAGES = 100;

/**
 * Vergleichsform eines Dateinamens. Die Mediathek ersetzt beim Hochladen
 * Zeichen wie `+`, `:` und doppelte Unterstriche; verglichen werden deshalb nur
 * Buchstaben und Ziffern in Unicode-NFC, getrennt durch einen Unterstrich.
 */
export function normalizeFileName(name: string): string {
  return name
    .normalize("NFC")
    .replace(/\.(xml|json)$/i, "")
    .replace(/[^\p{L}\p{N}]+/gu, "_")
    .replace(/^_+|_+$/g, "");
}

interface CollectionPage {
  entries?: { fileName?: unknown; original?: { url?: unknown } }[];
  cursor?: unknown;
}

type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

const INIT: RequestInit = { credentials: "same-origin", headers: { Accept: "application/json" } };

async function readJson<T>(fetchImpl: FetchLike, url: string): Promise<T> {
  const response = await fetchImpl(url, INIT);
  if (!response.ok) throw new Error(`HTTP ${response.status} für ${url}`);
  return (await response.json()) as T;
}

/** Alle Dateien der Sammlung: Vergleichsform des Namens → Adresse. */
async function listFiles(fetchImpl: FetchLike, collectionId: string): Promise<Map<string, string>> {
  const files = new Map<string, string>();
  let cursor = "";
  for (let page = 0; page < MAX_PAGES; page++) {
    const query = `limit=${PAGE_SIZE}${cursor === "" ? "" : `&cursor=${encodeURIComponent(cursor)}`}`;
    const body = await readJson<CollectionPage>(
      fetchImpl,
      `/api/medialibrary/collections/${encodeURIComponent(collectionId)}/entries?${query}`,
    );
    const entries = Array.isArray(body.entries) ? body.entries : [];
    for (const entry of entries) {
      const url = entry.original?.url;
      if (typeof entry.fileName === "string" && typeof url === "string") files.set(normalizeFileName(entry.fileName), url);
    }
    if (typeof body.cursor !== "string" || body.cursor === "" || entries.length === 0) return files;
    // Ein Cursor, der sich nicht bewegt, käme nie ans Ende.
    if (body.cursor === cursor) throw new Error(`Sammlung ${collectionId}: Cursor bewegt sich nicht`);
    cursor = body.cursor;
  }
  throw new Error(`Sammlung ${collectionId}: mehr als ${MAX_PAGES * PAGE_SIZE} Dateien`);
}

/** Merkt sich ein Versprechen, vergisst es aber, wenn es scheitert – der nächste Aufruf versucht es neu. */
function remember<K, V>(cache: Map<K, Promise<V>>, key: K, load: () => Promise<V>): Promise<V> {
  const known = cache.get(key);
  if (known !== undefined) return known;
  const promise = load().catch((error: unknown) => {
    cache.delete(key);
    throw error;
  });
  cache.set(key, promise);
  return promise;
}

export interface CollectionSourceOptions {
  collectionId?: string;
  fetchImpl?: FetchLike;
}

export function createCollectionSource(options: CollectionSourceOptions = {}): CatalogSource {
  const collectionId = options.collectionId ?? DEFAULT_COLLECTION_ID;
  const fetchImpl: FetchLike = options.fetchImpl ?? ((input, init) => fetch(input, init));
  const fileCache = new Map<string, Promise<Map<string, string>>>();
  const indexCache = new Map<string, Promise<CatalogIndex>>();
  const topicCache = new Map<string, Promise<Topic>>();

  const files = (): Promise<Map<string, string>> => remember(fileCache, collectionId, () => listFiles(fetchImpl, collectionId));

  const urlOf = async (fileName: string): Promise<string> => {
    const url = (await files()).get(normalizeFileName(fileName));
    if (url === undefined) throw new Error(`${fileName} fehlt in der Sammlung ${collectionId}`);
    return url;
  };

  return {
    loadIndex: () =>
      remember(indexCache, collectionId, async () => parseCatalogMeta(await readJson<unknown>(fetchImpl, await urlOf(META_FILE_NAME)))),
    loadTopic: (entry) =>
      remember(topicCache, entry.fileName, async () => {
        const url = await urlOf(entry.fileName);
        const response = await fetchImpl(url, { credentials: "same-origin" });
        if (!response.ok) throw new Error(`HTTP ${response.status} für ${entry.fileName}`);
        return parseTopicXml(await response.text());
      }),
  };
}

let sharedSource: CatalogSource | null = null;

/** Eine Quelle für alle Blöcke der Seite: Verzeichnis und Topics werden nur einmal geladen. */
export function sharedCatalogSource(): CatalogSource {
  sharedSource ??= createCollectionSource();
  return sharedSource;
}
