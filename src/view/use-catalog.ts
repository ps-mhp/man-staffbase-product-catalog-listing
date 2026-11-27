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

import { useEffect, useState } from "react";

import type { CatalogEntry, CatalogIndex } from "../catalog/catalog-index";
import type { CatalogSource } from "../catalog/catalog-source";
import type { Topic } from "../catalog/topic-parser";

export type Loadable<T> = { status: "loading" } | { status: "ready"; value: T } | { status: "error"; error: unknown };

/** Das Katalogverzeichnis; lädt einmal je Quelle. */
export function useCatalogIndex(source: CatalogSource): Loadable<CatalogIndex> {
  const [state, setState] = useState<Loadable<CatalogIndex>>({ status: "loading" });
  useEffect(() => {
    let active = true;
    setState({ status: "loading" });
    source.loadIndex().then(
      (value) => active && setState({ status: "ready", value }),
      (error: unknown) => active && setState({ status: "error", error }),
    );
    return () => {
      active = false;
    };
  }, [source]);
  return state;
}

/** Der Inhalt eines Topics, sobald es gebraucht wird. */
export function useTopic(source: CatalogSource, entry: CatalogEntry | undefined): Loadable<Topic> | null {
  const [state, setState] = useState<Loadable<Topic> | null>(null);
  useEffect(() => {
    if (entry === undefined) {
      setState(null);
      return;
    }
    let active = true;
    setState({ status: "loading" });
    source.loadTopic(entry).then(
      (value) => active && setState({ status: "ready", value }),
      (error: unknown) => active && setState({ status: "error", error }),
    );
    return () => {
      active = false;
    };
  }, [source, entry]);
  return state;
}
