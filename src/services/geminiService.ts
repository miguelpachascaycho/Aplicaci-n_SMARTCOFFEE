import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

export interface CoffeeAnalysisResult {
  maturityLevel: string;
  confidence: number;
  description: string;
  recommendation: string;
  beanCount: number;
  matureCount: number;
  greenCount: number;
  semiMatureCount: number;
  pestDetected: boolean;
  pestType?: string;
  phenotypicTraits: {
    sizeUniformity: string;
    colorIntensity: string;
    texture: string;
    averageSizeEstimate: string;
  };
}

export async function analyzeCoffeeMaturity(base64Image: string): Promise<CoffeeAnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    console.error("GEMINI_API_KEY is not defined in the environment.");
    throw new Error("Configuración de IA incompleta. Por favor, contacte al soporte.");
  }

  const ai = new GoogleGenAI({ apiKey });
  
  try {
    console.log("Starting coffee maturity analysis with Gemini...");
    
    // Extract MIME type and data from base64 string
    const mimeMatch = base64Image.match(/data:([^;]+);/);
    const mimeType = mimeMatch ? mimeMatch[1] : "image/jpeg";
    const base64Data = base64Image.split(',')[1] || base64Image;

    console.log(`Image analysis: MIME type detected: ${mimeType}, Data length: ${base64Data.length}`);

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data,
            },
          },
          {
            text: "Analiza esta imagen de granos de café y la planta. Responde ÚNICAMENTE en formato JSON con los siguientes campos: maturityLevel (Inmaduro, Pintón, Maduro, Sobre-maduro), confidence (0-1), description (breve descripción visual), recommendation (qué acción tomar), beanCount (número), matureCount (número), greenCount (número), semiMatureCount (número), pestDetected (boolean), pestType (string o null), phenotypicTraits (objeto con: sizeUniformity, colorIntensity, texture, averageSizeEstimate). Sé conciso en las descripciones.",
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    // Clean potential markdown formatting if model didn't follow responseMimeType perfectly
    const cleanJson = text.replace(/```json\n?|\n?```/g, '').trim();
    
    const result = JSON.parse(cleanJson) as CoffeeAnalysisResult;
    
    // Ensure all required properties exist to prevent undefined errors
    result.maturityLevel = result.maturityLevel || "Desconocido";
    result.confidence = result.confidence || 0;
    result.description = result.description || "Sin descripción";
    result.recommendation = result.recommendation || "Sin recomendación";
    result.beanCount = result.beanCount || 0;
    result.matureCount = result.matureCount || 0;
    result.greenCount = result.greenCount || 0;
    result.semiMatureCount = result.semiMatureCount || 0;
    result.pestDetected = result.pestDetected || false;
    
    // Ensure phenotypicTraits exists to prevent "Cannot read properties of undefined" errors
    if (!result.phenotypicTraits) {
      result.phenotypicTraits = {
        sizeUniformity: "No evaluado",
        colorIntensity: "No evaluado",
        texture: "No evaluado",
        averageSizeEstimate: "No evaluado"
      };
    } else {
      result.phenotypicTraits.sizeUniformity = result.phenotypicTraits.sizeUniformity || "No evaluado";
      result.phenotypicTraits.colorIntensity = result.phenotypicTraits.colorIntensity || "No evaluado";
      result.phenotypicTraits.texture = result.phenotypicTraits.texture || "No evaluado";
      result.phenotypicTraits.averageSizeEstimate = result.phenotypicTraits.averageSizeEstimate || "No evaluado";
    }
    
    return result;
  } catch (error) {
    console.error("Error analyzing coffee maturity:", error);
    throw error;
  }
}
