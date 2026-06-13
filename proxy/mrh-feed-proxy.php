<?php
/**
 * Mr. Hanf Affiliate Widget Feed Proxy
 *
 * Eigentümer/Rechteinhaber: MRH N-Trade GmbH
 * Lizenz: Proprietär – nur für autorisierte Mr.-Hanf-Affiliate-Partner.
 *
 * Zweck:
 * - Private CSV/XML-Feed-URL inklusive API-Key serverseitig speichern.
 * - Feed in normalisiertes JSON für das JavaScript-Widget umwandeln.
 * - API-Key und Original-Feed-URL niemals im Browser ausgeben.
 */

declare(strict_types=1);

$configFile = __DIR__ . '/config.local.php';
if (!is_file($configFile)) {
    respond_error(500, 'Konfigurationsdatei fehlt. Bitte config.example.php zu config.local.php kopieren und anpassen.');
}

require $configFile;

$feedUrl = defined('MRH_FEED_URL') ? (string) MRH_FEED_URL : '';
$cacheTtl = defined('MRH_CACHE_TTL') ? max(60, (int) MRH_CACHE_TTL) : 21600;
$cacheDir = defined('MRH_CACHE_DIR') ? (string) MRH_CACHE_DIR : (__DIR__ . '/cache');
$allowedOrigins = defined('MRH_ALLOWED_ORIGINS') && is_array(MRH_ALLOWED_ORIGINS) ? MRH_ALLOWED_ORIGINS : array('*');
$publicToken = defined('MRH_PUBLIC_TOKEN') ? (string) MRH_PUBLIC_TOKEN : '';

set_cors_headers($allowedOrigins);

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    respond_error(405, 'Nur GET ist erlaubt.');
}

if ($publicToken !== '') {
    $requestToken = isset($_GET['token']) ? (string) $_GET['token'] : '';
    if (!hash_equals($publicToken, $requestToken)) {
        respond_error(403, 'Ungültiger Widget-Token.');
    }
}

if ($feedUrl === '' || !preg_match('~^https?://~i', $feedUrl)) {
    respond_error(500, 'MRH_FEED_URL ist nicht korrekt konfiguriert.');
}

if (!is_dir($cacheDir) && !mkdir($cacheDir, 0755, true) && !is_dir($cacheDir)) {
    respond_error(500, 'Cache-Verzeichnis konnte nicht angelegt werden.');
}

$cacheFile = rtrim($cacheDir, '/\\') . '/mrh-feed-' . sha1($feedUrl) . '.json';
if (is_file($cacheFile) && (time() - filemtime($cacheFile)) < $cacheTtl) {
    header('Content-Type: application/json; charset=UTF-8');
    header('Cache-Control: public, max-age=300');
    readfile($cacheFile);
    exit;
}

try {
    $raw = fetch_url($feedUrl);
    $format = detect_format($feedUrl, $raw);
    $products = $format === 'xml' ? parse_xml_feed($raw) : parse_csv_feed($raw);

    $payload = array(
        'version' => '1.0.0',
        'system' => 'Mr. Hanf Affiliate Partner System',
        'generated_at' => gmdate('c'),
        'source_format' => $format,
        'count' => count($products),
        'products' => $products,
    );

    $json = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    if ($json === false) {
        throw new RuntimeException('JSON-Ausgabe konnte nicht erstellt werden.');
    }

    file_put_contents($cacheFile, $json, LOCK_EX);

    header('Content-Type: application/json; charset=UTF-8');
    header('Cache-Control: public, max-age=300');
    echo $json;
} catch (Throwable $e) {
    respond_error(502, 'Feed konnte nicht verarbeitet werden.', array('detail' => $e->getMessage()));
}

function set_cors_headers(array $allowedOrigins): void
{
    $origin = isset($_SERVER['HTTP_ORIGIN']) ? (string) $_SERVER['HTTP_ORIGIN'] : '';
    if (in_array('*', $allowedOrigins, true)) {
        header('Access-Control-Allow-Origin: *');
    } elseif ($origin !== '' && in_array($origin, $allowedOrigins, true)) {
        header('Access-Control-Allow-Origin: ' . $origin);
        header('Vary: Origin');
    }
    header('Access-Control-Allow-Methods: GET, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type');
    header('X-Content-Type-Options: nosniff');
}

function fetch_url(string $url): string
{
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, array(
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_MAXREDIRS => 3,
            CURLOPT_CONNECTTIMEOUT => 8,
            CURLOPT_TIMEOUT => 20,
            CURLOPT_USERAGENT => 'MRH-Affiliate-Widget-Proxy/1.0',
        ));
        $body = curl_exec($ch);
        $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $error = curl_error($ch);
        curl_close($ch);
        if ($body === false || $status >= 400) {
            throw new RuntimeException('HTTP-Fehler beim Feed-Abruf: ' . $status . ' ' . $error);
        }
        return (string) $body;
    }

    $context = stream_context_create(array(
        'http' => array(
            'method' => 'GET',
            'timeout' => 20,
            'header' => "User-Agent: MRH-Affiliate-Widget-Proxy/1.0\r\n",
        ),
    ));
    $body = @file_get_contents($url, false, $context);
    if ($body === false) {
        throw new RuntimeException('Feed konnte nicht per file_get_contents geladen werden.');
    }
    return (string) $body;
}

function detect_format(string $url, string $raw): string
{
    $trimmed = ltrim($raw);
    if (stripos($url, 'format=xml') !== false || str_starts_with($trimmed, '<')) {
        return 'xml';
    }
    return 'csv';
}

