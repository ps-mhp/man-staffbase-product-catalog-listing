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

import { UiSchema } from "@rjsf/utils";
import { JSONSchema7 } from "json-schema";

/**
 * Die ganze Konfiguration in einem Attribut (`listing-config.ts`). Der Name
 * trägt das Widget: Editoren hängen sich über `root_<Attribut>` ein, ohne das
 * Widget zu kennen. Steht auch in `widgets.json`.
 */
export const CONFIG_ATTRIBUTE = "catalog-listing-config";

/**
 * @see https://rjsf-team.github.io/react-jsonschema-form/docs/
 */
export const configurationSchema: JSONSchema7 = {
  properties: {
    [CONFIG_ATTRIBUTE]: {
      type: "string",
      title: "Produktcodes",
      default: "",
    },
  },
};

/**
 * @see https://rjsf-team.github.io/react-jsonschema-form/docs/api-reference/uiSchema
 */
export const uiSchema: UiSchema = {
  [CONFIG_ATTRIBUTE]: {
    "ui:help": "V-Codes und Darstellung werden im Fenster „Produktcodes“ gepflegt; das Textfeld dahinter ist die Rohfassung.",
  },
};
