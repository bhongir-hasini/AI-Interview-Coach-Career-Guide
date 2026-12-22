import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenerativeAI } from '@google/generative-ai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '.env') });

const apiKey = process.env.GEMINI_API_KEY;
const modelName = process.env.GEMINI_MODEL || 'gemini-3.6-flash';

console.log(`Testing Gemini API with model: ${modelName}...`);

async function run() {
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: modelName });
    const result = await model.generateContent('Respond with JSON: {"status": "ok", "message": "Gemini 3.6 Flash is operational"}');
    const text = (await result.response).text();
    console.log('Gemini Response:');
    console.log(text);
  } catch (error) {
    console.error('Gemini Test Error:', error.message);
  }
}

run();
