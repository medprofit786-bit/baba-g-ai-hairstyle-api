
interface Env {
  AI: unknown;
}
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

export default {
  async fetch(
    request: Request,
    env: Env
  ): Promise<Response> {

    const url = new URL(request.url);
    const path = url.pathname;

    // CORS preflight
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders,
      });
    }

    // Home / API information
    if (path === "/" && request.method === "GET") {
      return json({
        success: true,
        name: "BABA G SALON AI API",
        message: "AI Hairstyle Generation API is running.",
        version: "1.0.0",
        endpoints: [
          "/health",
          "/api/v1/analyze",
          "/api/v1/generate"
        ]
      });
    }

    // Health check
    if (path === "/health" && request.method === "GET") {
      return json({
        success: true,
        status: "online",
        application: "BABA G SALON AI",
        ai_binding: Boolean(env.AI),
        timestamp: new Date().toISOString()
      });
    }

    // Analysis endpoint - AI integration comes next
    if (
      path === "/api/v1/analyze" &&
      request.method === "POST"
    ) {
      return json({
        success: false,
        message: "Analysis engine is not configured yet."
      }, 501);
    }

    // Image generation endpoint - AI integration comes next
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