function parse_csv_feed(string $raw): array
{
    $raw = preg_replace('/^\xEF\xBB\xBF/', '', $raw) ?? $raw;
    $handle = fopen('php://temp', 'r+');
    if ($handle === false) {
        throw new RuntimeException('Temporärer CSV-Speicher konnte nicht geöffnet werden.');
    }
    fwrite($handle, $raw);
    rewind($handle);

    $headers = fgetcsv($handle, 0, ';');
    if (!is_array($headers)) {
        fclose($handle);
        return array();
    }
    $headers = array_map('trim', $headers);
    $products = array();

    while (($row = fgetcsv($handle, 0, ';')) !== false) {
        $assoc = array();
        foreach ($headers as $index => $header) {
            $assoc[$header] = isset($row[$index]) ? (string) $row[$index] : '';
        }
        $product = normalize_csv_product($assoc);
        if ($product['name'] !== '' && $product['affiliate_url'] !== '') {
            $products[] = $product;
        }
    }

    fclose($handle);
    return $products;
}

function normalize_csv_product(array $row): array
{
    $price = clean_price($row['Preis (brutto)'] ?? '');
    $salePrice = clean_price($row['Sonderpreis (brutto)'] ?? '');
    $additionalImages = array_values(array_filter(array_map('trim', explode('|', (string) ($row['Weitere Bilder'] ?? '')))));

    return array(
        'id' => trim((string) ($row['Produkt-ID'] ?? '')),
        'ean' => trim((string) ($row['EAN/GTIN'] ?? '')),
        'model' => trim((string) ($row['Artikelnummer'] ?? '')),
        'name' => trim((string) ($row['Produktname'] ?? '')),
        'description' => trim((string) ($row['Kurzbeschreibung'] ?? '')),
        'price' => $price,
        'sale_price' => $salePrice,
        'currency' => trim((string) ($row['Währung'] ?? 'EUR')),
        'brand' => trim((string) ($row['Hersteller'] ?? '')),
        'category' => trim((string) ($row['Kategorie'] ?? '')),
        'image_url' => trim((string) ($row['Bild-URL'] ?? '')),
        'additional_images' => $additionalImages,
        'url' => trim((string) ($row['Produkt-URL'] ?? '')),
        'affiliate_url' => trim((string) ($row['Deeplink (mit Affiliate-ID)'] ?? ($row['Produkt-URL'] ?? ''))),
        'availability' => trim((string) ($row['Verfügbarkeit'] ?? '')),
        'shipping_cost' => trim((string) ($row['Versandkosten'] ?? '')),
        'shipping_time' => trim((string) ($row['Lieferzeit'] ?? '')),
        'weight' => trim((string) ($row['Gewicht (kg)'] ?? '')),
        'base_price' => trim((string) ($row['Grundpreis'] ?? '')),
        'attributes' => trim((string) ($row['Attribute'] ?? '')),
    );
}

function parse_xml_feed(string $raw): array
{
    $xml = simplexml_load_string($raw, SimpleXMLElement::class, LIBXML_NONET | LIBXML_NOERROR | LIBXML_NOWARNING);
    if (!$xml instanceof SimpleXMLElement) {
        throw new RuntimeException('XML-Feed konnte nicht gelesen werden.');
    }

    $items = $xml->channel->item ?? array();
    $products = array();
    foreach ($items as $item) {
        $g = $item->children('http://base.google.com/ns/1.0');
        $additional = array();
        foreach ($g->additional_image_link as $image) {
            $additional[] = trim((string) $image);
        }
        $priceParts = split_price_currency((string) ($g->price ?? ''));
        $saleParts = split_price_currency((string) ($g->sale_price ?? ''));
        $link = trim((string) ($item->link ?? ''));

        $product = array(
            'id' => trim((string) ($g->id ?? '')),
            'ean' => trim((string) ($g->gtin ?? '')),
            'model' => trim((string) ($g->mpn ?? '')),
            'name' => trim((string) ($item->title ?? '')),
            'description' => trim(strip_tags((string) ($item->description ?? ''))),
            'price' => $priceParts['price'],
            'sale_price' => $saleParts['price'],
            'currency' => $priceParts['currency'] !== '' ? $priceParts['currency'] : ($saleParts['currency'] !== '' ? $saleParts['currency'] : 'EUR'),
            'brand' => trim((string) ($g->brand ?? '')),
            'category' => trim((string) ($g->product_type ?? '')),
            'image_url' => trim((string) ($g->image_link ?? '')),
            'additional_images' => $additional,
            'url' => $link,
            'affiliate_url' => $link,
            'availability' => trim((string) ($g->availability ?? '')),
            'shipping_cost' => '',
            'shipping_time' => '',
            'weight' => trim((string) ($g->shipping_weight ?? '')),
            'base_price' => trim((string) ($g->unit_pricing_measure ?? '')),
            'attributes' => '',
        );

        if ($product['name'] !== '' && $product['affiliate_url'] !== '') {
            $products[] = $product;
        }
    }
    return $products;
}

function clean_price(string $value): string
{
    if (preg_match('/-?\d+[\d.,]*/', $value, $match)) {
        return str_replace(',', '.', $match[0]);
    }
    return trim($value);
}

function split_price_currency(string $value): array
{
    $price = clean_price($value);
    $currency = '';
    if (preg_match('/\b(EUR|USD|CHF|GBP|CAD|AUD)\b/i', $value, $match)) {
        $currency = strtoupper($match[1]);
    }
    return array('price' => $price, 'currency' => $currency);
}

function respond_error(int $status, string $message, array $extra = array()): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=UTF-8');
    header('X-Content-Type-Options: nosniff');
    echo json_encode(array_merge(array(
        'success' => false,
        'message' => $message,
    ), $extra), JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRETTY_PRINT);
    exit;
}
