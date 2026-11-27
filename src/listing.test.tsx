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

import fs from "fs";
import path from "path";
import React from "react";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";

import { parseCatalogMeta } from "./catalog/catalog-index";
import type { CatalogSource } from "./catalog/catalog-source";
import { META, TOPIC_XML } from "./catalog/fixtures";
import { parseTopicXml } from "./catalog/topic-parser";
import { configurationSchema, uiSchema } from "./configuration-schema";
import { widgetAttributes } from "./index";
import { listingChangesStatus, validateListing } from "./listing-dialog";
import { DEFAULT_CONFIG, ListingConfig, codesFromText, parseListingConfig, serializeListingConfig } from "./listing-config";
import { CatalogListing } from "./view/catalog-listing";

const mockUserLocales = jest.fn(async (): Promise<string[]> => []);
jest.mock("@shared/staffbase/posts", () => ({ userLocales: () => mockUserLocales() }));

function fakeSource(overrides: Partial<CatalogSource> = {}): CatalogSource & { loadTopic: jest.Mock } {
  return {
    loadIndex: jest.fn(async () => parseCatalogMeta(META)),
    loadTopic: jest.fn(async () => parseTopicXml(TOPIC_XML)),
    ...overrides,
  } as CatalogSource & { loadTopic: jest.Mock };
}

const codeButtons = (): HTMLElement[] => within(screen.getByRole("navigation", { name: /codes/i })).queryAllByRole("button");

const config = (patch: Partial<ListingConfig> = {}): ListingConfig => ({
  ...DEFAULT_CONFIG,
  codes: ["0TST1", "0TST2", "0TST3"],
  ...patch,
});

describe("the widget's attributes", () => {
  it("are exactly the schema keys", () => {
    expect(widgetAttributes).toEqual(["catalog-listing-config"]);
    expect(Object.keys(configurationSchema.properties!)).toEqual(widgetAttributes);
    expect(Object.keys(uiSchema)).toEqual(widgetAttributes);
  });

  it("are used by no other widget", () => {
    const widgetsDir = path.resolve(__dirname, "../..");
    for (const other of fs.readdirSync(widgetsDir)) {
      const schema = path.join(widgetsDir, other, "src", "configuration-schema.ts");
      if (other === "product-catalog-listing" || !fs.existsSync(schema)) continue;
      expect(fs.readFileSync(schema, "utf8")).not.toContain('"catalog-listing-config"');
    }
  });
});

describe("listing config", () => {
  it("round-trips and cleans codes", () => {
    const raw = serializeListingConfig(config({ codes: ["0tst1", "0TST1", "kaputt", "0TST2"], layout: "accordion" }));
    expect(raw.startsWith("b64:")).toBe(true);
    expect(parseListingConfig(raw)).toMatchObject({ codes: ["0TST1", "0TST2"], layout: "accordion" });
  });

  it("falls back to defaults", () => {
    expect(parseListingConfig(undefined)).toEqual(DEFAULT_CONFIG);
    expect(parseListingConfig("{kaputt")).toEqual(DEFAULT_CONFIG);
    expect(parseListingConfig('{"layout":"x","drive":"gas","codes":"0TST1","listLimit":-3}')).toEqual(DEFAULT_CONFIG);
    expect(parseListingConfig('{"listLimit":500}').listLimit).toBe(50);
  });

  it("reads pasted lists", () => {
    expect(codesFromText("0PIVP 0PHMK,0p0fc;\n0P8P? 0PIVP")).toEqual(["0PIVP", "0PHMK", "0P0FC"]);
  });

  it("validates and describes changes", () => {
    expect(validateListing(config({ codes: [] }))).toHaveLength(1);
    expect(validateListing(config())).toEqual([]);
    expect(listingChangesStatus(config(), config())).toBeUndefined();
    expect(listingChangesStatus(config({ codes: ["0TST1"], layout: "accordion" }), config())).toBe("Codes und Gestaltung geändert");
  });
});

