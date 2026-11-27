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

import * as React from "react";
import { act, fireEvent, render } from "@testing-library/react";
import Form from "@rjsf/mui";
import validator from "@rjsf/validator-ajv8";

import { modalRoot, settleModal } from "@shared/ui/config-modal.testing";

import { parseCatalogMeta } from "./catalog/catalog-index";
import { META, TOPIC_XML } from "./catalog/fixtures";
import { parseTopicXml } from "./catalog/topic-parser";
import { configurationSchema } from "./configuration-schema";
import { isStudioPage, startListingDialog } from "./listing-dialog";
import { DEFAULT_CONFIG, serializeListingConfig } from "./listing-config";

jest.mock("./catalog/catalog-source", () => {
  const actual = jest.requireActual("./catalog/catalog-source");
  const source = {
    loadIndex: async () => jest.requireActual("./catalog/catalog-index").parseCatalogMeta(jest.requireActual("./catalog/fixtures").META),
    loadTopic: async () => jest.requireActual("./catalog/topic-parser").parseTopicXml(jest.requireActual("./catalog/fixtures").TOPIC_XML),
  };
  return { ...actual, sharedCatalogSource: () => source };
});

// Die Fixture-Importe oben halten die Typen ehrlich; benutzt werden sie im Mock.
void parseCatalogMeta;
void META;
void TOPIC_XML;
void parseTopicXml;

const inModal = (selector: string): HTMLElement | null => modalRoot()?.querySelector<HTMLElement>(selector) ?? null;
const sidebarLabels = (): string[] =>
  Array.from(modalRoot()?.querySelectorAll<HTMLElement>('[aria-label="Produktcodes"] [role="row"], [aria-label="Produktcodes"] [role="option"]') ?? []).map(
    (row) => row.textContent ?? "",
  );

async function open(formData: Record<string, string>): Promise<() => void> {
  const { container } = render(<Form schema={configurationSchema} validator={validator} formData={formData} />);
  let stop = (): void => {};
  await act(async () => {
    stop = startListingDialog(container);
  });
  for (let round = 0; round < 10 && inModal('[data-testid="catalog-listing-editor"]') === null; round += 1) await settleModal();
  await settleModal();
  return stop;
}

describe("startListingDialog", () => {
  it("opens the window with the chosen codes and the settings", async () => {
    const stop = await open({ "catalog-listing-config": serializeListingConfig({ ...DEFAULT_CONFIG, codes: ["0TST2", "0TST1"] }) });

    expect(modalRoot()!.querySelector("h1")).toHaveTextContent("Produktcodes");
    expect(sidebarLabels().join("|")).toMatch(/Testsperre.*Testgetriebe/);
    const headings = Array.from(modalRoot()!.querySelectorAll("h3")).map((heading) => heading.textContent);
    expect(headings).toEqual(expect.arrayContaining(["Codes hinzufügen", "Darstellung"]));

    await act(async () => stop());
  });

  it("adds pasted codes and reports unknown ones", async () => {
    const stop = await open({});

    const textarea = inModal("textarea")!;
    await act(async () => {
      fireEvent.change(textarea, { target: { value: "0TST3, 0TST1 0NONE" } });
    });
    const add = Array.from(modalRoot()!.querySelectorAll("button")).find((button) => button.textContent === "Hinzufügen")!;
    await act(async () => {
      fireEvent.click(add);
    });
    await settleModal();

    expect(inModal('[data-testid="catalog-listing-add-result"]')).toHaveTextContent("2 hinzugefügt · nicht im Katalog: 0NONE");
    expect(sidebarLabels().join("|")).toMatch(/Testbügel.*Testgetriebe/);

    await act(async () => stop());
  });
});

describe("isStudioPage", () => {
  it("is true only under /studio/", () => {
    expect(isStudioPage({ pathname: "/studio/content/page/1/edit" } as Location)).toBe(true);
    expect(isStudioPage({ pathname: "/content/page/1" } as Location)).toBe(false);
  });
});
