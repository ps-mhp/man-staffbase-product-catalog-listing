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
 * Das Fenster „Produktcodes“ am Feld `catalog-listing-config`.
 *
 * Hier im Seitenbündel stehen nur Prüfung, Status und Hilfe – der Rahmen
 * braucht sie, bevor der Editor da ist. Der Editor selbst (react-aria,
 * Tailwind) kommt erst, wenn das Fenster aufgeht.
 */

import * as React from "react";
import { PackageSearch } from "lucide-react";

import type { ValidationIssue } from "@man/config-ui/shell/shell-context";
import { FieldModalShellOptions, startFieldModalInjector } from "@shared/config-modal";

import { CONFIG_ATTRIBUTE } from "./configuration-schema";
import { ListingConfig, parseListingConfig, serializeListingConfig } from "./listing-config";

const LazyListingEditor = React.lazy(() =>
  import("./editor/listing-editor").then((module) => ({ default: module.ListingEditor })),
);

const LOADING = <p className="p-6 text-sm text-muted-foreground">Editor wird geladen …</p>;

export const CODES_ISSUE = "codes";

/** Ohne Code zeigte die Seite nichts. */
export function validateListing(config: ListingConfig): ValidationIssue[] {
  return config.codes.length === 0 ? [{ id: CODES_ISSUE, message: "Kein V-Code gewählt" }] : [];
}

const SETTING_NAMES: [keyof ListingConfig, string][] = [
  ["layout", "Gestaltung"],
  ["drive", "Start-Antrieb"],
  ["showDriveFilter", "Antriebsfilter"],
  ["showCategoryFilter", "Kategoriefilter"],
  ["showSearch", "Suche"],
  ["heading", "Überschrift"],
  ["listLimit", "Sichtbare Einträge"],
];

/** Was sich gegenüber dem übernommenen Stand geändert hat, etwa „Codes und Gestaltung geändert“. */
export function listingChangesStatus(draft: ListingConfig, saved: ListingConfig): string | undefined {
  const parts = [
    ...(draft.codes.join() !== saved.codes.join() ? ["Codes"] : []),
    ...SETTING_NAMES.filter(([key]) => draft[key] !== saved[key]).map(([, name]) => name),
  ];
  if (parts.length === 0) return undefined;
  const joined = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} und ${parts[parts.length - 1]}`;
  return `${joined} geändert`;
}

const HELP = (
  <ul className="flex list-disc flex-col gap-2 pl-5">
    <li>
      Unter <strong>Codes hinzufügen</strong> nach Code oder Bezeichnung suchen, oder eine Liste von V-Codes einfügen
      (getrennt durch Leerzeichen, Komma oder Zeilen).
    </li>
    <li>Die Reihenfolge links ist die Reihenfolge auf der Seite; Einträge lassen sich ziehen.</li>
    <li>
      Bezeichnung, Kategorie und Inhalt kommen aus dem Produktkatalog, in der Sprache der Seite. Gespeichert werden nur
      die Codes.
    </li>
    <li>
      Der <strong>Antriebsfilter</strong> wählt je Code die passende Fassung (Diesel oder Elektro); Codes ohne passende
      Fassung blendet er aus.
    </li>
    <li>Bilder des Katalogs erscheinen noch nicht; PDF-Downloads brauchen eine Anmeldung im Sales Truck Portal.</li>
  </ul>
);

export const listingEditorShell: FieldModalShellOptions<ListingConfig> = {
  widgetName: "Product Catalog Listing",
  title: "Produktcodes",
  icon: PackageSearch,
  preview: true,
  help: HELP,
  statusText: listingChangesStatus,
  validate: validateListing,
};

/** Läuft die Seite im Studio – und nicht als veröffentlichte Seite? */
export function isStudioPage(location: Location = window.location): boolean {
  return location.pathname.startsWith("/studio/");
}

/**
 * Wartet auf den Konfigurationsdialog und setzt das Fenster an die Stelle von
 * `catalog-listing-config`.
 *
 * @returns eine Funktion, die die Beobachtung beendet und alles abbaut.
 */
export function startListingDialog(root: ParentNode = document): () => void {
  return startFieldModalInjector<ListingConfig>({
    fieldKey: CONFIG_ATTRIBUTE,
    root,
    reopenLabel: "Produktcodes bearbeiten",
    modalTestId: "catalog-listing-editor-modal",
    reopenTestId: "catalog-listing-editor-reopen",
    parse: parseListingConfig,
    serialize: serializeListingConfig,
    shell: listingEditorShell,
    render: ({ value, onChange }) => (
      <React.Suspense fallback={LOADING}>
        <LazyListingEditor value={value} onChange={onChange} />
      </React.Suspense>
    ),
  });
}
