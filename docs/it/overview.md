# Elenco del catalogo prodotti

Il widget mostra una selezione di codici V con una breve descrizione, i vantaggi per il cliente,
la descrizione, i dati tecnici e le note tratte dal catalogo prodotti MAN. Nell’
editor vengono selezionati solo i codici; le denominazioni e i contenuti vengono recuperati dal
catalogo al momento del caricamento. In questo modo la pagina rimane aggiornata,
senza dover ricopiare i testi.

Fino al collegamento diretto con il catalogo prodotti, il widget legge un file di esportazione,
che si trova nella libreria di Staffbase (raccolta con `meta.json` e un file per ogni codice e
lingua).

## Cosa vedono i lettori

A seconda del layout:

- **Browser del catalogo**: a sinistra un elenco di codici ricercabile, a destra il contenuto
  del codice selezionato. Sopra il contenuto è possibile filtrare per categoria.
- **Elenco a tendina**: una riga per ogni codice; aprendo la tendina appare il contenuto.
  La ricerca e il filtro per categoria si trovano sopra. Dopo le prime voci
  (impostazione predefinita 5), **Mostra altre n voci** visualizza il resto.

I contenuti vengono visualizzati nella lingua impostata dai lettori nell’app
. Sopra ogni contenuto, a destra, è sempre presente il link **Apri nel portafoglio prodotti
**; esso rimanda allo stesso argomento nel portale Sales Truck (è richiesta la registrazione).

In alto a destra è possibile selezionare il tipo di propulsione (Tutti, Diesel, Elettrico). Il filtro
ha la precedenza sulla categoria e sulla ricerca e mostra, per ogni codice, la versione corrispondente del
catalogo. Le immagini del catalogo non vengono ancora visualizzate; i download in formato PDF aprono il
portale Sales Truck, dove è necessario effettuare l’accesso.

## Cosa vedete nell’editor CMS

Lo stesso che vedono i lettori, con in più indicazioni sui codici che il catalogo non
riconosce. La modifica avviene nella finestra a schermo intero **Codici prodotto**; la sua anteprima
carica i dati reali del catalogo.
