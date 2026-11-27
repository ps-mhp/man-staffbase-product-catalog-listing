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
 * Liest ein Topic des Produktkatalogs (XHTML-Export von TopicPilot) in die
 * Abschnitte, die das Widget zeigt.
 *
 * Der Export gliedert ein Topic in Abschnitte `section[data-type=PK-…]`; die
 * Überschrift steht jeweils in einem eigenen Abschnitt `PK-title` davor
 * („KUNDENNUTZEN“, in der Sprache des Topics). Bilder und Verweise des
 * Katalogs sind nur mit Anmeldung am Sales Truck Portal abrufbar und fallen
 * weg; PDF-Downloads bleiben als Verweis.
 *
 * Der Inhalt wird nicht übernommen, sondern neu geschrieben: nur Absätze,
 * Listen, Tabellen und Auszeichnungen aus einer festen Liste, Text immer
 * maskiert. So kommt aus dem Export kein Attribut und kein Skript auf die Seite.
 */

export type TopicSectionKind = "short" | "benefits" | "description" | "functions" | "techdata" | "notes";

export interface TopicSection {
  kind: TopicSectionKind;
  /** Überschrift aus dem Katalog; leer bei der Kurzbeschreibung. */
  heading: string;
  /** Bereinigtes HTML, sicher für `innerHTML`. */
  html: string;
}

export interface TopicDownload {
  label: string;
  href: string;
}

export interface Topic {
  vcode: string;
  title: string;
  sections: TopicSection[];
  downloads: TopicDownload[];
  /** Überschrift des Download-Abschnitts in der Sprache des Topics. */
  downloadsHeading: string;
}

const SECTION_KINDS: Readonly<Record<string, TopicSectionKind>> = {
  "PK-short-description": "short",
  "PK-benefits": "benefits",
  "PK-description": "description",
  "PK-functions": "functions",
  "PK-techdata": "techdata",
  "PK-notes": "notes",
};

/** Ohne Inhalt für die Seite: Metadaten, Bilder, Fußzeilen, leere Platzhalter. */
const DROPPED_TAGS = new Set(["meta", "figure", "img", "colgroup", "col", "script", "style", "template", "iframe"]);
const DROPPED_TYPES = new Set(["nt", "meta-figure", "mediaobject"]);
/** Unverändert übernommen, ohne Attribute. */
const KEPT_TAGS = new Set(["ul", "ol", "li", "table", "thead", "tbody", "tfoot", "tr", "caption", "sup", "sub", "br", "strong", "em"]);
const RENAMED_TAGS: Readonly<Record<string, string>> = { b: "strong", i: "em" };

const escapeHtml = (text: string): string =>
  text.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);

const textOf = (node: Element | null | undefined): string => (node?.textContent ?? "").replace(/\s+/g, " ").trim();

function isDropped(element: Element, tag: string): boolean {
  if (DROPPED_TAGS.has(tag)) return true;
  const type = element.getAttribute("data-type") ?? "";
  if (DROPPED_TYPES.has(type) || type.startsWith("pk-footer")) return true;
  return element.getAttribute("data-dl-wrapper") === "heading";
}

/** `colspan`/`rowspan` einer Tabellenzelle, nur als Zahl. */
function spanAttributes(element: Element): string {
  return ["colspan", "rowspan"]
    .map((name) => {
      const value = Number.parseInt(element.getAttribute(name) ?? "", 10);
      return Number.isFinite(value) && value > 1 && value < 100 ? ` ${name}="${value}"` : "";
    })
    .join("");
}

const wrap = (tag: string, inner: string, attributes = ""): string => `<${tag}${attributes}>${inner}</${tag}>`;

function renderElement(element: Element): string {
  const tag = element.tagName.toLowerCase();
  if (isDropped(element, tag)) return "";
  const type = element.getAttribute("data-type") ?? "";
  const inner = renderChildren(element);
  if (type === "vcode-link") return wrap("span", escapeHtml(textOf(element)), ' class="pcl-code"');
  if (type === "highlight") return wrap("strong", inner);
  if (tag === "p") {
    if (inner.trim() === "") return "";
    return element.getAttribute("data-role") === "bridgehead" ? wrap("h4", inner) : wrap("p", inner);
  }
  if (tag === "th" || tag === "td") return wrap(tag, inner, spanAttributes(element));
  if (tag === "br") return "<br>";
  if (KEPT_TAGS.has(tag)) return wrap(tag, inner);
  if (RENAMED_TAGS[tag] !== undefined) return wrap(RENAMED_TAGS[tag], inner);
  // Alles Übrige – Container, Verweise, Spannen – trägt nur seinen Inhalt bei.
  return inner;
}

function renderChildren(parent: Element): string {
  let html = "";
  parent.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) html += escapeHtml((node.nodeValue ?? "").replace(/\s+/g, " "));
    else if (node.nodeType === Node.ELEMENT_NODE) html += renderElement(node as Element);
  });
  return html;
}

/** Text der eigenen Überschrift eines Abschnitts (nur beim Download-Abschnitt belegt). */
const ownHeading = (section: Element): string =>
  textOf(section.querySelector(':scope > [data-dl-wrapper="heading"] [data-role="heading"]'));

/** Downloads nur von MAN-Hosts (Sales Truck Portal: `topicpilot-stp.man.eu`) und nur über https. */
export function isAllowedDownload(href: string): boolean {
  try {
    const url = new URL(href);
    return url.protocol === "https:" && (url.hostname === "man.eu" || url.hostname.endsWith(".man.eu"));
  } catch {
    return false;
  }
}

function downloadsOf(section: Element): TopicDownload[] {
  return [...section.querySelectorAll("a[href]")]
    .map((link) => ({
      href: (link.getAttribute("href") ?? "").trim(),
      label: (link.getAttribute("title") ?? "").trim() || textOf(link),
    }))
    .filter((download) => isAllowedDownload(download.href) && download.label !== "");
}

/**
 * Liest den Export. Wirft nie: Was sich nicht lesen lässt, ergibt ein Topic
 * ohne Abschnitte.
 */
export function parseTopicXml(source: string): Topic {
  const doc = new DOMParser().parseFromString(source, "text/html");
  const topic: Topic = {
    vcode: textOf(doc.querySelector('[data-type="vcode-name"]')),
    title: textOf(doc.querySelector('[data-type="vcode-desc"]')),
    sections: [],
    downloads: [],
    downloadsHeading: "",
  };
  const root = doc.querySelector('section[data-type="PK-topic"]');
  if (root === null) return topic;

  let pendingHeading = "";
  for (const section of root.querySelectorAll(":scope > section")) {
    const type = section.getAttribute("data-type") ?? "";
    if (type === "PK-title") {
      pendingHeading = textOf(section.querySelector('[data-type="title"]'));
      continue;
    }
    if (type === "PK-section-download") {
      topic.downloads = downloadsOf(section);
      topic.downloadsHeading = ownHeading(section) || pendingHeading;
      pendingHeading = "";
      continue;
    }
    const kind = SECTION_KINDS[type];
    if (kind === undefined) continue;
    const html = renderChildren(section).trim();
    const heading = ownHeading(section) || pendingHeading;
    pendingHeading = "";
    if (html !== "") topic.sections.push({ kind, heading: kind === "short" ? "" : heading, html });
  }
  return topic;
}
