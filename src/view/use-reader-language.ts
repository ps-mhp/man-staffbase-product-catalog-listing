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

import { userLocales } from "@shared/staffbase/posts";

/**
 * Die Sprache, in der der Katalog erscheint: die in der App eingestellte
 * Sprache der lesenden Person (`/api/users/me`, `config.locale`), sonst die
 * Inhaltssprache des Blocks.
 *
 * Die Inhaltssprache allein reicht nicht: Auf truck meldete sie für eine
 * deutsch eingestellte Leserin Englisch (27.11.2026).
 *
 * `undefined`, solange die Einstellung noch geladen wird – so blitzt nicht
 * erst die falsche Sprache auf.
 */
export function useReaderLanguage(contentLanguage: string | undefined): string | undefined {
  const [language, setLanguage] = useState<string | undefined>(undefined);
  useEffect(() => {
    let active = true;
    userLocales().then(
      (locales) => active && setLanguage(locales[0] ?? contentLanguage ?? ""),
      () => active && setLanguage(contentLanguage ?? ""),
    );
    return () => {
      active = false;
    };
  }, [contentLanguage]);
  return language;
}