describe("CatalogListing – Katalog-Browser", () => {
  it("lists the codes and shows the first topic with its sections", async () => {
    const source = fakeSource();
    render(<CatalogListing config={config()} contentLanguage="de_DE" source={source} />);
    const list = await screen.findByRole("navigation", { name: "V-Codes" });
    expect(within(list).getAllByRole("button").map((option) => option.textContent)).toEqual([
      "0TST1Testgetriebe",
      "0TST2Testsperre",
      "0TST3Testbügel",
    ]);
    expect(await screen.findByText("KUNDENNUTZEN")).toBeTruthy();
    expect(screen.getByRole("link", { name: "0TST1-Testgetriebe.pdf" }).getAttribute("href")).toBe("https://topicpilot-stp.man.eu/media?key=0TST1.pdf");
    expect(screen.getByText("Anmeldung im Sales Truck Portal nötig")).toBeTruthy();
  });

  it("switches drive variants inside a code", async () => {
    const source = fakeSource();
    render(<CatalogListing config={config()} contentLanguage="de_DE" source={source} />);
    fireEvent.click(await screen.findByRole("button", { name: /0TST2/ }));
    const variants = await screen.findByRole("group", { name: "Fassung" });
    fireEvent.click(within(variants).getByRole("button", { name: "Diesel" }));
    await waitFor(() => expect(source.loadTopic).toHaveBeenLastCalledWith(expect.objectContaining({ ioId: "b2" })));
  });

  it("filters by drive before category and search", async () => {
    render(<CatalogListing config={config()} contentLanguage="de_DE" source={fakeSource()} />);
    const driveBar = await screen.findByRole("group", { name: "Antrieb" });
    fireEvent.click(within(driveBar).getByRole("button", { name: "Elektro" }));
    expect(codeButtons().map((option) => option.textContent)).toEqual(["0TST2Testsperre", "0TST3Testbügel"]);
    const categories = screen.getByRole("group", { name: "Kategorie" });
    expect(within(categories).queryByRole("button", { name: /Getriebe/ })).toBeNull();
    fireEvent.click(within(categories).getByRole("button", { name: /Achsen/ }));
    expect(codeButtons()).toHaveLength(1);
  });

  it("searches code, title and category", async () => {
    render(<CatalogListing config={config()} contentLanguage="de_DE" source={fakeSource()} />);
    fireEvent.change(await screen.findByRole("searchbox", { name: "Codes durchsuchen" }), { target: { value: "fahrerhaus" } });
    expect(codeButtons().map((option) => option.textContent)).toEqual(["0TST3Testbügel"]);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "nichts" } });
    expect(screen.getByText("Kein Code passt zu dieser Auswahl.")).toBeTruthy();
    expect(codeButtons()).toHaveLength(0);
  });

  it("starts with the configured drive and hides filters on request", async () => {
    render(
      <CatalogListing
        config={config({ drive: "electric", showDriveFilter: false, showCategoryFilter: false, showSearch: false })}
        contentLanguage="en_GB"
        source={fakeSource()}
      />,
    );
    await screen.findByRole("navigation", { name: /codes/i });
    expect(screen.queryByRole("group", { name: "Drive" })).toBeNull();
    expect(screen.queryByRole("searchbox")).toBeNull();
    expect(codeButtons()).toHaveLength(2);
  });
});

