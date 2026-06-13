# Architektur: Mr. Hanf Affiliate Widget

Das **Mr. Hanf Affiliate Widget** ist als neutrales, universell einbindbares Frontend-Modul konzipiert. Es soll nicht an WordPress gebunden sein, sondern auf klassischen HTML-Seiten, Webflow-, Wix-, Squarespace-, TYPO3-, Joomla-, Shopware-, PrestaShop- oder individuell entwickelten Websites eingebunden werden können. Die Auslieferung bleibt lokal vorbereitet; es werden keine Live-Systeme, Repositories oder produktiven Dateien verändert.

## Zielbild

Das Widget besteht aus einem kleinen Vanilla-JavaScript, einer optionalen CSS-Datei, einem sicheren PHP-Proxy-Beispiel und mehreren Einbindungsbeispielen. Das JavaScript rendert Produktkarten aus einem JSON-Endpunkt. Für produktive Installationen wird empfohlen, die private Feed-URL mit API-Key **nicht direkt im Browser** zu verwenden, sondern über den mitgelieferten Proxy serverseitig abzurufen und als bereinigtes JSON auszugeben.

| Bestandteil | Aufgabe | Öffentlich im Browser sichtbar? |
|---|---|---:|
| `dist/mrhanf-affiliate-widget.js` | Lädt Produktdaten, filtert/sortiert und rendert Produktkarten. | Ja |
| `dist/mrhanf-affiliate-widget.css` | Neutrales responsives Kartenlayout. | Ja |
| `proxy/mrh-feed-proxy.php` | Ruft den CSV/XML-Feed serverseitig ab, normalisiert ihn zu JSON und cached die Ausgabe. | Nein, nur Endpoint sichtbar |
| `proxy/config.example.php` | Beispielkonfiguration für Feed-URL, Cache und erlaubte Domains. | Nein, muss zu `config.local.php` kopiert werden |
| `examples/*.html` | Einbindungsbeispiele für Partner-Websites. | Ja |

## Unterstützte Integrationswege

Die empfohlene produktive Variante ist der **sichere Proxy-Modus**. Dabei liegt die private Feed-URL inklusive API-Key ausschließlich auf dem Server des Partners oder auf einem von MRH N-Trade GmbH kontrollierten Auslieferungssystem. Das Widget lädt nur den neutralisierten JSON-Endpunkt. Für reine Tests oder öffentliche Produktdaten kann auch ein direkter JSON-Endpunkt verwendet werden.

| Modus | Beschreibung | Bewertung |
|---|---|---|
| Sicherer Proxy-Modus | Browser lädt `/proxy/mrh-feed-proxy.php`; der Proxy ruft CSV/XML mit API-Key serverseitig ab. | Empfohlen |
| Direkter JSON-Modus | Browser lädt eine bereits öffentliche JSON-Datei oder einen öffentlichen JSON-Endpunkt. | Für Demo und statische Seiten geeignet |
| Direkter CSV/XML-Modus | Browser lädt den Feed direkt, sofern CORS und öffentliche Nutzung erlaubt sind. | Nicht als Standard empfohlen, weil API-Keys sichtbar werden könnten |

## Datenvertrag

Das Widget erwartet intern normalisierte Produktobjekte. Der Proxy wandelt die bestehenden Feed-Felder aus CSV oder Google-Shopping-XML in dieses einheitliche Format um. Dadurch bleibt das Frontend unabhängig davon, ob die Quelle ursprünglich CSV, XML oder später JSON ist.

| Normalisiertes Feld | Quelle CSV | Quelle XML |
|---|---|---|
| `id` | `Produkt-ID` | `g:id` |
| `name` | `Produktname` | `title` |
| `description` | `Kurzbeschreibung` | `description` |
| `price` | `Preis (brutto)` | `g:price` |
| `sale_price` | `Sonderpreis (brutto)` | `g:sale_price` |
| `currency` | `Währung` | aus Preiswert oder Fallback |
| `brand` | `Hersteller` | `g:brand` |
| `category` | `Kategorie` | `g:product_type` |
| `image_url` | `Bild-URL` | `g:image_link` |
| `additional_images` | `Weitere Bilder` | `g:additional_image_link` |
| `url` | `Produkt-URL` | `link` |
| `affiliate_url` | `Deeplink (mit Affiliate-ID)` | `link` |
| `availability` | `Verfügbarkeit` | `g:availability` |
| `shipping_time` | `Lieferzeit` | optional |
| `base_price` | `Grundpreis` | `g:unit_pricing_measure` |

## Sicherheitsentscheidung

API-Keys gehören nicht in HTML, JavaScript oder öffentlich sichtbare URLs. Deshalb enthält das Modul ein Proxy-Beispiel, das die private Feed-URL in `config.local.php` hält, die Daten cached, JSON zurückgibt und optional erlaubte Ursprungsdomains prüft. Das Widget selbst ist bewusst API-key-frei.

## Sichtbarer Rechtehinweis

Das Paket enthält einen dezenten technischen Hinweis in Dokumentation und Beispieltexten: **Mr. Hanf Affiliate Partner System**. Die Rechte- und Lizenzdateien nennen **MRH N-Trade GmbH** als Eigentümer und Rechteinhaber. Der Hinweis ist so formuliert, dass das Modul neutral auf Partnerseiten einsetzbar bleibt, ohne eine konkrete Drittseite als Plugin-URI oder Plattformbindung zu setzen.
