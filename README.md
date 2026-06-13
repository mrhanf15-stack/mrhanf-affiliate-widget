# Mr. Hanf Affiliate Widget

Das **Mr. Hanf Affiliate Widget** ist ein universelles JavaScript-Modul zur Einbindung von Mr.-Hanf-Affiliate-Produkten auf beliebigen Websites. Es ist nicht an WordPress gebunden und kann auf statischen HTML-Seiten, Webflow-, Wix-, Squarespace-, TYPO3-, Joomla-, Shopware-, PrestaShop- oder individuell entwickelten Websites genutzt werden, sofern die technische Einbindung von JavaScript und CSS möglich ist.

> **Eigentümer und Rechteinhaber:** MRH N-Trade GmbH. Das Modul ist ausschließlich für autorisierte Mr.-Hanf-Affiliate-Partner, bestimmte freigegebene Websites oder Partner mit gültiger Partner-ID beziehungsweise API-Zugang bestimmt.

## Enthaltene Dateien

| Datei / Ordner | Zweck |
|---|---|
| `dist/mrhanf-affiliate-widget.js` | Universelles Vanilla-JavaScript zur Darstellung der Produktkarten. |
| `dist/mrhanf-affiliate-widget.css` | Responsives neutrales Standarddesign. |
| `proxy/mrh-feed-proxy.php` | Sicheres PHP-Proxy-Beispiel für CSV/XML-Feeds mit serverseitiger Normalisierung zu JSON. |
| `proxy/config.example.php` | Beispielkonfiguration für private Feed-URL, Cache und erlaubte Domains. |
| `examples/basic.html` | Lokale Demo mit Beispiel-JSON. |
| `examples/proxy.html` | Beispiel für produktive Einbindung über den Proxy. |
| `examples/sample-feed.json` | Lokale Beispieldaten für Tests ohne externe Feed-URL. |
| `docs/ARCHITECTURE.md` | Technische Architektur und Datenvertrag. |
| `LICENSE.md` | Proprietäre Nutzungsbedingungen. |
| `NOTICE.md` | Rechte-, Eigentums- und Haftungshinweise. |

## Schnellstart mit Demo-Daten

Für einen ersten lokalen Test kann die Demo `examples/basic.html` über einen lokalen Webserver geöffnet werden. Direktes Öffnen per `file://` kann abhängig vom Browser den Datenabruf blockieren.

```html
<link rel="stylesheet" href="/pfad/mrhanf-affiliate-widget.css">

<div
    data-mrh-affiliate-widget
    data-feed-url="/pfad/sample-feed.json"
    data-partner-id="DEINE-PARTNER-ID"
    data-limit="6"
    data-columns="3">
</div>

<script src="/pfad/mrhanf-affiliate-widget.js" defer></script>
```

## Produktiver Einsatz mit Proxy

Für den produktiven Einsatz wird der Proxy empfohlen, damit private Feed-URLs, API-Keys oder Partnerzugänge nicht im Browser sichtbar werden. Kopiere dafür `proxy/config.example.php` zu `proxy/config.local.php` und trage die persönliche Feed-URL ein.

```php
// proxy/config.local.php
define('MRH_FEED_URL', 'https://SHOP-URL/affiliate_feed.php?format=csv&key=DEIN_API_KEY');
define('MRH_CACHE_TTL', 21600);
define('MRH_ALLOWED_ORIGINS', array('https://www.example-partner.de'));
define('MRH_PUBLIC_TOKEN', '');
```

Danach kann das Widget den Proxy-Endpunkt laden:

```html
<div
    data-mrh-affiliate-widget
    data-feed-url="/proxy/mrh-feed-proxy.php"
    data-partner-id="DEINE-PARTNER-ID"
    data-limit="6"
    data-columns="3"
    data-button-label="Produkt ansehen">
</div>
```

## Konfigurationsparameter

| Attribut | Beispiel | Beschreibung |
|---|---|---|
| `data-feed-url` | `/proxy/mrh-feed-proxy.php` | JSON-, CSV- oder XML-Endpunkt. Empfohlen ist der Proxy-JSON-Endpunkt. |
| `data-partner-id` | `PARTNER123` | Partner-ID für Deeplinks oder Tracking-Parameter. |
| `data-tracking-param` | `refID` | Tracking-Parameter, falls die URL noch keinen Partnerparameter enthält. |
| `data-limit` | `6` | Maximale Anzahl dargestellter Produkte. |
| `data-columns` | `3` | Spaltenanzahl von 1 bis 4. |
| `data-category` | `Seeds` | Optionaler Kategorie-Filter. |
| `data-brand` | `Herstellername` | Optionaler Hersteller-/Markenfilter. |
| `data-query` | `classic` | Optionaler Suchfilter über Name, Beschreibung, Marke und Kategorie. |
| `data-sort` | `price_asc` | Sortierung: `default`, `price_asc`, `price_desc`, `name_asc`, `random`. |
| `data-button-label` | `Produkt ansehen` | Text des Call-to-Action-Buttons. |
| `data-show-description` | `true` | Beschreibung anzeigen oder ausblenden. |
| `data-show-notice` | `true` | Dezenten Hinweis „Mr. Hanf Affiliate Partner System“ anzeigen. |

## Rechtliche und wirtschaftliche Einschränkungen

Das Modul darf **nicht verkauft, weiterverkauft, vermietet, unterlizenziert oder kommerziell vertrieben werden**. Eine Weitergabe an Agenturen, Entwickler oder Techniker ist nur zweckgebunden zur Installation, Wartung oder Integration für autorisierte Mr.-Hanf-Affiliate-Partner erlaubt. Jede darüber hinausgehende Nutzung, Veröffentlichung oder kommerzielle Verwertung bedarf der vorherigen schriftlichen Zustimmung der **MRH N-Trade GmbH**.

## Haftungsausschluss

Das Modul wird als technische Integrationshilfe bereitgestellt. Für fehlerhafte Einbindungen, Änderungen durch Dritte, Serverkonfigurationen, Browser-Inkompatibilitäten, Caching-Probleme oder rechtliche Anforderungen der jeweiligen Partnerwebsite übernimmt MRH N-Trade GmbH keine Haftung, soweit gesetzlich zulässig. Betreiber der einbindenden Website bleiben für die rechtmäßige Nutzung, Kennzeichnung von Affiliate-Links, Datenschutzinformationen und die technische Absicherung ihrer Website verantwortlich.

## Hinweis zur Weiterentwicklung

Dieses Widget ist als universelle Ergänzung zum bestehenden WordPress-Plugin gedacht. Es ersetzt kein vollständiges Shopsystem-Plugin für Shopware, PrestaShop oder Shopify, kann aber als leichter Einbettungscode für viele Partnerseiten deutlich schneller eingesetzt werden.
