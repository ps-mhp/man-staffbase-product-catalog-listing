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

import { normalizeVcode, parseCatalogMeta } from "./catalog-index";
import { createCollectionSource, normalizeFileName } from "./catalog-source";
import { META, TOPIC_XML } from "./fixtures";
import { buildListing, categoriesOf, driveOptions, resolveLocale } from "./listing-model";
import { isAllowedDownload, parseTopicXml } from "./topic-parser";

const index = parseCatalogMeta(META);

describe("parseCatalogMeta", () => {
  it("groups topics by V-code and skips broken entries", () => {
    expect(index.codes).toEqual(["0TST1", "0TST2", "0TST3"]);
    expect(index.byCode.get("0TST1")).toHaveLength(2);
    const [first] = index.byCode.get("0TST1")!;
    expect(first).toMatchObject({
      locale: "de_DE",
      fileName: "0TST1_de_DE_Testgetriebe.xml",
      title: "Testgetriebe",
      drives: ["diesel"],
      driveLabels: { diesel: "Diesel" },
      category: ["Getriebe", "Automatik"],
    });
  });

  it("orders drives diesel before electric", () => {
    expect(index.byCode.get("0TST3")![0].drives).toEqual(["diesel", "electric"]);
  });

  it("tolerates anything that is not an export", () => {
    expect(parseCatalogMeta(null).codes).toEqual([]);
    expect(parseCatalogMeta({ topics: "x" }).codes).toEqual([]);
  });

  it("normalizes V-codes", () => {
    expect(normalizeVcode(" 0p1sg ")).toBe("0P1SG");
    expect(normalizeVcode("0P8P?")).toBeNull();
    expect(normalizeVcode("0Pxxxx")).toBeNull();
  });
});

describe("resolveLocale", () => {
  const available = ["de_DE", "en_GB", "fr_FR"];
  it("prefers the exact page language, then the language, then English", () => {
    expect(resolveLocale("fr_FR", available)).toBe("fr_FR");
    expect(resolveLocale("fr-CA", available)).toBe("fr_FR");
    expect(resolveLocale("de", available)).toBe("de_DE");
    expect(resolveLocale("pl_PL", available)).toBe("en_GB");
    expect(resolveLocale(undefined, available)).toBe("en_GB");
    expect(resolveLocale("pl_PL", ["sv_SE"])).toBe("sv_SE");
    expect(resolveLocale("de_DE", [])).toBeNull();
  });
});

describe("buildListing", () => {
  const codes = ["0TST1", "0TST2", "0TST3", "0NONE"];

  it("lists each code once in the page language and reports unknown codes", () => {
    const listing = buildListing(codes, index, "en_GB", "all");
    expect(listing.missing).toEqual(["0NONE"]);
    expect(listing.items.map((item) => item.vcode)).toEqual(["0TST1", "0TST2", "0TST3"]);
    expect(listing.items[0]).toMatchObject({ title: "Test gearbox", category: ["Gearbox", "Automatic"] });
    // 0TST2 gibt es nur auf Deutsch: Rückfall statt Lücke.
    expect(listing.items[1].title).toBe("Testsperre");
  });

  it("keeps one variant per drive combination", () => {
    const { items } = buildListing(codes, index, "de_DE", "all");
    expect(items[1].variants.map((variant) => variant.drives)).toEqual([["electric"], ["diesel"]]);
    expect(items[1].drives).toEqual(["diesel", "electric"]);
    expect(items[2].variants).toHaveLength(1);
  });

  it("falls back to another language when only that one has the wanted drive", () => {
    const { items } = buildListing(["0TST1"], index, "pl_PL", "diesel");
    expect(items[0].title).toBe("Test gearbox");
  });

  it("filters by drive and picks the matching variant", () => {
    const { items } = buildListing(codes, index, "de_DE", "electric");
    expect(items.map((item) => item.vcode)).toEqual(["0TST2", "0TST3"]);
    expect(items[0].variants.map((variant) => variant.ioId)).toEqual(["b1"]);
  });

  it("names drives and categories for the filters", () => {
    expect(driveOptions(codes, index, "de_DE")).toEqual([
      { drive: "diesel", label: "Diesel" },
      { drive: "electric", label: "Elektro" },
    ]);
    expect(categoriesOf(buildListing(codes, index, "de_DE", "all").items)).toEqual(["Getriebe", "Achsen", "Fahrerhaus"]);
  });
});

