import React, { useState } from 'react';
import { Search } from 'lucide-react';

const SearchForm = ({ onSearch }) => {
  const [productName, setProductName] = useState('');
  const [filters, setFilters] = useState({
    maxPrice: '',
    freeShipping: false,
    minTrustScore: 4
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (productName.trim()) {
      onSearch(productName.trim(), filters);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 mb-8">
      <form onSubmit={handleSubmit}>
        <div className="flex gap-4 mb-4">
          <div className="flex-1">
            <label htmlFor="productName" className="block text-sm font-medium text-gray-700 mb-2">
              Nome do Produto
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                id="productName"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Ex: iPhone 15 Pro Max 256GB Azul"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div>
            <label htmlFor="maxPrice" className="block text-sm font-medium text-gray-700 mb-2">
              Preço Máximo (R$)
            </label>
            <input
              type="number"
              id="maxPrice"
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Opcional"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="freeShipping"
              checked={filters.freeShipping}
              onChange={(e) => setFilters({ ...filters, freeShipping: e.target.checked })}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label htmlFor="freeShipping" className="ml-2 block text-sm text-gray-900">
              Frete Grátis
            </label>
          </div>

          <div>
            <label htmlFor="minTrustScore" className="block text-sm font-medium text-gray-700 mb-2">
              Confiabilidade Mínima
            </label>
            <select
              id="minTrustScore"
              value={filters.minTrustScore}
              onChange={(e) => setFilters({ ...filters, minTrustScore: parseInt(e.target.value) })}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md leading-5 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value={3}>⭐ 3+ Estrelas</option>
              <option value={4}>⭐⭐ 4+ Estrelas</option>
              <option value={5}>⭐⭐⭐ 5 Estrelas</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={!productName.trim()}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-md transition duration-200"
        >
          Comparar Preços com IA
        </button>
      </form>
    </div>
  );
};

export default SearchForm;