import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const getApiKey = () => process.env.GEMINI_API_KEY || '';
const getModelName = () => process.env.GEMINI_MODEL || 'gemini-3.6-flash';

let genAIInstance = null;

export const getGeminiClient = () => {
  const apiKey = getApiKey();
  if (!apiKey) {
    return null;
  }
  if (!genAIInstance) {
    genAIInstance = new GoogleGenerativeAI(apiKey);
  }
  return genAIInstance;
};

/**
 * Executes a prompt against Gemini with optional JSON structure enforcement
 * and fallback parsing.
 */
export const callGemini = async (prompt, options = {}) => {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set in environment variables. Please configure GEMINI_API_KEY in server/.env');
  }

  const client = getGeminiClient();
  const modelName = options.model || getModelName();

  const generationConfig = {
    temperature: options.temperature ?? 0.7,
    maxOutputTokens: options.maxOutputTokens ?? 4096,
  };

  if (options.json) {
    generationConfig.responseMimeType = 'application/json';
  }

  const modelParams = {
    model: modelName,
    generationConfig,
  };

  if (options.systemInstruction) {
    modelParams.systemInstruction = options.systemInstruction;
  }

  const maxRetries = options.retries ?? 3;
  let lastError = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const model = client.getGenerativeModel(modelParams);
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      if (options.json) {
        // Clean possible markdown code fences if returned despite responseMimeType
        const cleaned = text
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/```\s*$/i, '')
          .trim();

        try {
          return JSON.parse(cleaned);
        } catch (parseErr) {
          // Fallback: extract the first JSON object or array using regex
          const jsonMatch = cleaned.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
          if (jsonMatch) {
            return JSON.parse(jsonMatch[0]);
          }
          console.error('[Gemini JSON Parse Error] Raw text:', text);
          throw new Error(`Failed to parse AI response as JSON: ${parseErr.message}`);
        }
      }

      return text;
    } catch (error) {
      lastError = error;
      const isTransient = error.message?.includes('503') ||
                          error.message?.includes('429') ||
                          error.message?.includes('high demand') ||
                          error.message?.includes('temporarily unavailable') ||
                          error.message?.includes('Quota exceeded');

      if (isTransient && attempt < maxRetries) {
        let delayMs = attempt * 2000;
        const retryMatch = error.message?.match(/retry in ([\d\.]+)s/i) || error.message?.match(/retryDelay":"(\d+)s"/);
        if (retryMatch) {
          const suggestedSecs = Math.ceil(parseFloat(retryMatch[1]));
          if (suggestedSecs > 0 && suggestedSecs <= 45) {
            delayMs = (suggestedSecs + 2) * 1000;
          }
        }
        console.warn(`[Gemini API Warning] Attempt ${attempt} hit rate-limit or high-load. Pausing ${Math.round(delayMs / 1000)}s before retry...`);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      } else {
        break;
      }
    }
  }

  console.error(`[Gemini API Error] (${modelName}):`, lastError.message);
  throw lastError;
};
