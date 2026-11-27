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
 * Die wenigen Texte, die das Widget selbst schreibt. Überschriften,
 * Kategorien und Antriebsarten kommen übersetzt aus dem Katalog; hier steht
 * nur die Bedienung, auf Deutsch und Englisch (Rückfall für alle übrigen
 * Sprachen).
 */

export interface Labels {
  search: string;
  searchPlaceholder: string;
  all: string;
  drive: string;
  category: string;
  codes: string;
  loading: string;
  loadError: string;
  topicError: string;
  noResults: string;
  scrollBack: string;
  scrollForward: string;
  portalLogin: string;
  variant: string;
  portfolio: string;
  showMore: (hidden: number) => string;
  showLess: string;
}

const DE: Labels = {
  search: "Codes durchsuchen",
  searchPlaceholder: "Code, Bezeichnung oder Kategorie",
  all: "Alle",
  drive: "Antrieb",
  category: "Kategorie",
  codes: "V-Codes",
  loading: "Produktkatalog wird geladen …",
  loadError: "Der Produktkatalog ist gerade nicht erreichbar. Bitte lade die Seite später neu.",
  topicError: "Dieser Inhalt ließ sich nicht laden.",
  noResults: "Kein Code passt zu dieser Auswahl.",
  scrollBack: "Zurückblättern",
  scrollForward: "Weiterblättern",
  portalLogin: "Anmeldung im Sales Truck Portal nötig",
  variant: "Fassung",
  portfolio: "Im Produktportfolio öffnen",
  showMore: (hidden) => (hidden === 1 ? "Weiteren Eintrag einblenden" : `Weitere ${hidden} Einträge einblenden`),
  showLess: "Weniger Einträge anzeigen",
};

const EN: Labels = {
  search: "Search codes",
  searchPlaceholder: "Code, name or category",
  all: "All",
  drive: "Drive",
  category: "Category",
  codes: "V-codes",
  loading: "Loading product catalogue …",
  loadError: "The product catalogue is not available right now. Please reload the page later.",
  topicError: "This content could not be loaded.",
  noResults: "No code matches this selection.",
  scrollBack: "Scroll back",
  scrollForward: "Scroll forward",
  portalLogin: "Requires Sales Truck Portal login",
  variant: "Version",
  portfolio: "Open in product portfolio",
  showMore: (hidden) => (hidden === 1 ? "Show 1 more entry" : `Show ${hidden} more entries`),
  showLess: "Show fewer entries",
};

export function labelsFor(contentLanguage: string | undefined): Labels {
  return (contentLanguage ?? "").toLowerCase().startsWith("de") ? DE : EN;
}
