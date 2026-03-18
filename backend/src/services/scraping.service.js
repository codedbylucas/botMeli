const axios = require('axios');
const cheerio = require('cheerio');

class ScrapingService {
    static async fetchMetadata(url) {
        try {
            const { data } = await axios.get(url, {
                headers: {
                    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
                },
                timeout: 5000
            });

            const $ = cheerio.load(data);

            const title = $('meta[property="og:title"]').attr('content') || $('title').text() || '';
            const image = $('meta[property="og:image"]').attr('content') || '';
            const description = $('meta[property="og:description"]').attr('content') || '';

            let priceCurrent = '';
            let priceOld = '';
            let discount = '';

            // Mercado Livre Specific Scraping
            if (url.includes('mercadolivre.com') || url.includes('meli.la')) {
                // 1. Discount
                const discText = $('.andes-money-amount__discount, .ui-pdp-price__discount').first().text();
                if (discText) {
                    discount = discText.replace('OFF', '').trim();
                }

                // 2. Old Price (Previous)
                const oldPriceContainer = $('.andes-money-amount--previous, .ui-pdp-price__original-value').first();
                if (oldPriceContainer.length > 0) {
                    const oldFraction = oldPriceContainer.find('.andes-money-amount__fraction').text();
                    const oldCents = oldPriceContainer.find('.andes-money-amount__cents').text();
                    if (oldFraction) {
                        priceOld = `R$ ${oldFraction}${oldCents ? ',' + oldCents : ''}`;
                    }
                }

                // 3. Current Price
                // Look for the price that is NOT the previous one
                const mainPriceContainer = $('.ui-pdp-price__second-line, .ui-pdp-price--new, .ui-pdp-price').first();
                const currentPriceElem = mainPriceContainer.find('.andes-money-amount').not('.andes-money-amount--previous').first();

                if (currentPriceElem.length > 0) {
                    const currFraction = currentPriceElem.find('.andes-money-amount__fraction').text();
                    const currCents = currentPriceElem.find('.andes-money-amount__cents').text();
                    if (currFraction) {
                        priceCurrent = `R$ ${currFraction}${currCents ? ',' + currCents : ''}`;
                    }
                } else {
                    // Final fallback
                    const simpleFraction = $('.andes-money-amount:not(.andes-money-amount--previous) .andes-money-amount__fraction').first().text();
                    const simpleCents = $('.andes-money-amount:not(.andes-money-amount--previous) .andes-money-amount__cents').first().text();
                    if (simpleFraction) {
                        priceCurrent = `R$ ${simpleFraction}${simpleCents ? ',' + simpleCents : ''}`;
                    }
                }
            }

            return {
                title: title.trim(),
                image,
                description: description.trim(),
                priceCurrent,
                priceOld,
                discount
            };
        } catch (err) {
            console.error(`Error scraping ${url}`, err.message);
            return {
                title: '',
                image: '',
                description: '',
                priceCurrent: '',
                priceOld: '',
                discount: ''
            };
        }
    }
}

module.exports = { ScrapingService };
