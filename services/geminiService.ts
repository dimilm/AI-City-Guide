import { GoogleGenAI, Type, Modality } from "@google/genai";
import { TourConfig, Sight, Language, Position } from '../types';
import { LANGUAGE_VOICE_MAP, LANGUAGE_PROMPT_MAP, TRANSPORT_PROMPT_MAP } from '../constants';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  // This is a fallback for development. In the target environment, the key is expected to be present.
  console.warn("API_KEY environment variable not set.");
}
const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const generateTourPlan = async (config: TourConfig): Promise<Sight[]> => {
  const { city, duration, transport } = config;

  const transportString = TRANSPORT_PROMPT_MAP[transport];
  const prompt = `Create a ${duration}-hour tour for the city of ${city} by ${transportString}. 
  Provide a list of sights as a JSON array. Each object must have 'name', 'latitude', and 'longitude' properties. 
  The latitude and longitude must be numbers. Be realistic about the number of sights for the given duration and transport method.`;
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              latitude: { type: Type.NUMBER },
              longitude: { type: Type.NUMBER },
            },
            required: ["name", "latitude", "longitude"],
          },
        },
      },
    });

    const jsonString = response.text.trim();
    const tourPlan = JSON.parse(jsonString) as Sight[];
    if (!Array.isArray(tourPlan) || tourPlan.length === 0) {
      throw new Error("Received an empty or invalid tour plan.");
    }
    return tourPlan;
  } catch (error) {
    console.error("Error generating tour plan:", error);
    throw new Error("Could not generate tour plan from AI. Please try again.");
  }
};

export const findNearbySight = async (position: Position, city: string, visitedSights: string[]): Promise<Sight | null> => {
  const prompt = `You are a location-aware tour guide assistant. Find a single, notable point of interest in ${city} near latitude ${position.latitude} and longitude ${position.longitude}. 
  The user has already visited these places: [${visitedSights.join(', ')}]. Do not suggest any of them. 
  Provide the result as a single JSON object with 'name', 'latitude', and 'longitude' properties. 
  The location should be within a reasonable walking distance (less than 1km). If no new, interesting sight is found nearby, return an empty JSON object.`;

  try {
     const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            latitude: { type: Type.NUMBER },
            longitude: { type: Type.NUMBER },
          },
        },
      },
    });

    const jsonString = response.text.trim();
    if (jsonString === '{}' || !jsonString) {
      return null;
    }
    const sight = JSON.parse(jsonString) as Sight;
    if (sight.name && sight.latitude && sight.longitude) {
      return sight;
    }
    return null;
  } catch (error) {
    console.error("Error finding nearby sight:", error);
    // Return null instead of throwing, so the app can continue gracefully
    return null;
  }
};


export const generateAudioGuide = async (sightName: string, language: Language): Promise<string> => {
  const languagePrompt = LANGUAGE_PROMPT_MAP[language];
  const voiceName = LANGUAGE_VOICE_MAP[language];
  
  const textPrompt = `Act as a tour guide. Create a short, engaging, and informative audio script about "${sightName}". Speak in ${languagePrompt}. The script should be about one minute long.`;
  
  try {
    // 1. Generate the text script
    const textResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: textPrompt,
    });
    const script = textResponse.text;

    if (!script) {
        throw new Error("Failed to generate script for audio guide.");
    }
    
    // 2. Convert text to speech
    const audioResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: script }] }],
        config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: voiceName },
                },
            },
        },
    });

    const base64Audio = audioResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
        throw new Error("Failed to generate audio from script.");
    }
    return base64Audio;
  } catch (error) {
    console.error(`Error generating audio guide for ${sightName}:`, error);
    throw new Error(`Failed to generate audio for ${sightName}.`);
  }
};
