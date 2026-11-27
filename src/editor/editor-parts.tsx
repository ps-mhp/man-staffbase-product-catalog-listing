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
 * Bausteine des Fensters „Produktcodes“: Codeliste links, Hinzufügen, die
 * Angaben zum gewählten Code und die Darstellung.
 */

import * as React from "react";
import { Field } from "@man/config-ui/form/field";
import { FormSection } from "@man/config-ui/form/form-section";
import { Note } from "@man/config-ui/form/note";
import { SegmentedField } from "@man/config-ui/form/segmented-field";
import type { SegmentedOption } from "@man/config-ui/form/segmented";
import { SuggestField, type SuggestGroup } from "@man/config-ui/form/suggest-field";
import { SwitchRow } from "@man/config-ui/form/switch-row";
import { Button } from "@man/config-ui/primitives/button";
import { Input } from "@man/config-ui/primitives/input";
import { Textarea } from "@man/config-ui/primitives/textarea";
import { ItemActions } from "@man/config-ui/sidebar/item-actions";
import { ItemList, type ListItem } from "@man/config-ui/sidebar/item-list";
import { SidebarPanel } from "@man/config-ui/sidebar/sidebar-panel";
import { useConfigShell } from "@man/config-ui/shell/shell-context";

import type { CatalogIndex } from "../catalog/catalog-index";
import { DriveFilter, buildListing, entriesInLocale } from "../catalog/listing-model";
import { ListingConfig, ListingLayout, MAX_CODES, MAX_LIST_LIMIT, clampListLimit, cleanCodes, codesFromText } from "../listing-config";
import { variantLabel } from "../view/topic-panel";

/** Sprache, in der das Fenster Bezeichnungen zeigt; die Seite selbst nimmt ihre eigene. */
export const EDITOR_LANGUAGE = "de_DE";

export interface PartProps {
  value: ListingConfig;
  onChange: (value: ListingConfig) => void;
  index: CatalogIndex | null;
}

/** Bezeichnung und Kategorie eines Codes in der Sprache des Fensters. */
function describe(index: CatalogIndex | null, vcode: string): { title: string; category: string[]; known: boolean } {
  const [entry] = entriesInLocale(index?.byCode.get(vcode) ?? [], EDITOR_LANGUAGE);
  return { title: entry?.title ?? "", category: entry?.category ?? [], known: entry !== undefined };
}

export function CodeSidebar({ value, onChange, index, selected, onSelect }: PartProps & { selected: string | null; onSelect: (vcode: string) => void }): React.ReactElement {
  const { issuesVisible } = useConfigShell();
  const items: ListItem[] = value.codes.map((vcode) => {
    const info = describe(index, vcode);
    return {
      id: vcode,
      label: info.title || vcode,
      description: info.known ? vcode : `${vcode} · nicht im Katalog`,
      invalid: index !== null && !info.known,
    };
  });
  return (
    <SidebarPanel title="Produktcodes" count={value.codes.length} max={MAX_CODES}>
      <ItemList
        aria-label="Produktcodes"
        items={items}
        selectedId={selected}
        onSelect={onSelect}
        onReorder={(ids) => onChange({ ...value, codes: cleanCodes(ids) })}
        emptyState={
          issuesVisible ? (
            <span className="text-destructive">Mindestens einen V-Code hinzufügen.</span>
          ) : (
            <>Noch kein Code. Füge rechts unter Codes hinzufügen den ersten hinzu.</>
          )
        }
      />
    </SidebarPanel>
  );
}

function suggestGroups(index: CatalogIndex, chosen: readonly string[]): SuggestGroup[] {
  const groups = new Map<string, SuggestGroup["options"][number][]>();
  for (const vcode of index.codes) {
    const info = describe(index, vcode);
    const group = info.category[0] ?? "Ohne Kategorie";
    const taken = chosen.includes(vcode);
    groups.set(group, [
      ...(groups.get(group) ?? []),
      { id: vcode, label: info.title || vcode, meta: taken ? `${vcode} · gewählt` : vcode, disabled: taken },
    ]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b, "de"))
    .map(([label, options]) => ({ id: label, label, options }));
}

export function AddCodes({ value, onChange, index }: PartProps): React.ReactElement {
  const [text, setText] = React.useState("");
  const [result, setResult] = React.useState<string | null>(null);

  const add = (codes: readonly string[]) => onChange({ ...value, codes: cleanCodes([...value.codes, ...codes]) });

  const addPasted = () => {
    const pasted = codesFromText(text);
    const known = pasted.filter((vcode) => index?.byCode.has(vcode));
    const unknown = pasted.filter((vcode) => !index?.byCode.has(vcode));
    const fresh = known.filter((vcode) => !value.codes.includes(vcode));
    add(fresh);
    setText("");
    setResult(
      [`${fresh.length} hinzugefügt`, unknown.length > 0 ? `nicht im Katalog: ${unknown.join(", ")}` : ""].filter(Boolean).join(" · "),
    );
  };

  return (
    <FormSection title="Codes hinzufügen">
      {index === null ? (
        <p className="text-sm text-muted-foreground">Produktkatalog wird geladen …</p>
      ) : (
        <SuggestField
          label="Code oder Bezeichnung suchen"
          placeholder="z. B. 0P1SG oder Stoßfänger"
          groups={suggestGroups(index, value.codes)}
          emptyText="Kein Code passt."
          onPick={(vcode) => add([vcode])}
        />
      )}
      <Field label="Liste einfügen" hint="V-Codes getrennt durch Leerzeichen, Komma oder Zeilen, etwa aus einer bestehenden Tabelle.">
        <Textarea rows={3} value={text} placeholder="0PIVP 0PHMK 0P0FC …" onChange={(event) => setText(event.target.value)} />
      </Field>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="outline" disabled={index === null || codesFromText(text).length === 0} onClick={addPasted}>
          Hinzufügen
        </Button>
        {result !== null && (
          <span className="text-sm text-muted-foreground" role="status" data-testid="catalog-listing-add-result">
            {result}
          </span>
        )}
      </div>
    </FormSection>
  );
}

