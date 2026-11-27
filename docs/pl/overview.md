# Lista produktów z katalogu

Widżet wyświetla wybór kodów V wraz z krótkim opisem, korzyściami dla klienta,
opisem, danymi technicznymi i uwagami z katalogu produktów MAN. W
edytorze wybiera się jedynie kody; nazwy i treści są pobierane
z katalogu podczas ładowania. Dzięki temu strona pozostaje aktualna,
bez konieczności przepisywania tekstów.

Do momentu bezpośredniego połączenia z katalogiem produktów widżet odczytuje plik eksportu,
który znajduje się w bibliotece Staffbase (zbiór zawierający plik `meta.json` oraz po jednym pliku dla każdego kodu i
języka).

## Co widzą czytelnicy

W zależności od układu:

- **Przeglądarka katalogu**: po lewej stronie lista kodów z możliwością wyszukiwania, po prawej treść
  wybranego kodu. Nad treścią znajduje się filtr według kategorii.
- **Lista rozwijana**: jeden wiersz na kod; po rozwinięciu pojawia się treść.
  Wyszukiwarka i filtr kategorii znajdują się powyżej. Po wyświetleniu pierwszych wpisów
  (domyślnie 5) opcja **Pokaż kolejne n wpisów** wyświetla pozostałą część.

Treści wyświetlane są w języku ustawionym przez czytelników w aplikacji.
Nad każdą treścią po prawej stronie znajduje się zawsze link **Otwórz w portfolio produktów**;
prowadzi on do tego samego tematu w portalu Sales Truck (wymagane logowanie).

W prawym górnym rogu można wybrać rodzaj napędu (Wszystkie, Diesel, Elektryczny). Filtr
działa przed kategoriami i wyszukiwaniem i wyświetla odpowiednią wersję
katalogu dla danego kodu. Zdjęcia z katalogu nie są jeszcze wyświetlane; pliki PDF do pobrania otwierają
portal Sales Truck i wymagają tam logowania.

## Co widzisz w edytorze CMS

To samo, co czytelnicy, dodatkowo wskazówki dotyczące kodów, których katalog nie
rozpoznaje. Edycja odbywa się w oknie pełnoekranowym **Kody produktów**; jego podgląd
ładuje rzeczywiste dane katalogowe.
