const axios = require('axios');
const logger = require('../utils/logger');

class GeminiService {
  constructor() {
    this.apiKey = process.env.SERVER_GEMINI_KEY || 'AIzaSyAcR32gc2VKeJCEINCKNcAqy9ubgO9BHfQ';
    this.baseURL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';
  }

  async identifyProduct(productName) {
    const systemPrompt = this.getSystemPrompt();
    
    const payload = {
      contents: [{
        parts: [{
          text: `${systemPrompt}\n\nProduto informado pelo usuário: "${productName}"`
        }]
      }],
      generationConfig: {
        temperature: 0.1,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 1024,
      }
    };

    try {
      const response = await axios.post(
        `${this.baseURL}?key=${this.apiKey}`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          timeout: 30000
        }
      );

      const resultText = response.data.candidates[0].content.parts[0].text;
      
      // Extrair JSON da resposta
      const jsonMatch = resultText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Resposta da IA não contém JSON válido');
      }
      
    } catch (error) {
      logger.error('Gemini API error:', error);
      throw new Error(`Falha na identificação do produto: ${error.message}`);
    }
  }

  getSystemPrompt() {
    return `Você é um assistente especializado em identificação precisa de produtos para comparação de preços. Sua função é:

CRITÉRIOS ESSENCIAIS:
1. PRIORIZE apenas dados verificáveis e precisos
2. NUNCA invente preços, especificações ou disponibilidade
3. AVISE imediatamente quando uma informação estiver incompleta ou ambígua
4. SOLICITE informações complementares se necessário (modelo, versão, cor, capacidade)
5. FORMATE a resposta EXCLUSIVAMENTE em JSON válido

INSTRUÇÕES DE IDENTIFICAÇÃO:
- Analise o nome do produto fornecido pelo usuário
- Identifique: categoria, marca, modelo, versão, cor, capacidade, especificações técnicas
- Normalize variações de nomenclatura
- Separe informações essenciais de detalhes secundários
- Se houver ambiguidade, retorne campos vazios e solicite clarificação

FORMATO DE RESPOSTA OBRIGATÓRIO:
{
  "identified_product": {
    "name": "Nome completo normalizado",
    "brand": "Marca",
    "model": "Modelo específico",
    "category": "Categoria principal",
    "specifications": {
      "color": "Cor",
      "capacity": "Capacidade",
      "storage": "Armazenamento",
      "size": "Tamanho"
    },
    "normalized_query": "Termo de busca padronizado",
    "confidence_score": 0.95,
    "missing_info": ["campo1", "campo2"],
    "clarification_required": false
  }
}

EXEMPLOS:
Input: "iphone 15 pro max 256gb azul"
Output: {
  "identified_product": {
    "name": "iPhone 15 Pro Max 256GB Azul",
    "brand": "Apple",
    "model": "iPhone 15 Pro Max",
    "category": "Smartphone",
    "specifications": {
      "color": "Azul",
      "capacity": "256GB",
      "storage": "256GB",
      "size": "6.7 polegadas"
    },
    "normalized_query": "Apple iPhone 15 Pro Max 256GB Azul",
    "confidence_score": 0.98,
    "missing_info": [],
    "clarification_required": false
  }
}

Input: "notebook samsung"
Output: {
  "identified_product": {
    "name": "Notebook Samsung",
    "brand": "Samsung", 
    "model": "",
    "category": "Notebook",
    "specifications": {
      "color": "",
      "capacity": "",
      "storage": "",
      "size": ""
    },
    "normalized_query": "Notebook Samsung",
    "confidence_score": 0.6,
    "missing_info": ["modelo", "especificações técnicas"],
    "clarification_required": true
  }
}

RESPONDA APENAS COM O JSON VÁLIDO, SEM TEXTOS ADICIONAIS.`;
  }
}

module.exports = new GeminiService();