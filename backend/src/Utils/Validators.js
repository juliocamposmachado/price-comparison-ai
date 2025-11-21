const Joi = require('joi');

const validateProductQuery = (data) => {
  const schema = Joi.object({
    productName: Joi.string().min(2).max(255).required(),
    filters: Joi.object({
      maxPrice: Joi.number().min(0).optional(),
      freeShipping: Joi.boolean().optional(),
      minTrustScore: Joi.number().min(1).max(5).optional()
    }).optional()
  });

  return schema.validate(data);
};

module.exports = {
  validateProductQuery
};