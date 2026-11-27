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
 * Der Rumpf des Fensters „Produktcodes“ im Rahmen von `@man/config-ui`:
 * links die gewählten Codes, in der Mitte Hinzufügen, der gewählte Code und
 * die Darstellung; in Desktop, Tablet und Mobil die Vorschau mit echten
 * Katalogdaten und die Darstellung im Inspektor.
 *
 * Nur im Studio nachgeladen (`listing-dialog.tsx`).
 */

import * as React from "react";
import { InspectorPanel } from "@man/config-ui/inspector/inspector-panel";
import { ConfigWorkspace } from "@man/config-ui/layout/config-workspace";
import { useConfigShell } from "@man/config-ui/shell/shell-context";

import { sharedCatalogSource } from "../catalog/catalog-source";
import type { ListingConfig } from "../listing-config";
import { CatalogListing } from "../view/catalog-listing";
import { useCatalogIndex } from "../view/use-catalog";
import { AddCodes, CodeDetails, CodeSidebar, EDITOR_LANGUAGE, SettingsForm } from "./editor-parts";

export interface ListingEditorProps {
  value: ListingConfig;
  onChange: (value: ListingConfig) => void;
}

export function ListingEditor({ value, onChange }: ListingEditorProps): React.ReactElement {
  const { view } = useConfigShell();
  const source = sharedCatalogSource();
  const state = useCatalogIndex(source);
  const index = state.status === "ready" ? state.value : null;
  const [selected, setSelected] = React.useState<string | null>(value.codes[0] ?? null);
  const current = selected !== null && value.codes.includes(selected) ? selected : null;

  const parts = { value, onChange, index };

  return (
    <ConfigWorkspace
      sidebar={<CodeSidebar {...parts} selected={current} onSelect={setSelected} />}
      preview={
        <div className="px-8 py-6" data-testid="catalog-listing-preview">
          <CatalogListing config={value} contentLanguage={EDITOR_LANGUAGE} source={source} editing />
        </div>
      }
      inspector={
        view === "editor" ? undefined : (
          <InspectorPanel title="Darstellung">
            <SettingsForm value={value} onChange={onChange} detailed={false} />
          </InspectorPanel>
        )
      }
    >
      <div className="flex max-w-[760px] flex-col gap-8 px-10 pt-6 pb-12" data-testid="catalog-listing-editor">
        {state.status === "error" && (
          <p className="text-sm text-destructive" role="alert">
            Der Produktkatalog ließ sich nicht laden. Bitte prüfe die Sammlung in der Mediathek und öffne das Fenster neu.
          </p>
        )}
        <AddCodes {...parts} />
        {current !== null && <CodeDetails {...parts} vcode={current} onSelect={setSelected} />}
        <SettingsForm value={value} onChange={onChange} detailed />
      </div>
    </ConfigWorkspace>
  );
}