export function CodeDetails({ value, onChange, index, vcode, onSelect }: PartProps & { vcode: string; onSelect: (vcode: string | null) => void }): React.ReactElement {
  const position = value.codes.indexOf(vcode);
  const info = describe(index, vcode);
  const [item] = index === null ? [] : buildListing([vcode], index, EDITOR_LANGUAGE, "all").items;
  const locales = new Set((index?.byCode.get(vcode) ?? []).map((entry) => entry.locale)).size;

  const move = (offset: number) => {
    const codes = [...value.codes];
    codes.splice(position, 1);
    codes.splice(position + offset, 0, vcode);
    onChange({ ...value, codes });
  };
  const remove = () => {
    const codes = value.codes.filter((code) => code !== vcode);
    onChange({ ...value, codes });
    onSelect(codes[Math.min(position, codes.length - 1)] ?? null);
  };

  return (
    <FormSection title={`${vcode}${info.title ? ` – ${info.title}` : ""}`}>
      {index !== null && !info.known ? (
        <Note tone="warning">Diesen Code kennt der Produktkatalog nicht. Auf der Seite erscheint er nicht.</Note>
      ) : (
        <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-sm">
          <dt className="text-muted-foreground">Kategorie</dt>
          <dd>{info.category.join(" › ") || "–"}</dd>
          <dt className="text-muted-foreground">Fassungen</dt>
          <dd>{item?.variants.map(variantLabel).join(" · ") || "–"}</dd>
          <dt className="text-muted-foreground">Sprachen</dt>
          <dd>{locales}</dd>
        </dl>
      )}
      <ItemActions
        noun="Code"
        onMoveBack={() => move(-1)}
        onMoveForward={() => move(1)}
        onDelete={remove}
        canMoveBack={position > 0}
        canMoveForward={position < value.codes.length - 1}
      />
    </FormSection>
  );
}

const LAYOUT_OPTIONS: readonly SegmentedOption<ListingLayout>[] = [
  { id: "browser", label: "Katalog-Browser" },
  { id: "accordion", label: "Aufklappliste" },
];

const DRIVE_OPTIONS: readonly SegmentedOption<DriveFilter>[] = [
  { id: "all", label: "Alle" },
  { id: "diesel", label: "Diesel" },
  { id: "electric", label: "Elektro" },
];

export function SettingsForm({ value, onChange, detailed }: Omit<PartProps, "index"> & { detailed: boolean }): React.ReactElement {
  const set = <K extends keyof ListingConfig>(key: K, next: ListingConfig[K]) => onChange({ ...value, [key]: next });
  return (
    <FormSection title="Darstellung">
      <SegmentedField
        label="Gestaltung"
        hint={detailed ? "Katalog-Browser: Liste links, Inhalt rechts. Aufklappliste: eine Zeile je Code." : undefined}
        options={LAYOUT_OPTIONS}
        value={value.layout}
        onChange={(layout) => set("layout", layout)}
      />
      <SegmentedField
        label="Antrieb beim Öffnen"
        hint={detailed ? "Mit dieser Antriebsart startet die Seite; Leser können umschalten, wenn der Filter sichtbar ist." : undefined}
        options={DRIVE_OPTIONS}
        value={value.drive}
        onChange={(drive) => set("drive", drive)}
      />
      <SwitchRow label="Antriebsfilter zeigen" checked={value.showDriveFilter} onCheckedChange={(on) => set("showDriveFilter", on)} />
      <SwitchRow label="Kategoriefilter zeigen" checked={value.showCategoryFilter} onCheckedChange={(on) => set("showCategoryFilter", on)} />
      <SwitchRow label="Suche zeigen" checked={value.showSearch} onCheckedChange={(on) => set("showSearch", on)} />
      {value.layout === "accordion" && (
        <Field
          label="Sichtbare Einträge"
          hint={detailed ? `Danach „Weitere n Einträge einblenden“. 0 zeigt alle, höchstens ${MAX_LIST_LIMIT}.` : undefined}
        >
          <Input
            type="number"
            min={0}
            max={MAX_LIST_LIMIT}
            value={String(value.listLimit)}
            onChange={(event) => set("listLimit", clampListLimit(Number.parseInt(event.target.value, 10)))}
          />
        </Field>
      )}
      <Field label="Überschrift" hint={detailed ? "Optional, steht über dem Block." : undefined}>
        <Input type="text" value={value.heading} placeholder="z. B. Branchenspezifische Ausstattungen" onChange={(event) => set("heading", event.target.value)} />
      </Field>
    </FormSection>
  );
}