describe("CatalogListing – Katalog-Browser auf schmalem Platz", () => {
  it("klappt die Codeliste wie ein Dropdown auf und nach der Auswahl wieder zu", async () => {
    render(<CatalogListing config={config()} contentLanguage="de_DE" source={fakeSource()} />);
    await screen.findByRole("navigation", { name: "V-Codes" });
    // Auf breitem Platz per Stylesheet ausgeblendet; jsdom kennt kein `@container`.
    const toggle = document.querySelector<HTMLElement>(".pcl-browser__toggle")!;
    expect(toggle.textContent).toBe("V-Codes: 0TST1Testgetriebe");
    const list = toggle.parentElement!;
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAttribute("aria-controls", screen.getByRole("navigation", { name: "V-Codes" }).id);
    expect(list).not.toHaveClass("is-open");

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(list).toHaveClass("is-open");

    fireEvent.click(within(screen.getByRole("navigation", { name: "V-Codes" })).getByRole("button", { name: /0TST2/ }));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(list).not.toHaveClass("is-open");
    expect(toggle.textContent).toContain("0TST2Testsperre");
  });

  it("schließt die offene Liste mit Escape und gibt dem Kopf den Fokus", async () => {
    render(<CatalogListing config={config()} contentLanguage="de_DE" source={fakeSource()} />);
    await screen.findByRole("navigation", { name: "V-Codes" });
    // Auf breitem Platz per Stylesheet ausgeblendet; jsdom kennt kein `@container`.
    const toggle = document.querySelector<HTMLElement>(".pcl-browser__toggle")!;
    expect(toggle.textContent).toBe("V-Codes: 0TST1Testgetriebe");
    fireEvent.click(toggle);
    const item = within(screen.getByRole("navigation", { name: "V-Codes" })).getByRole("button", { name: /0TST3/ });
    item.focus();
    fireEvent.keyDown(item, { key: "Escape" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(toggle);
  });
});

describe("CatalogListing – Sprache und Deeplink", () => {
  afterEach(() => mockUserLocales.mockReset().mockResolvedValue([]));

  it("prefers the reader's app language over the content language", async () => {
    mockUserLocales.mockResolvedValue(["de_DE"]);
    render(<CatalogListing config={config()} contentLanguage="en_GB" source={fakeSource()} />);
    expect(await screen.findByRole("button", { name: /0TST1.*Testgetriebe/ })).toBeTruthy();
    expect(screen.getByRole("searchbox", { name: "Codes durchsuchen" })).toBeTruthy();
  });

  it("links every topic to the product portfolio at the same place", async () => {
    render(<CatalogListing config={config()} contentLanguage="de_DE" source={fakeSource()} />);
    const link = await screen.findByRole("link", { name: "Im Produktportfolio öffnen" });
    expect(link.getAttribute("href")).toBe(
      "https://topicpilot-stp.man.eu/tpmtb1/resources/tenants/salestruckportal/webclient/#/topic/fd7783088343afbb0aca00185c30fbb6_3_de_DE",
    );
    expect(link.closest(".pcl-topic__bar")).not.toBeNull();
  });
});

describe("CatalogListing – Aufklappliste", () => {
  it("shows the configured number of entries, then reveals the rest", async () => {
    render(<CatalogListing config={config({ layout: "accordion", listLimit: 2 })} contentLanguage="de_DE" source={fakeSource()} />);
    const more = await screen.findByRole("button", { name: "Weiteren Eintrag einblenden" });
    expect(screen.queryByRole("button", { name: /0TST3/ })).toBeNull();
    fireEvent.click(more);
    expect(screen.getByRole("button", { name: /0TST3/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Weniger Einträge anzeigen" })).toBeTruthy();
  });

  it("shows all entries with limit 0", async () => {
    render(<CatalogListing config={config({ layout: "accordion", listLimit: 0 })} contentLanguage="de_DE" source={fakeSource()} />);
    expect(await screen.findByRole("button", { name: /0TST3/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /einblenden/ })).toBeNull();
  });

  it("loads a topic only when its row opens", async () => {
    const source = fakeSource();
    render(<CatalogListing config={config({ layout: "accordion", heading: "Ausstattung" })} contentLanguage="de_DE" source={source} />);
    expect(await screen.findByRole("heading", { name: "Ausstattung" })).toBeTruthy();
    const row = screen.getByRole("button", { name: /0TST1/ });
    expect(source.loadTopic).not.toHaveBeenCalled();
    fireEvent.click(row);
    expect(row.getAttribute("aria-expanded")).toBe("true");
    expect(await screen.findByText("KUNDENNUTZEN")).toBeTruthy();
  });
});

describe("CatalogListing – Zustände", () => {
  it("says when the catalog is unreachable", async () => {
    render(<CatalogListing config={config()} source={fakeSource({ loadIndex: async () => Promise.reject(new Error("x")) })} />);
    expect((await screen.findByRole("alert")).textContent).toMatch(/not available/);
  });

  it("names unknown codes and empty blocks only while editing", async () => {
    const { rerender } = render(<CatalogListing config={config({ codes: ["0NONE", "0TST1"] })} source={fakeSource()} editing />);
    expect(await screen.findByText("Nicht im Katalog: 0NONE")).toBeTruthy();
    rerender(<CatalogListing config={config({ codes: ["0NONE", "0TST1"] })} source={fakeSource()} />);
    await screen.findByRole("navigation", { name: /codes/i });
    expect(screen.queryByText(/Nicht im Katalog/)).toBeNull();
  });
});
