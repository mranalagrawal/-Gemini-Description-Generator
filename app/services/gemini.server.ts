import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

export async function generateDescription(product: any, options: any) {
  const metafieldText =
    product.metafields
      ?.map((m: any) => `${m.namespace}.${m.key}: ${m.value}`)
      .join("\n") || "None";

  const prompt = `
You are an expert Shopify copywriter.

Generate a compelling product description using the information below.

PRODUCT DATA:
Title: ${product.title}
Vendor: ${product.vendor || "N/A"}
Product Type: ${product.productType || "N/A"}
Tags: ${product.tags?.join(", ") || "None"}

Metafields:
${metafieldText}


if user has provided the character limit, ensure the description does not exceed  characters (excluding HTML tags) and you must adhere to user requirements.
USER REQUIREMENTS:: ${options.content || "Professional"}




OUTPUT RULES:
- Return ONLY valid HTML.
- No explanation.
- No markdown.
- No extra commentary.
- Keep it concise and persuasive.
`;

  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL!,
    contents: prompt,
  });

  let text = response.text || "";

  // 🔥 HARD SAFETY CHECK (recommended)
 

  return text;
}
