const suggestEstimate = async (req, res) => {
  const { title, description } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;

  const fallbackResponse = {
    effort: "Unknown",
    dueDate: null,
    reason: "AI unavailable"
  };

  if (!apiKey) {
    console.warn("No GEMINI_API_KEY provided. Using fallback.");
    return res.status(200).json({ success: true, data: fallbackResponse });
  }

  try {
    const today = new Date().toISOString().split('T')[0];
    const prompt = `Return ONLY valid JSON. No markdown. No explanations. No code blocks.
Task Title: ${title || 'Untitled'}
Task Description: ${description || 'No description'}

Analyze this task. 
1. If the description is empty or "No description", generate a professional 2-3 sentence description. Otherwise, return the original description.
2. Estimate effort purely in HOURS (return a single integer number, e.g. 5). 
3. Suggest a reasonable due date (YYYY-MM-DD format) strictly starting from today (${today}). 
4. Suggest Priority ("low", "medium", or "high").
5. Suggest Status column ("todo", "in-progress", or "done").
6. Provide a short, insightful 1-sentence reason.
Format: {"description": "...", "effort": 5, "dueDate": "2026-10-15", "priority": "medium", "status": "todo", "reason": "..."}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json"
        }
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      if (response.status === 429) {
         return res.status(429).json({ success: false, message: "Gemini API rate limit exceeded. Please wait a minute." });
      }
      if (response.status === 503) {
         return res.status(503).json({ success: false, message: "Google Gemini servers are currently overloaded. Please try again." });
      }
      return res.status(response.status).json({ success: false, message: `Gemini API error: ${response.status}` });
    }

    const data = await response.json();
    const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!textResponse) {
      return res.status(500).json({ success: false, message: "Malformed Gemini response: no text" });
    }

    let result = fallbackResponse;
    try {
      // Clean up markdown blocks if the model ignored responseMimeType
      const cleanText = textResponse.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsedData = JSON.parse(cleanText);
      result = {
        description: parsedData.description || description,
        effort: parsedData.effort || "Unknown",
        dueDate: parsedData.dueDate || null,
        priority: parsedData.priority || "medium",
        status: parsedData.status || "todo",
        reason: parsedData.reason || "Estimated based on similar tasks"
      };
    } catch (parseError) {
      console.warn("AI JSON parse failed, using fallback:", textResponse);
    }
    
    res.status(200).json({ success: true, data: result });

  } catch (error) {
    console.error("AI Suggestion Error:", error.message);
    if (error.name === 'AbortError') {
      return res.status(504).json({ success: false, message: "Gemini API request timed out." });
    }
    res.status(500).json({ success: false, message: "Internal server error connecting to AI." });
  }
};

module.exports = { suggestEstimate };
