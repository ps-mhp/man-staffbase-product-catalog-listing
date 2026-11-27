# Productcatalogusoverzicht

De widget toont een selectie van V-codes met een korte beschrijving, voordelen voor de klant,
beschrijving, technische gegevens en opmerkingen uit de MAN-productcatalogus. In de
editor worden alleen de codes geselecteerd; benamingen en inhoud worden bij het
laden uit de catalogus opgehaald. Zo blijft de pagina actueel,
zonder dat teksten handmatig hoeven te worden overgenomen.

Totdat er een directe koppeling met de productcatalogus is, leest de widget een exportbestand,
dat zich in de Staffbase-mediatheek bevindt (verzameling met `meta.json` en per code en
taal één bestand).

## Wat lezers zien

Afhankelijk van de opmaak:

- **Catalogusbrowser**: links een doorzoekbare codelijst, rechts de inhoud
  van de geselecteerde code. Boven de inhoud kunnen ze filteren op categorie.
- **Uitklaplijst**: één regel per code; bij het uitklappen verschijnt de inhoud.
  Zoekfunctie en categoriefilter staan daarboven. Na de eerste vermeldingen
  (standaard 5) toont **Nog n vermeldingen weergeven** de rest.

De inhoud wordt weergegeven in de taal die lezers in de app hebben ingesteld.
Rechts boven elke inhoud staat altijd de link **In het productportfolio
openen**; deze leidt naar hetzelfde onderwerp in het Sales Truck-portaal (aanmelding vereist).

Rechtsboven selecteert u het aandrijftype (Alle, Diesel, Elektrisch). Het filter
heeft voorrang op categorie en zoekfunctie en toont per code de juiste versie van de
catalogus. Afbeeldingen uit de catalogus worden nog niet weergegeven; bij het downloaden van PDF-bestanden wordt het
Sales Truck-portaal geopend, waarvoor u zich moet aanmelden.

## Wat u in de CMS-editor ziet

Hetzelfde als lezers, met daarnaast aanwijzingen voor codes die de catalogus niet
kent. Het bewerken gebeurt in het venster **Productcodes** in volledig scherm; het voorbeeld
laadt echte catalogusgegevens.
