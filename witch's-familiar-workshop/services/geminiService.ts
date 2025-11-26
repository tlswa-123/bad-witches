import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes the uploaded image to determine what animal it should become
 * and generates a magical description.
 */
export const analyzeObjectAndGetSpecies = async (base64Image: string): Promise<{ species: string; description: string }> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image
            }
          },
          {
            text: `Look at this object. 
            1. Identify what real-world object it is.
            2. Creatively reimagine it as a magical "Familiar" animal. (e.g., a stapler might become a metal-jawed beetle, a fluffy towel might become a cloud sheep).
            3. Return JSON with "species" (e.g. "Iron Beetle") and "description" (a visual description of the magical animal suitable for image generation).`
          }
        ]
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            species: { type: Type.STRING },
            description: { type: Type.STRING }
          },
          required: ['species', 'description']
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    return {
      species: result.species || 'Unknown Spirit',
      description: result.description || 'A mysterious shapeless magical entity.'
    };

  } catch (error) {
    console.error("Analysis failed", error);
    // Fallback
    return {
      species: "Shadow Mimic",
      description: "A mysterious magical creature formed from shadows and starlight."
    };
  }
};

/**
 * Generates magical names based on the species.
 */
export const generateMagicalNames = async (species: string): Promise<{ id: string; name: string; meaning: string }[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate 3 fantasy/magical names for a familiar that is a "${species}". 
      Return JSON array. Each item has "name" and "meaning" (short lore).`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              meaning: { type: Type.STRING }
            },
            required: ['name', 'meaning']
          }
        }
      }
    });

    const names = JSON.parse(response.text || '[]');
    return names.map((n: any, i: number) => ({
      id: `name_${Date.now()}_${i}`,
      name: n.name,
      meaning: n.meaning
    }));

  } catch (error) {
    console.error("Name generation failed", error);
    return [
      { id: '1', name: 'Myst', meaning: 'Born of fog' },
      { id: '2', name: 'Lux', meaning: 'Carrier of light' },
      { id: '3', name: 'Umbra', meaning: 'Shadow walker' },
    ];
  }
};

/**
 * Generates the final familiar image.
 */
export const generateFamiliarImage = async (description: string, species: string): Promise<string> => {
  try {
    // Using gemini-2.5-flash-image or upgrade to pro-image if needed for quality
    // The prompt explicitly asks to be 2D illustrated style.
    const prompt = `A high quality, magical 2D illustrated art of a ${species}. ${description}. 
    Soft glowing lighting, fantasy art style, mystical forest background, detailed, vibrant colors.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: prompt }]
      },
      config: {
        // No specific image config needed for basic generation unless aspectRatio is required
      }
    });

    // Extract image
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No image data found in response");

  } catch (error) {
    console.error("Image generation failed", error);
    // Return a placeholder if generation fails
    return `https://picsum.photos/512/512?seed=${encodeURIComponent(species)}`;
  }
};