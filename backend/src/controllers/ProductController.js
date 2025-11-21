const productService = require('../services/ProductService');
const { validateProductQuery } = require('../utils/validators');

class ProductController {
  async searchProducts(req, res, next) {
    try {
      const { productName, filters = {} } = req.body;
      
      // Validação
      const { error } = validateProductQuery({ productName, filters });
      if (error) {
        return res.status(400).json({
          error: 'Dados de entrada inválidos',
          details: error.details
        });
      }

      const result = await productService.searchAndComparePrices(productName, filters);
      
      res.json({
        success: true,
        data: result,
        metadata: {
          query: productName,
          timestamp: new Date().toISOString(),
          source: 'AI-Powered Price Comparison'
        }
      });
    } catch (error) {
      next(error);
    }
  }

  async getSearchStatus(req, res, next) {
    try {
      const { searchId } = req.params;
      const status = await productService.getSearchStatus(searchId);
      res.json(status);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ProductController();