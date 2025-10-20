import { GoogleGenAI, Type } from "@google/genai";
import { EXPENSE_CATEGORIES } from '../constants';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const categorizationSchema = {
  type: Type.OBJECT,
  properties: {
    category: {
      type: Type.STRING,
      description: 'The most suitable category for the expense.',
      enum: EXPENSE_CATEGORIES.map(c => c.value),
    },
  },
  required: ['category'],
};

const billAnalysisSchema = {
    type: Type.OBJECT,
    properties: {
        description: {
            type: Type.STRING,
            description: 'A brief description of the expense from the bill/receipt (e.g., store name, service).',
        },
        amount: {
            type: Type.NUMBER,
            description: 'The total amount of the bill/receipt.',
        },
        category: {
            type: Type.STRING,
            description: 'The most suitable expense category for this bill.',
            enum: EXPENSE_CATEGORIES.map(c => c.value),
        },
    },
    required: ['description', 'amount', 'category'],
};

export interface BillAnalysisResult {
    description: string;
    amount: number;
    category: string;
}

export const analyzeBill = async (imageBase64: string, mimeType: string): Promise<BillAnalysisResult | null> => {
    try {
        const imagePart = {
            inlineData: {
                data: imageBase64,
                mimeType,
            },
        };

        const textPart = {
            text: `Analyze the attached receipt image. Extract the following information:
- A short, concise description of the expense (e.g., store name).
- The final total amount.
- The most appropriate expense category from the provided list.
Return the result in JSON format.`,
        };

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: { parts: [textPart, imagePart] },
            config: {
                responseMimeType: "application/json",
                responseSchema: billAnalysisSchema,
                temperature: 0,
            },
        });

        const jsonString = response.text.trim();
        const result = JSON.parse(jsonString);

        if (result && result.description && typeof result.amount === 'number' && result.category) {
            return result as BillAnalysisResult;
        }
        console.warn("Parsed bill data is incomplete:", result);
        return null;
    } catch (error) {
        console.error("Error analyzing bill:", error);
        return null;
    }
};

export const suggestCategory = async (description: string): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analyze the following expense description and suggest the best category for it: "${description}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: categorizationSchema,
        temperature: 0,
      },
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);
    
    if (result && result.category) {
      return result.category;
    }
    return null;
  } catch (error) {
    console.error("Error suggesting category:", error);
    return null;
  }
};