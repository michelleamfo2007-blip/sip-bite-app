import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const root = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(root, "..", ".env.local") });

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error("Missing GEMINI_API_KEY in .env.local");
  process.exit(1);
}

const outPath = path.join(root, "..", "images", "menu", "sobolo.jpg");

const prompt = `Photorealistic product photo. ONE single 350ml clear square plastic bottle with rounded corners, black ribbed screw cap, filled with deep burgundy red sobolo hibiscus drink, cold condensation droplets. Bottle centered, fully in frame from cap to base with white margin. Warm soft daylight on a light counter, shallow depth of field, hint of dried hibiscus petals blurred in background. On the front face, one circular orange Sip and Bite logo sticker with red cursive script reading Sip and Bite — match a small restaurant juice sticker style. No second bottle, no extra words, no watermark.`;

const ai = new GoogleGenAI({ apiKey });

const response = await ai.models.generateImages({
  model: "imagen-4.0-generate-001",
  prompt,
  config: {
    numberOfImages: 1,
    aspectRatio: "3:4",
    outputMimeType: "image/jpeg",
    outputCompressionQuality: 92,
  },
});

const img = response?.generatedImages?.[0]?.image?.imageBytes;
if (!img) {
  console.error("No image returned", JSON.stringify(response, null, 2)?.slice(0, 800));
  process.exit(1);
}

fs.writeFileSync(outPath, Buffer.from(img, "base64"));
console.log("Wrote", outPath);