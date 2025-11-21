import React from 'react';
import { Star, Truck, Shield, ExternalLink } from 'lucide-react';

const ResultsDisplay = ({ results }) => {
  const { data } = results;

  if (!data || !data.best_offer) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6 text-center">
        <p className="text-gray-600">Nenhuma oferta encontrada para este produto.</p>
      </div>
    );
  }

  const renderStars = (score) => {
    return (
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= score ? 'text-yellow-400 fill-current' : 'text-gray-300'
            }`}
          />
        ))}
        <span className="ml-1 text-sm text-gray-600">({score.toFixed(1)})</span>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Melhor Oferta */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-6">
        <h2 className="text-xl font-semibold text-green-800 mb-4">
          🏆 Melhor Oferta Encontrada
        </h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {data.product.identified_product.name}
            </h3>
            <div className="space-y-2">
              <div className="flex items-center text-sm text-gray-600">
                <Truck className="h-4 w-4 mr-2" />
                <span>{data.best_offer.delivery_time}</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Shield className="h-4 w-4 mr-2" />
                <span>Confiabilidade: {renderStars(data.best_offer.trust_score)}</span>
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-3xl font-bold text-green-600 mb-2">
              R$ {data.best_offer.total_price.toFixed(2)}
            </div>
            <div className="text-sm text-gray-600 mb-4">
              {data.best_offer.shipping === 0 ? 'Frete Grátis' : `Frete: R$ ${data.best_offer.shipping.toFixed(2)}`}
            </div>
            <a
              href={data.best_offer.link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-md transition duration-200"
            >
              Ver Oferta
              <ExternalLink className="h-4 w-4 ml-2" />
            </a>
          </div>
        </div>
      </div>

      {/* Outras Ofertas */}
      {data.other_offers && data.other_offers.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Outras Ofertas ({data.other_offers.length})
          </h3>
          
          <div className="space-y-4">
            {data.other_offers.map((offer, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                <div className="flex justify-between items-center">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-900">{offer.shop}</span>
                      {renderStars(offer.trust_score)}
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <div>Entrega: {offer.delivery_time}</div>
                      <div>
                        Frete: {offer.shipping === 0 ? 'Grátis' : `R$ ${offer.shipping.toFixed(2)}`}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right ml-4">
                    <div className="text-xl font-bold text-gray-900 mb-1">
                      R$ {offer.total_price.toFixed(2)}
                    </div>
                    <a
                      href={offer.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      Ver Oferta
                      <ExternalLink className="h-3 w-3 ml-1" />
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Conclusão */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-800 mb-2">
          💡 Análise da IA
        </h3>
        <p className="text-blue-700">{data.conclusion}</p>
      </div>
    </div>
  );
};

export default ResultsDisplay;