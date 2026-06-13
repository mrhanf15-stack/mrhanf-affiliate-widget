<?php
/**
 * Beispielkonfiguration für den Mr. Hanf Affiliate Widget Proxy.
 *
 * Anwendung:
 * 1. Diese Datei zu config.local.php kopieren.
 * 2. MRH_FEED_URL mit der persönlichen CSV- oder XML-Feed-URL ersetzen.
 * 3. MRH_ALLOWED_ORIGINS auf die eigene Domain beschränken.
 * 4. config.local.php niemals öffentlich veröffentlichen oder in ein öffentliches Repository committen.
 */

declare(strict_types=1);

// Private Feed-URL aus dem Mr.-Hanf-Affiliate-Bereich. Diese URL darf nicht direkt im Browser/HTML stehen.
define('MRH_FEED_URL', 'https://SHOP-URL/affiliate_feed.php?format=csv&key=DEIN_API_KEY');

// Cache-Zeit in Sekunden. Der bestehende Feed wird typischerweise mehrstündig aktualisiert; 6 Stunden sind ein sinnvoller Standard.
define('MRH_CACHE_TTL', 21600);

// Cache-Verzeichnis relativ zu dieser Proxy-Datei oder absoluter Serverpfad.
define('MRH_CACHE_DIR', __DIR__ . '/cache');

// Erlaubte Webseiten, die diesen Proxy per Browser abrufen dürfen. Für Produktion nicht bei "*" lassen.
define('MRH_ALLOWED_ORIGINS', array(
    'https://www.example-partner.de',
    'https://example-partner.de',
));

// Optionaler öffentlicher Widget-Token. Wenn leer, wird kein token-Parameter verlangt.
// Hinweis: Ein Token im Frontend ist kein Geheimnis, reduziert aber einfache Fremdnutzung.
define('MRH_PUBLIC_TOKEN', '');
