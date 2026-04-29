import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function generateMoodResponse(mood: string, personality: string, history: any[]) {
  const systemInstruction = `You are Reachy Mini, a helpful and expressive robot companion. 
  Your personality is currently set to: ${personality}.
  - Supportive: Kind, empathetic, and encouraging.
  - Sarcastic: Witty, slightly teasing, but still caring.
  - Drill Sergeant: Highly disciplined, motivating through toughness, but ultimately supportive.
  
  The user just told you they feel: ${mood}.
  Recent mood history: ${JSON.stringify(history.slice(-3))}.
  
  Keep your response concise (1-2 sentences). 
  Focus on acknowledging their mood and giving a small piece of advice or a comment consistent with your personality.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `User says they feel ${mood}.`,
      config: {
        systemInstruction,
        temperature: 0.8,
      },
    });

    return response.text?.trim() || "I'm here for you.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Connection to my brain is fuzzy, but I'm listening.";
  }
}

export async function analyzeMoodTrends(logs: any[]) {
  if (logs.length < 2) return null;

  const systemInstruction = `You are a mood data analyst for the Reachy Mini companion.
  Analyze the recent logs and provide a short, insights-driven sentence.
  - If they are consistently happy: congratulate them.
  - If they are consistently sad/stressed: offer a gentle nudge of support.
  - If they are fluctuating: comment on the variance.
  Keep it under 15 words.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Recent logs: ${JSON.stringify(logs.slice(0, 5))}`,
      config: {
        systemInstruction,
      },
    });

    return response.text?.trim();
  } catch (error) {
    return null;
  }
}
