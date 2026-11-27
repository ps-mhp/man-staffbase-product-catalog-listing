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
 * Testdaten im Aufbau des Katalog-Exports. Die Texte sind erfunden: Das Repo
 * ist öffentlich, der Katalog nicht.
 */

const diesel = (name = "Diesel") => [{ code: "0P4Y1", name, value: `0P4Y1 – ${name}` }];
const electric = (name = "Elektro") => [{ code: "0PIB0", name, value: `0PIB0 – ${name}` }];
const path = (...parts: string[]) => [{ nodeIds: [], path: ["Vertriebscodestruktur", ...parts], pathDe: [] }];

export const META = {
  source: "Testkatalog",
  topics: [
    { file: "xml/0TST1_de_DE_Testgetriebe.xml", vcode: "0TST1", locale: "de_DE", topicName: "Testgetriebe", ioId: "a1", topicId: "fd7783088343afbb0aca00185c30fbb6_3_de_DE", antriebskonzept: diesel(), vertriebscodestruktur: path("Getriebe", "Automatik") },
    { file: "xml/0TST1_en_GB_Test_gearbox.xml", vcode: "0TST1", locale: "en_GB", topicName: "Test gearbox", ioId: "a1", antriebskonzept: diesel(), vertriebscodestruktur: path("Gearbox", "Automatic") },
    { file: "xml/0TST2_de_DE_Testsperre__Elektro.xml", vcode: "0TST2", locale: "de_DE", topicName: "Testsperre", ioId: "b1", antriebskonzept: electric(), vertriebscodestruktur: path("Achsen") },
    { file: "xml/0TST2_de_DE_Testsperre__Diesel.xml", vcode: "0TST2", locale: "de_DE", topicName: "Testsperre", ioId: "b2", antriebskonzept: diesel(), vertriebscodestruktur: path("Achsen") },
    { file: "xml/0TST3_de_DE_Testbügel__Elektro+Diesel.xml", vcode: "0TST3", locale: "de_DE", topicName: "Testbügel", ioId: "c1", antriebskonzept: [...electric(), ...diesel()], vertriebscodestruktur: path("Fahrerhaus") },
    { file: "xml/0TST3_de_DE_Testbügel__Elektro+Diesel__c2.xml", vcode: "0TST3", locale: "de_DE", topicName: "Testbügel", ioId: "c2", antriebskonzept: [...electric(), ...diesel()], vertriebscodestruktur: path("Fahrerhaus") },
    { vcode: "kaputt" },
  ],
};

export const TOPIC_XML = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE body PUBLIC "x" "y">
<body><div class="topic-content"><section class="dl-topic" data-type="PK-topic">
<div data-dl-wrapper="heading"><p data-type="title"><span data-type="vcode-name">0TST1</span><span data-type="vcode-sep"> - </span><span data-type="vcode-desc">Testgetriebe</span></p></div>
<section data-type="PK-meta"><p data-type="PK-code"><meta name="y.id" content="x"></meta>0TST1</p><div data-type="pk-footer-company-name"><p>Firma</p></div></section>
<section data-type="PK-short-description"><div data-dl-wrapper="heading"><p data-role="heading"></p></div><p data-type="p"><meta name="y.id" content="x"></meta>Ein   Getriebe
für Tests.</p></section>
<section data-type="PK-title"><div data-dl-wrapper="heading"><p data-type="title" data-role="heading">KUNDENNUTZEN</p></div></section>
<section data-type="PK-benefits"><div data-dl-wrapper="heading"><p data-role="heading"></p></div><div data-role="list-container" data-type="ul"><ul><li data-type="li"><p data-type="p">Schaltet <span data-type="highlight">schnell</span> &amp; leise</p></li><li><p onclick="alert(1)" style="color:red">Zweiter <a href="javascript:alert(1)">Punkt</a><img src="x" onerror="alert(1)"></p></li></ul></div></section>
<section data-type="PK-title"><div data-dl-wrapper="heading"><p data-type="title">BESCHREIBUNG</p></div></section>
<section data-type="PK-description"><div data-type="PK-block"><p data-type="title" data-role="bridgehead">Aufbau</p><p data-type="p">Siehe <a data-type="vcode-link" href="#"><span>0TST2</span></a>.</p><figure data-type="img"><img src="x"></figure><script>alert(1)</script></div></section>
<section data-type="PK-techdata"><div data-dl-wrapper="table"><table data-type="table"><colgroup><col width="50%"></col></colgroup><thead><tr><th colspan="2" data-class="x"><p>Motor</p></th></tr></thead><tbody><tr><td rowspan="abc"><p>D08</p></td><td><p>110 kW</p></td></tr></tbody></table></div></section>
<section data-type="PK-title"><div data-dl-wrapper="heading"><p data-type="title">HINWEISE</p></div></section>
<section data-type="PK-notes"><ul><li><p>Nicht auf <span data-type="nt"></span>Straßen.</p></li></ul></section>
<section data-type="PK-section-download"><div data-dl-wrapper="heading"><p data-role="heading">DOWNLOADS</p></div><div data-type="mediaobject"><a class="manstp-pdf-link" href="https://topicpilot-stp.man.eu/media?key=0TST1.pdf" title="0TST1-Testgetriebe.pdf"><span>0TST1-Testgetriebe.pdf</span></a><a href="javascript:x" title="böse.pdf">böse</a></div></section>
</section></div></body>`;
