# Product Catalog Listing

Das Widget zeigt eine Auswahl von V-Codes mit Kurzbeschreibung, Kundennutzen,
Beschreibung, technischen Daten und Hinweisen aus dem MAN-Produktkatalog. Im
Editor werden nur die Codes gewählt; Bezeichnungen und Inhalte kommen beim
Laden aus dem Katalog. So bleibt die Seite aktuell,
ohne dass Texte abgeschrieben werden.

Bis zur direkten Anbindung an den Produktkatalog liest das Widget einen Export,
der in der Staffbase-Mediathek liegt (Sammlung mit `meta.json` und je Code und
Sprache einer Datei).

## Was Leser:innen sehen

Je nach Gestaltung:

- **Katalog-Browser**: links eine durchsuchbare Codeliste, rechts der Inhalt
  des gewählten Codes. Über dem Inhalt filtern sie nach Kategorie.
- **Aufklappliste**: eine Zeile je Code; aufgeklappt erscheint der Inhalt.
  Suche und Kategoriefilter stehen darüber. Nach den ersten Einträgen
  (Vorgabe 5) blendet **Weitere n Einträge einblenden** den Rest ein.

Die Inhalte erscheinen in der Sprache, die Leser:innen in der App eingestellt
haben. Über jedem Inhalt steht rechts immer der Link **Im Produktportfolio
öffnen**; er führt zum selben Topic im Sales Truck Portal (Anmeldung nötig).

Oben rechts wählen sie die Antriebsart (Alle, Diesel, Elektro). Der Filter
wirkt vor Kategorie und Suche und zeigt je Code die passende Fassung des
Katalogs. Bilder des Katalogs erscheinen noch nicht; PDF-Downloads öffnen das
Sales Truck Portal und brauchen dort eine Anmeldung.

## Was Sie im CMS-Editor sehen

Dasselbe wie Leser:innen, zusätzlich Hinweise auf Codes, die der Katalog nicht
kennt. Bearbeitet wird im Vollbild-Fenster **Produktcodes**; seine Vorschau
lädt echte Katalogdaten.
