import { GoogleGenAI, Type } from "@google/genai";
import { TransformationResult } from '../types';

let genAI: GoogleGenAI | null = null;

export const initializeGemini = (apiKey: string) => {
  genAI = new GoogleGenAI({ apiKey });
};

// Helper to convert File to Base64
export const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url prefix (e.g. "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const analyzeObjectAndSuggestNames = async (base64Image: string): Promise<TransformationResult> => {
  if (!genAI) throw new Error("API Key not initialized");

  const model = "gemini-2.5-flash"; // Efficient for analysis
  
  const prompt = `
    You are a mystical witch in a fantasy world. 
    Analyze this image of a real-world object. 
    1. Identify the object.
    2. Determine what kind of magical animal familiar this object should transform into based on its shape, color, or vibe.
    3. Generate 3 mystical, whimsical names for this familiar.
    4. Provide a short, magical description of the familiar.
    
    Return JSON.
  `;

  try {
    const response = await genAI.models.generateContent({
      model: model,
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: base64Image } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            originalItem: { type: Type.STRING },
            species: { type: Type.STRING },
            suggestedNames: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            description: { type: Type.STRING }
          },
          required: ["originalItem", "species", "suggestedNames", "description"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Oracle");
    return JSON.parse(text) as TransformationResult;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    // Fallback for demo if API fails
    return {
      originalItem: "Mystery Object",
      species: "Shadow Creature",
      suggestedNames: ["Umbra", "Shade", "Echo"],
      description: "A mysterious creature formed from the void."
    };
  }
};

export const generateFamiliarImage = async (species: string, description: string): Promise<string> => {
  if (!genAI) throw new Error("API Key not initialized");

  const model = "gemini-2.5-flash-image"; 
  const prompt = `
    A high quality, magical 2D game asset art of a ${species}. 
    Description: ${description}. 
    Style: Cute, mystical, vibrant colors, fantasy art style, stickers, no background or white background.
    The creature should look like a familiar companion.
  `;

  try {
    // Generate the image
    const response = await genAI.models.generateContent({
      model: model,
      contents: { parts: [{ text: prompt }] },
      config: {
        // Nano Banana models don't support responseMimeType/Schema
      }
    });

    // Extract image
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    throw new Error("No image generated");

  } catch (error) {
    console.error("Image Gen Error:", error);
    // Fallback image
    return `https://picsum.photos/seed/${species}/512/512`;
  }
};