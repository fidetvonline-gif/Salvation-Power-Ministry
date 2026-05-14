import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const geminiService = {
  async generateDailyDevotional(theme: string = "Faith and Perseverance") {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        config: {
            systemInstruction: "You are a Pentecostal Pastor writing a short, powerful daily devotional for church members. Use an encouraging, spiritual tone. The response must be a JSON object with title, bibleVerse, and body fields.",
            responseMimeType: "application/json"
        },
        contents: `Generate a daily devotional about ${theme}. Include a relevant Bible verse (KJV or NIV).`
      });

      return JSON.parse(response.text);
    } catch (error) {
      console.error("Gemini Error:", error);
      return {
        title: "Walking by Faith",
        bibleVerse: "Hebrews 11:1 - Now faith is the substance of things hoped for, the evidence of things not seen.",
        body: "Today, remember that God's power is made perfect in your weakness. Whatever you are facing in Ukana Onuk or wherever you are, trust that the Almighty is with you. Stand firm in your faith and watch Him move on your behalf."
      };
    }
  }
};
