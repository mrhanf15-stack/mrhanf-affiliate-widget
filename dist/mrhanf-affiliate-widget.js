/*
 * Mr. Hanf Affiliate Widget
 * Eigentümer/Rechteinhaber: MRH N-Trade GmbH
 * Lizenz: Proprietär – nur für autorisierte Mr.-Hanf-Affiliate-Partner.
 */
(function (window, document) {
    'use strict';

    var VERSION = '1.0.0';

    var DEFAULTS = {
        feedUrl: '',
        partnerId: '',
        trackingParam: 'refID',
        limit: 6,
        columns: 3,
        category: '',
        brand: '',
        query: '',
        sort: 'default',
        buttonLabel: 'Bei Mr. Hanf ansehen',
        target: '_blank',
        showDescription: true,
        showBrand: true,
        showAvailability: true,
        showShipping: true,
        showNotice: true,
        currency: 'EUR',
        emptyText: 'Aktuell sind keine passenden Mr. Hanf Produkte verfügbar.',
        errorText: 'Der Mr. Hanf Affiliate Feed konnte aktuell nicht geladen werden.'
    };

    function extend(target) {
        var i;
        var source;
        var key;
        target = target || {};
        for (i = 1; i < arguments.length; i += 1) {
            source = arguments[i] || {};
            for (key in source) {
                if (Object.prototype.hasOwnProperty.call(source, key) && source[key] !== undefined) {
                    target[key] = source[key];
                }
            }
        }
        return target;
    }

    function toBoolean(value, fallback) {
        if (value === undefined || value === null || value === '') {
            return fallback;
        }
        if (typeof value === 'boolean') {
            return value;
        }
        return !(/^(0|false|no|nein|off)$/i).test(String(value));
    }

    function toInteger(value, fallback, min, max) {
        var parsed = parseInt(value, 10);
        if (Number.isNaN(parsed)) {
            return fallback;
        }
        if (typeof min === 'number') {
            parsed = Math.max(min, parsed);
        }
        if (typeof max === 'number') {
            parsed = Math.min(max, parsed);
        }
        return parsed;
    }

    function dataValue(element, names) {
        var i;
        var value;
        for (i = 0; i < names.length; i += 1) {
            value = element.getAttribute('data-' + names[i]);
            if (value !== null && value !== '') {
                return value;
            }
        }
        return undefined;
    }

    function readElementConfig(element) {
        return {
            feedUrl: dataValue(element, ['feed-url', 'mrh-feed-url']) || DEFAULTS.feedUrl,
            partnerId: dataValue(element, ['partner-id', 'affiliate-id', 'mrh-partner-id']) || DEFAULTS.partnerId,
            trackingParam: dataValue(element, ['tracking-param']) || DEFAULTS.trackingParam,
            limit: toInteger(dataValue(element, ['limit']), DEFAULTS.limit, 1, 60),
            columns: toInteger(dataValue(element, ['columns', 'cols']), DEFAULTS.columns, 1, 4),
            category: dataValue(element, ['category']) || DEFAULTS.category,
            brand: dataValue(element, ['brand', 'manufacturer']) || DEFAULTS.brand,
            query: dataValue(element, ['query', 'q', 'search']) || DEFAULTS.query,
            sort: dataValue(element, ['sort']) || DEFAULTS.sort,
            buttonLabel: dataValue(element, ['button-label']) || DEFAULTS.buttonLabel,
            target: dataValue(element, ['target']) || DEFAULTS.target,
            showDescription: toBoolean(dataValue(element, ['show-description']), DEFAULTS.showDescription),
            showBrand: toBoolean(dataValue(element, ['show-brand']), DEFAULTS.showBrand),
            showAvailability: toBoolean(dataValue(element, ['show-availability']), DEFAULTS.showAvailability),
            showShipping: toBoolean(dataValue(element, ['show-shipping']), DEFAULTS.showShipping),
            showNotice: toBoolean(dataValue(element, ['show-notice']), DEFAULTS.showNotice),
            currency: dataValue(element, ['currency']) || DEFAULTS.currency,
            emptyText: dataValue(element, ['empty-text']) || DEFAULTS.emptyText,
            errorText: dataValue(element, ['error-text']) || DEFAULTS.errorText
        };
    }

    function normalizeWhitespace(value) {
        return String(value || '').replace(/\s+/g, ' ').trim();
    }

    function coalesce() {
        var i;
        for (i = 0; i < arguments.length; i += 1) {
            if (arguments[i] !== undefined && arguments[i] !== null && String(arguments[i]).trim() !== '') {
                return arguments[i];
            }
        }
        return '';
    }

    function parsePrice(value) {
        var text = normalizeWhitespace(value);
        var match;
        if (!text) {
            return '';
        }
        match = text.match(/-?\d+[\d.,]*/);
        return match ? match[0].replace(',', '.') : text;
    }

    function detectCurrency(value, fallback) {
        var text = normalizeWhitespace(value);
        var match = text.match(/\b(EUR|USD|CHF|GBP|CAD|AUD)\b/i);
        return match ? match[1].toUpperCase() : fallback;
    }

    function appendTracking(url, partnerId, trackingParam) {
        var separator;
        if (!url) {
            return '';
        }
        if (!partnerId) {
            return url;
        }
        if (url.indexOf('{affiliate_id}') !== -1) {
            return url.replace(/\{affiliate_id\}/g, encodeURIComponent(partnerId));
        }
        if (new RegExp('([?&])' + trackingParam + '=').test(url) || /([?&])(ref|refID)=/.test(url)) {
            return url;
        }
        separator = url.indexOf('?') === -1 ? '?' : '&';
        return url + separator + encodeURIComponent(trackingParam) + '=' + encodeURIComponent(partnerId);
    }

    function normalizeProduct(raw, options) {
        var rawPrice = coalesce(raw.price, raw['Preis (brutto)'], raw['g:price'], raw.price_gross);
        var rawSalePrice = coalesce(raw.sale_price, raw.special_price, raw['Sonderpreis (brutto)'], raw['g:sale_price']);
        var url = coalesce(raw.affiliate_url, raw.deeplink_affiliate, raw['Deeplink (mit Affiliate-ID)'], raw.deeplink, raw.url, raw.product_url, raw['Produkt-URL'], raw.link);
        var additionalImages = coalesce(raw.additional_images, raw['Weitere Bilder'], raw['g:additional_image_link']);

        return {
            id: normalizeWhitespace(coalesce(raw.id, raw.product_id, raw['Produkt-ID'], raw['g:id'])),
            ean: normalizeWhitespace(coalesce(raw.ean, raw.gtin, raw['EAN/GTIN'], raw['g:gtin'])),
            model: normalizeWhitespace(coalesce(raw.model, raw.mpn, raw['Artikelnummer'], raw['g:mpn'])),
            name: normalizeWhitespace(coalesce(raw.name, raw.title, raw['Produktname'])),
            description: normalizeWhitespace(coalesce(raw.description, raw.short_description, raw['Kurzbeschreibung'])),
            price: parsePrice(rawPrice),
            sale_price: parsePrice(rawSalePrice),
            currency: normalizeWhitespace(coalesce(raw.currency, raw['Währung'], detectCurrency(rawPrice, options.currency))),
            brand: normalizeWhitespace(coalesce(raw.brand, raw.manufacturer, raw['Hersteller'], raw['g:brand'])),
            category: normalizeWhitespace(coalesce(raw.category, raw.product_type, raw['Kategorie'], raw['g:product_type'])),
            image_url: normalizeWhitespace(coalesce(raw.image_url, raw.image, raw['Bild-URL'], raw['g:image_link'])),
            additional_images: Array.isArray(additionalImages) ? additionalImages : String(additionalImages || '').split('|').filter(Boolean),
            url: appendTracking(String(url || ''), options.partnerId, options.trackingParam),
            availability: normalizeWhitespace(coalesce(raw.availability, raw['Verfügbarkeit'], raw['g:availability'])),
            shipping_cost: normalizeWhitespace(coalesce(raw.shipping_cost, raw['Versandkosten'])),
            shipping_time: normalizeWhitespace(coalesce(raw.shipping_time, raw['Lieferzeit'])),
            base_price: normalizeWhitespace(coalesce(raw.base_price, raw['Grundpreis'], raw['g:unit_pricing_measure'])),
            raw: raw
        };
    }

    function parseDelimited(text, delimiter) {
        var rows = [];
        var row = [];
        var field = '';
        var i;
        var char;
        var next;
        var inQuotes = false;

        text = String(text || '').replace(/^\uFEFF/, '');
        for (i = 0; i < text.length; i += 1) {
            char = text[i];
            next = text[i + 1];
            if (char === '"') {
                if (inQuotes && next === '"') {
                    field += '"';
                    i += 1;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if (char === delimiter && !inQuotes) {
                row.push(field);
                field = '';
            } else if ((char === '\n' || char === '\r') && !inQuotes) {
                if (char === '\r' && next === '\n') {
                    i += 1;
                }
                row.push(field);
                if (row.some(function (cell) { return String(cell).trim() !== ''; })) {
                    rows.push(row);
                }
                row = [];
                field = '';
            } else {
                field += char;
            }
        }
        row.push(field);
        if (row.some(function (cell) { return String(cell).trim() !== ''; })) {
            rows.push(row);
        }
        return rows;
    }

    function csvToObjects(text) {
        var delimiter = String(text || '').split('\n')[0].indexOf(';') !== -1 ? ';' : ',';
        var rows = parseDelimited(text, delimiter);
        var headers;
        if (rows.length < 2) {
            return [];
        }
        headers = rows.shift().map(function (header) { return normalizeWhitespace(header); });
        return rows.map(function (row) {
            var item = {};
            headers.forEach(function (header, index) {
                item[header] = row[index] || '';
            });
            return item;
        });
    }

    function xmlText(node, tagNames) {
        var i;
        var found;
        for (i = 0; i < tagNames.length; i += 1) {
            found = node.getElementsByTagName(tagNames[i])[0] || node.getElementsByTagName('g:' + tagNames[i])[0];
            if (found && found.textContent) {
                return found.textContent;
            }
        }
        return '';
    }

    function xmlToObjects(text) {
        var parser = new window.DOMParser();
        var xml = parser.parseFromString(text, 'application/xml');
        var error = xml.getElementsByTagName('parsererror')[0];
        var items;
        if (error) {
            throw new Error('XML-Feed konnte nicht gelesen werden.');
        }
        items = Array.prototype.slice.call(xml.getElementsByTagName('item'));
        return items.map(function (item) {
            return {
                'g:id': xmlText(item, ['id']),
                title: xmlText(item, ['title']),
                description: xmlText(item, ['description']),
                link: xmlText(item, ['link']),
                'g:image_link': xmlText(item, ['image_link']),
                'g:availability': xmlText(item, ['availability']),
                'g:price': xmlText(item, ['price']),
                'g:sale_price': xmlText(item, ['sale_price']),
                'g:gtin': xmlText(item, ['gtin']),
                'g:mpn': xmlText(item, ['mpn']),
                'g:brand': xmlText(item, ['brand']),
                'g:product_type': xmlText(item, ['product_type']),
                'g:unit_pricing_measure': xmlText(item, ['unit_pricing_measure']),
                'g:additional_image_link': Array.prototype.slice.call(item.getElementsByTagName('g:additional_image_link')).map(function (node) {
                    return node.textContent;
                })
            };
        });
    }

    function normalizePayload(payload, options) {
        var list;
        if (Array.isArray(payload)) {
            list = payload;
        } else if (payload && Array.isArray(payload.products)) {
            list = payload.products;
        } else if (payload && Array.isArray(payload.items)) {
            list = payload.items;
        } else if (payload && Array.isArray(payload.data)) {
            list = payload.data;
        } else {
            list = [];
        }
        return list.map(function (raw) {
            return normalizeProduct(raw, options);
        }).filter(function (product) {
            return product.name && product.url;
        });
    }

    function loadProducts(options) {
        if (!options.feedUrl) {
            return Promise.reject(new Error('Keine Feed-URL konfiguriert.'));
        }
        return window.fetch(options.feedUrl, {
            method: 'GET',
            credentials: 'omit',
            headers: { 'Accept': 'application/json,text/csv,application/xml,text/xml,*/*' }
        }).then(function (response) {
            var contentType = response.headers.get('content-type') || '';
            if (!response.ok) {
                throw new Error('HTTP ' + response.status + ' beim Laden des Feeds.');
            }
            if (contentType.indexOf('application/json') !== -1 || contentType.indexOf('+json') !== -1) {
                return response.json();
            }
            return response.text().then(function (text) {
                var trimmed = text.trim();
                if (trimmed[0] === '{' || trimmed[0] === '[') {
                    return JSON.parse(trimmed);
                }
                if (trimmed[0] === '<') {
                    return xmlToObjects(trimmed);
                }
                return csvToObjects(text);
            });
        }).then(function (payload) {
            return normalizePayload(payload, options);
        });
    }

    function containsInsensitive(haystack, needle) {
        if (!needle) {
            return true;
        }
        return String(haystack || '').toLowerCase().indexOf(String(needle).toLowerCase()) !== -1;
    }

    function filterAndSort(products, options) {
        var filtered = products.filter(function (product) {
            var searchable = [product.name, product.description, product.brand, product.category, product.model, product.ean].join(' ');
            return containsInsensitive(product.category, options.category) &&
                containsInsensitive(product.brand, options.brand) &&
                containsInsensitive(searchable, options.query);
        });

        if (options.sort === 'price_asc') {
            filtered.sort(function (a, b) { return Number(a.sale_price || a.price || 0) - Number(b.sale_price || b.price || 0); });
        } else if (options.sort === 'price_desc') {
            filtered.sort(function (a, b) { return Number(b.sale_price || b.price || 0) - Number(a.sale_price || a.price || 0); });
        } else if (options.sort === 'name_asc') {
            filtered.sort(function (a, b) { return a.name.localeCompare(b.name); });
        } else if (options.sort === 'random') {
            filtered.sort(function () { return Math.random() - 0.5; });
        }

        return filtered.slice(0, options.limit);
    }

    function el(tag, className, text) {
        var element = document.createElement(tag);
        if (className) {
            element.className = className;
        }
        if (text !== undefined && text !== null) {
            element.textContent = text;
        }
        return element;
    }

    function makeLink(url, target, className) {
        var link = el('a', className || '');
        link.href = url;
        link.target = target === '_self' ? '_self' : '_blank';
        if (link.target === '_blank') {
            link.rel = 'nofollow sponsored noopener noreferrer';
        } else {
            link.rel = 'nofollow sponsored';
        }
        return link;
    }

    function formatPrice(value, currency) {
        var numeric = Number(String(value || '').replace(',', '.'));
        if (!Number.isFinite(numeric)) {
            return normalizeWhitespace(value);
        }
        try {
            return new Intl.NumberFormat('de-DE', { style: 'currency', currency: currency || 'EUR' }).format(numeric);
        } catch (error) {
            return numeric.toFixed(2).replace('.', ',') + ' ' + (currency || 'EUR');
        }
    }

    function renderProduct(product, options) {
        var card = el('article', 'mrh-affiliate-card');
        var imageLink = makeLink(product.url, options.target, 'mrh-affiliate-card__image');
        var body = el('div', 'mrh-affiliate-card__body');
        var title = el('h3', 'mrh-affiliate-card__title');
        var titleLink = makeLink(product.url, options.target, '');
        var meta = el('div', 'mrh-affiliate-card__meta');
        var price = product.sale_price || product.price;
        var img;
        var desc;
        var button;

        if (product.image_url) {
            img = document.createElement('img');
            img.src = product.image_url;
            img.alt = product.name;
            img.loading = 'lazy';
            img.decoding = 'async';
            imageLink.appendChild(img);
        } else {
            imageLink.appendChild(el('span', 'mrh-affiliate-card__placeholder', 'Mr. Hanf'));
        }
        card.appendChild(imageLink);

        if (options.showBrand && product.brand) {
            body.appendChild(el('div', 'mrh-affiliate-card__brand', product.brand));
        }

        titleLink.textContent = product.name;
        title.appendChild(titleLink);
        body.appendChild(title);

        if (options.showDescription && product.description) {
            desc = el('p', 'mrh-affiliate-card__desc', product.description.length > 180 ? product.description.slice(0, 177) + '…' : product.description);
            body.appendChild(desc);
        }

        if (product.sale_price && product.price) {
            meta.appendChild(el('span', 'mrh-affiliate-card__oldprice', formatPrice(product.price, product.currency)));
        }
        if (price) {
            meta.appendChild(el('span', 'mrh-affiliate-card__price', formatPrice(price, product.currency)));
        }
        if (options.showAvailability && product.availability) {
            meta.appendChild(el('span', 'mrh-affiliate-card__availability', product.availability));
        }
        body.appendChild(meta);

        if (options.showShipping && (product.shipping_time || product.base_price)) {
            body.appendChild(el('div', 'mrh-affiliate-card__shipping', [product.shipping_time, product.base_price].filter(Boolean).join(' · ')));
        }

        button = makeLink(product.url, options.target, 'mrh-affiliate-card__button');
        button.textContent = options.buttonLabel;
        body.appendChild(button);

        card.appendChild(body);
        return card;
    }

    function render(element, products, options) {
        var result = filterAndSort(products, options);
        var grid = el('div', 'mrh-affiliate-grid mrh-affiliate-grid--cols-' + options.columns);
        element.innerHTML = '';

        if (result.length === 0) {
            element.appendChild(el('div', 'mrh-affiliate-feed-empty', options.emptyText));
            return;
        }

        result.forEach(function (product) {
            grid.appendChild(renderProduct(product, options));
        });
        element.appendChild(grid);

        if (options.showNotice) {
            element.appendChild(el('div', 'mrh-affiliate-widget__notice', 'Mr. Hanf Affiliate Partner System'));
        }
    }

    function setLoading(element) {
        element.innerHTML = '';
        element.appendChild(el('div', 'mrh-affiliate-feed-loading', 'Mr. Hanf Produkte werden geladen …'));
    }

    function setError(element, message) {
        element.innerHTML = '';
        element.appendChild(el('div', 'mrh-affiliate-feed-empty mrh-affiliate-feed-empty--error', message));
    }

    function initElement(element, options) {
        var config = extend({}, DEFAULTS, readElementConfig(element), options || {});
        setLoading(element);
        return loadProducts(config).then(function (products) {
            render(element, products, config);
            return { element: element, options: config, products: products };
        }).catch(function (error) {
            setError(element, config.errorText);
            if (window.console && window.console.warn) {
                window.console.warn('[MRH Affiliate Widget]', error);
            }
            return { element: element, options: config, products: [], error: error };
        });
    }

    function init(target, options) {
        var elements;
        if (!target) {
            elements = Array.prototype.slice.call(document.querySelectorAll('[data-mrh-affiliate-widget]'));
        } else if (typeof target === 'string') {
            elements = Array.prototype.slice.call(document.querySelectorAll(target));
        } else if (target.nodeType === 1) {
            elements = [target];
        } else if (target.length !== undefined) {
            elements = Array.prototype.slice.call(target);
        } else {
            elements = [];
        }
        return Promise.all(elements.map(function (element) { return initElement(element, options); }));
    }

    window.MRHAffiliateWidget = {
        version: VERSION,
        defaults: DEFAULTS,
        init: init,
        loadProducts: loadProducts,
        normalizeProduct: normalizeProduct
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () { init(); });
    } else {
        init();
    }
}(window, document));
