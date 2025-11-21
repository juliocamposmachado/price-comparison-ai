const redis = require('../config/redis');
const geminiService = require('./GeminiService');
const storeScrapers = require('../utils/storeScrapers');
const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');

class ProductService {
  constructor() {
    this.searches = new Map();
  }

  async searchAndComparePrices(productName, filters = {}) {
    const searchId = uuidv4();
    
    // Inicia busca assíncrona
    this.performSearch(searchId, productName, filters);
    
    return {
      searchId,
      status: 'processing',
      message: 'Busca em andamento'
    };
  }

  async performSearch(searchId, productName, filters) {
    try {
      this.searches.set(searchId, { status: 'processing', data: null });
      
      // 1. Identificação do produto com Gemini AI
      const productInfo = await geminiService.identifyProduct(productName);
      
      // 2. Busca em múltiplas lojas
      const storeResults = await this.searchAllStores(productInfo, filters);
      
      // 3. Processamento e agregação
      const aggregatedResults = await this.aggregateResults(storeResults, productInfo);
      
      // 4. Cache dos resultados
      await redis.setex(`search:${searchId}`, 3600, JSON.stringify(aggregatedResults));
      
      this.searches.set(searchId, { 
        status: 'completed', 
        data: aggregatedResults 
      });
      
    } catch (error) {
      logger.error('Search error:', error);
      this.searches.set(searchId, { 
        status: 'error', 
        error: error.message 
      });
    }
  }

  async searchAllStores(productInfo, filters) {
    const stores = [
      'amazon',
      'mercadolivre', 
      'magalu',
      'americanas',
      'casasbahia',
      'submarino',
      'shopee'
    ];

    const promises = stores.map(store => 
      storeScrapers[store].search(productInfo, filters)
        .catch(error => {
          logger.warn(`Store ${store} search failed:`, error.message);
          return { store, products: [], error: error.message };
        })
    );

    return Promise.all(promises);
  }

  async aggregateResults(storeResults, productInfo) {
    const allOffers = [];
    
    storeResults.forEach(storeResult => {
      if (storeResult.products && storeResult.products.length > 0) {
        storeResult.products.forEach(product => {
          allOffers.push({
            ...product,
            store: storeResult.store
          });
        });
      }
    });

    // Ordenar por preço total
    allOffers.sort((a, b) => a.totalPrice - b.totalPrice);

    const bestOffer = allOffers[0] || null;
    
    return {
      product: productInfo,
      best_offer: bestOffer ? this.formatBestOffer(bestOffer) : null,
      other_offers: allOffers.slice(1).map(offer => this.formatOffer(offer)),
      conclusion: this.generateConclusion(allOffers, productInfo),
      summary: {
        total_offers: allOffers.length,
        price_range: allOffers.length > 0 ? {
          min: allOffers[0].totalPrice,
          max: allOffers[allOffers.length - 1].totalPrice
        } : null
      }
    };
  }

  formatBestOffer(offer) {
    return {
      shop: offer.store,
      price: offer.price,
      shipping: offer.shipping,
      delivery_time: offer.deliveryTime,
      payment: offer.paymentMethods,
      link: offer.url,
      trust_score: offer.trustScore,
      total_price: offer.totalPrice
    };
  }

  formatOffer(offer) {
    return {
      shop: offer.store,
      price: offer.price,
      shipping: offer.shipping,
      delivery_time: offer.deliveryTime,
      payment: offer.paymentMethods,
      link: offer.url,
      trust_score: offer.trustScore,
      total_price: offer.totalPrice
    };
  }

  generateConclusion(offers, productInfo) {
    if (offers.length === 0) {
      return "Nenhuma oferta encontrada para o produto especificado.";
    }

    const bestOffer = offers[0];
    const avgPrice = offers.reduce((sum, offer) => sum + offer.totalPrice, 0) / offers.length;
    
    let conclusion = `Melhor oferta encontrada em ${bestOffer.store} por R$ ${bestOffer.totalPrice.toFixed(2)}. `;
    
    if (bestOffer.totalPrice < avgPrice * 0.9) {
      conclusion += "Esta oferta está significativamente abaixo da média do mercado.";
    } else if (bestOffer.totalPrice > avgPrice * 1.1) {
      conclusion += "Recomendamos comparar com outras opções, pois existem ofertas mais econômicas.";
    } else {
      conclusion += "Preço dentro da média de mercado. Boa opção de compra.";
    }

    return conclusion;
  }

  async getSearchStatus(searchId) {
    const cached = await redis.get(`search:${searchId}`);
    if (cached) {
      return { status: 'completed', data: JSON.parse(cached) };
    }
    
    const search = this.searches.get(searchId);
    if (!search) {
      return { status: 'not_found' };
    }
    
    return search;
  }
}

module.exports = new ProductService();