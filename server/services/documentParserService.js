import fs from 'fs';
import path from 'path';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';

/**
 * Extracts plain text from an uploaded file (PDF, DOCX, TXT)
 */
export const extractTextFromFile = async (filePath, originalName) => {
  const ext = path.extname(originalName).toLowerCase();

  try {
    if (!fs.existsSync(filePath)) {
      throw new Error(`Uploaded file not found at path: ${filePath}`);
    }

    if (ext === '.pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const pdfData = await pdfParse(dataBuffer);
      return cleanExtractedText(pdfData.text);
    }

    if (ext === '.docx' || ext === '.doc') {
      const result = await mammoth.extractRawText({ path: filePath });
      return cleanExtractedText(result.value);
    }

    if (ext === '.txt') {
      const text = fs.readFileSync(filePath, 'utf-8');
      return cleanExtractedText(text);
    }

    throw new Error(`Unsupported file extension: ${ext}`);
  } catch (error) {
    console.error(`[Document Parse Error] ${originalName}:`, error.message);
    throw new Error(`Failed to extract text from document: ${error.message}`);
  }
};

/**
 * Removes excessive whitespace, null bytes, and normalizes line breaks
 */
export const cleanExtractedText = (text) => {
  if (!text) return '';
  return text
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/\t/g, ' ')
    .replace(/[ \u00A0]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
};

/**
 * Safely removes temporary file after processing
 */
export const removeTempFile = (filePath) => {
  try {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  } catch (err) {
    console.warn(`[Temp File Clean Warning]: Could not delete ${filePath}`, err.message);
  }
};