describe("parseTopicXml", () => {
  const topic = parseTopicXml(TOPIC_XML);

  it("reads code, title and sections with their catalog headings", () => {
    expect(topic.vcode).toBe("0TST1");
    expect(topic.title).toBe("Testgetriebe");
    expect(topic.sections.map((section) => [section.kind, section.heading])).toEqual([
      ["short", ""],
      ["benefits", "KUNDENNUTZEN"],
      ["description", "BESCHREIBUNG"],
      ["techdata", ""],
      ["notes", "HINWEISE"],
    ]);
    expect(topic.sections[0].html).toBe("<p>Ein Getriebe für Tests.</p>");
  });

  it("rewrites content from an allow-list and drops scripts, images and attributes", () => {
    const html = topic.sections.map((section) => section.html).join("");
    expect(html).not.toMatch(/script|onerror|onclick|javascript|<img|<a |style=|<figure|meta/i);
    expect(topic.sections[1].html).toBe("<ul><li><p>Schaltet <strong>schnell</strong> &amp; leise</p></li><li><p>Zweiter Punkt</p></li></ul>");
    expect(topic.sections[2].html).toBe('<h4>Aufbau</h4><p>Siehe <span class="pcl-code">0TST2</span>.</p>');
  });

  it("keeps tables with numeric spans only", () => {
    expect(topic.sections[3].html).toBe(
      '<table><thead><tr><th colspan="2"><p>Motor</p></th></tr></thead><tbody><tr><td><p>D08</p></td><td><p>110 kW</p></td></tr></tbody></table>',
    );
  });

  it("keeps only https downloads from MAN", () => {
    expect(topic.downloadsHeading).toBe("DOWNLOADS");
    expect(topic.downloads).toEqual([{ label: "0TST1-Testgetriebe.pdf", href: "https://topicpilot-stp.man.eu/media?key=0TST1.pdf" }]);
  });

  it("returns an empty topic for anything else", () => {
    expect(parseTopicXml("kein xml").sections).toEqual([]);
  });

  it("accepts downloads from MAN hosts only", () => {
    expect(isAllowedDownload("https://topicpilot-stp.man.eu/x.pdf")).toBe(true);
    expect(isAllowedDownload("https://man.eu.evil.example/x.pdf")).toBe(false);
    expect(isAllowedDownload("http://topicpilot-stp.man.eu/x.pdf")).toBe(false);
    expect(isAllowedDownload("javascript:alert(1)")).toBe(false);
  });
});

describe("normalizeFileName", () => {
  it("matches the names the media library stores", () => {
    expect(normalizeFileName("0P1SG_de_DE_Stoßfänger,_Stahl,_3-teilig__Elektro+Diesel.xml")).toBe(
      normalizeFileName("0P1SG_de_DE_Stoßfänger,_Stahl,_3-teilig_Elektro_Diesel.xml"),
    );
    expect(normalizeFileName("0PHOI_x_Lage_ca._3:00_Uhr.xml")).toBe(normalizeFileName("0PHOI_x_Lage_ca._3-00_Uhr.xml"));
  });
});

describe("createCollectionSource", () => {
  const files: Record<string, unknown> = {
    "/meta": META,
    "/de1": TOPIC_XML,
  };
  const page1 = { entries: [{ fileName: "meta.json", original: { url: "/meta" } }], cursor: "c2" };
  const page2 = { entries: [{ fileName: "0TST1_de_DE_Testgetriebe.xml", original: { url: "/de1" } }], cursor: "" };

  function fakeFetch() {
    return jest.fn(async (url: string) => {
      const body = url.includes("cursor=c2") ? page2 : url.includes("/entries") ? page1 : files[url];
      if (body === undefined) return new Response("", { status: 404 });
      return new Response(typeof body === "string" ? body : JSON.stringify(body), { status: 200 });
    });
  }

  it("pages through the collection, loads the index and a topic once", async () => {
    const fetchImpl = fakeFetch();
    const source = createCollectionSource({ collectionId: "col", fetchImpl });
    const loaded = await source.loadIndex();
    expect(loaded.codes).toEqual(index.codes);
    const entry = loaded.byCode.get("0TST1")![0];
    const topic = await source.loadTopic(entry);
    await source.loadTopic(entry);
    expect(topic.title).toBe("Testgetriebe");
    expect(fetchImpl.mock.calls.map(([url]) => url)).toEqual([
      "/api/medialibrary/collections/col/entries?limit=100",
      "/api/medialibrary/collections/col/entries?limit=100&cursor=c2",
      "/meta",
      "/de1",
    ]);
  });

  it("fails for a file the collection lacks, and retries after a failure", async () => {
    const fetchImpl = fakeFetch();
    const source = createCollectionSource({ collectionId: "col", fetchImpl });
    const loaded = await source.loadIndex();
    await expect(source.loadTopic(loaded.byCode.get("0TST2")![0])).rejects.toThrow(/fehlt/);
    fetchImpl.mockImplementationOnce(async () => new Response("", { status: 500 }));
    const fresh = createCollectionSource({ collectionId: "col", fetchImpl });
    await expect(fresh.loadIndex()).rejects.toThrow(/500/);
    await expect(fresh.loadIndex()).resolves.toMatchObject({ codes: index.codes });
  });
});
