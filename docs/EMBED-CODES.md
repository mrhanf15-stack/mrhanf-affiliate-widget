# Einbindungscodes

Diese Datei enthält kompakte Einbindungsbeispiele für das **Mr. Hanf Affiliate Widget**. Für produktive Websites wird der Proxy-Modus empfohlen, damit private Feed-URLs und API-Keys nicht öffentlich im HTML stehen.

## Empfohlene produktive Einbindung

```html
<link rel="stylesheet" href="https://DEINE-DOMAIN.de/mrhanf-widget/dist/mrhanf-affiliate-widget.css">

<div
    data-mrh-affiliate-widget
    data-feed-url="https://DEINE-DOMAIN.de/mrhanf-widget/proxy/mrh-feed-proxy.php"
    data-partner-id="DEINE-PARTNER-ID"
    data-limit="6"
    data-columns="3"
    data-button-label="Produkt ansehen"
    data-show-notice="true">
</div>

<script src="https://DEINE-DOMAIN.de/mrhanf-widget/dist/mrhanf-affiliate-widget.js" defer></script>
```

## Einbindung mit Kategorie-Filter

```html
<div
    data-mrh-affiliate-widget
    data-feed-url="/mrhanf-widget/proxy/mrh-feed-proxy.php"
    data-partner-id="DEINE-PARTNER-ID"
    data-category="Seeds"
    data-limit="4"
    data-columns="4"
    data-sort="random">
</div>
```

## Einbindung mit Suchfilter

```html
<div
    data-mrh-affiliate-widget
    data-feed-url="/mrhanf-widget/proxy/mrh-feed-proxy.php"
    data-partner-id="DEINE-PARTNER-ID"
    data-query="classic"
    data-limit="3"
    data-columns="3">
</div>
```

## Manuelle Initialisierung per JavaScript

```html
<div id="mrh-products"></div>
<link rel="stylesheet" href="/mrhanf-widget/dist/mrhanf-affiliate-widget.css">
<script src="/mrhanf-widget/dist/mrhanf-affiliate-widget.js"></script>
<script>
window.MRHAffiliateWidget.init('#mrh-products', {
    feedUrl: '/mrhanf-widget/proxy/mrh-feed-proxy.php',
    partnerId: 'DEINE-PARTNER-ID',
    limit: 6,
    columns: 3,
    showNotice: true
});
</script>
```

## Wichtiger Sicherheitshinweis

Private Feed-URLs mit API-Key sollen nicht direkt in `data-feed-url` eingetragen werden. Stattdessen sollte der PHP-Proxy genutzt werden. Die Datei `proxy/config.local.php` darf nicht öffentlich abrufbar sein und sollte nicht in öffentliche Repositories gelangen.
