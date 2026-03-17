import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_KEY!);

export async function extractMenuFromImage(base64Image: string) {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  
  const prompt = "Extract dish names, prices, and allergens (milk, gluten, nuts) from this menu photo. Return as JSON.";

  const result = await model.generateContent([
    prompt,
    { inlineData: { data: base64Image, mimeType: "image/jpeg" } },
  ]);

  return JSON.parse(result.response.text());
}