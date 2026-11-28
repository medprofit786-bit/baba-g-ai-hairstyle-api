
import type { Env } from "./types";
import { FACE_ANALYSIS_PROMPT } from "./prompts/face-analysis";

const MODEL = "@cf/moondream/moondream3.1-9B-A2B";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders,
    },
  });
}

function parseAIAnswer(answer: string): unknown | null {
  try {
    return JSON.parse(answer);
  } catch {
    const cleaned = answer
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");

    if (start === -1 || end === -1) return null;

    try {
      return JSON.parse(cleaned.slice(start, end + 1));
    } catch {
      return null;
    }
  }
}

export default {
  async fetch(
    request: Request,
    env: Env
  ): Promise<Response> {

    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    if (path === "/" && request.method === "GET") {
      return json({
        success: true,
        name: "BABA G SALON AI API",
        version: "1.0.0",
        message: "AI Hairstyle Generation API is running.",
        endpoints: [
          "/health",
          "/api/v1/analyze",
          "/api/v1/generate"
        ]
      });
    }

    if (path === "/health" && request.method === "GET") {
      return json({
        success: true,
        status: "online",
        application: "BABA G SALON AI",
        ai_binding: Boolean(env.AI),
        timestamp: new Date().toISOString()
      });
    }

    // Actual AI face and hairstyle analysis
    if (
      path === "/api/v1/analyze" &&
      request.method === "POST"
    ) {
      try {
        const body = await request.json() as {
          image?: unknown;
        };

        if (
          typeof body.image !== "string" ||
          !body.image.startsWith("data:image/")
        ) {
          return json({
            success: false,
            error: "Please provide an image as a Base64 data URI."
          }, 400);
        }

        const image = body.image;

        const validImage = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i;

        if (!validImage.test(image)) {
          return json({
            success: false,
            error: "Only JPEG, PNG and WEBP images are supported."
          }, 400);
        }

        // Approximate 8 MB upload limit
        if (image.length > 11_200_000) {
          return json({
            success: false,
            error: "Image is too large. Maximum size is 8 MB."
          }, 413);
        }

        const aiResponse = await env.AI.run(MODEL, {
          task: "query",
          image,
          question: FACE_ANALYSIS_PROMPT,
          reasoning: true,
          max_tokens: 4096,
          temperature: 0.2
        });

        const result = aiResponse as {
          answer?: string;
        };

        if (
          typeof result.answer !== "string" ||
          !result.answer.trim()
        ) {
          return json({
            success: false,
            error: "AI returned an empty analysis."
          }, 502);
        }

        const analysis = parseAIAnswer(result.answer);

        if (!analysis) {
          return json({
            success: false,
            error: "AI response could not be parsed as JSON.",
            raw_answer: result.answer
          }, 502);
        }

        return json({
          success: true,
          model: MODEL,
          analysis
        });

      } catch (error) {
        console.error("Face analysis error:", error);

        return json({
          success: false,
          error: "Face analysis failed.",
          details: error instanceof Error
            ? error.message
            : "Unknown AI error."
        }, 500);
      }
    }

    // Image generation will be implemented separately
    if (
      path === "/api/v1/generate" &&
      request.method === "POST"
    ) {
      return json({
        success: false,
        message: "Image generation engine is not configured yet."
      }, 501);
    }

    return json({
      success: false,
      error: "Endpoint not found."
    }, 404);
  }
};
