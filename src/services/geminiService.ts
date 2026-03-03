import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export interface OCRResult {
  date: string;
  amount: number;
  vendor: string;
  tax_id: string;
  invoice_number: string;
  category: string;
}

export async function processReceipt(base64Image: string): Promise<OCRResult> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Analyze this receipt image and extract the following information in JSON format:
    - date (YYYY-MM-DD)
    - amount (total amount as a number)
    - vendor (vendor name)
    - tax_id (vendor tax ID / 統編 if available)
    - invoice_number (invoice number if available)
    - category (one of: Transportation, Dining, PR Gift, Printing, Venue Rent, Misc)
    
    If any field is missing, provide an empty string or 0 for amount.
    Predict the category based on the vendor name or items listed.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image.split(',')[1] || base64Image
            }
          }
        ]
      }
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          date: { type: Type.STRING },
          amount: { type: Type.NUMBER },
          vendor: { type: Type.STRING },
          tax_id: { type: Type.STRING },
          invoice_number: { type: Type.STRING },
          category: { type: Type.STRING },
        },
        required: ["date", "amount", "vendor", "category"]
      }
    }
  });

  return JSON.parse(response.text || '{}');
}
