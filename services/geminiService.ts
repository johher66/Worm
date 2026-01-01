
import { GoogleGenAI, Type } from "@google/genai";
import { ColorTheme } from "../types";

export const generateTheme = async (prompt: string): Promise<ColorTheme> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a color palette for a "worm" animation based on this theme: ${prompt}. Return a JSON object with a name and an array of exactly 5 hex color codes.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            colors: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["name", "colors"]
        }
      }
    });

    const data = JSON.parse(response.text);
    return {
      name: data.name || "Custom Theme",
      colors: Array.isArray(data.colors) ? data.colors : ["#ffffff"]
    };
  } catch (error) {
    console.error("Error generating theme:", error);
    return {
      name: "Default Neon",
      colors: ["#ff00ff", "#00ffff", "#ffff00", "#ff0000", "#00ff00"]
    };
  }
};
