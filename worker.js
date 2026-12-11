export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405, headers: cors });
    if (!env.GEMINI_API_KEY) return Response.json({ error: "API key is not configured on the server." }, { status: 500, headers: cors });
    try {
      const body = await request.json();
      if (!Array.isArray(body.contents) || body.contents.length === 0) {
        return Response.json({ error: "پیام معتبر نیست." }, { status: 400, headers: cors });
      }
      const contents = body.contents.slice(-20);
      const upstream = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": env.GEMINI_API_KEY
          },
          body: JSON.stringify({
            contents,
            systemInstruction: {
              parts: [{ text: "You are AILANG, a helpful, accurate assistant. Reply in the user's language. Be clear and concise. Do not claim to be a human." }]
            },
            generationConfig: { temperature: 0.7, maxOutputTokens: 2048 }
          })
        }
      );
      const data = await upstream.json();
      return Response.json(data, { status: upstream.status, headers: cors });
    } catch (error) {
      return Response.json({ error: "خطا در پردازش درخواست." }, { status: 500, headers: cors });
    }
  }
};