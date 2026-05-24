const { getOpenAIKey } = require("../config/secrets");
const {
  OPENAI_BASE_URL,
  extractOpenAIError,
  getOpenAIHeaders,
} = require("../utils/openai");

const CHAT_MODEL = process.env.OPENAI_CHAT_MODEL || "gpt-5.5";
const SYSTEM_PROMPT =
  "You are Mayant AI, a helpful multimodal assistant for chat, creative work, images, and videos.";
const CONFIG_MESSAGE =
  "OpenAI API key abhi configured nahi hai. `server/.env` me real OPENAI_API_KEY add karke backend restart karo, tab official AI chat kaam karega.";

const normalizeMessages = (history, latestMessage) => {
  const source = Array.isArray(history) ? [...history] : [];

  if (latestMessage && String(latestMessage).trim()) {
    source.push({ role: "user", text: String(latestMessage).trim() });
  }

  return source
    .map((message) => {
      const rawRole = message?.role;
      const text =
        typeof message?.text === "string"
          ? message.text
          : typeof message?.content === "string"
            ? message.content
            : "";

      if (!text.trim()) {
        return null;
      }

      if (rawRole === "assistant" || rawRole === "ai" || rawRole === "model") {
        return { role: "assistant", content: text };
      }

      if (rawRole === "system") {
        return { role: "system", content: text };
      }

      return { role: "user", content: text };
    })
    .filter(Boolean);
};

const writeSseEvent = (res, event, data) => {
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
};

const setSseHeaders = (res) => {
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
};

const handleOpenAIStreamEvent = (rawEvent, onEvent) => {
  const lines = rawEvent.split(/\r?\n/);
  let eventType = "";
  const dataLines = [];

  for (const line of lines) {
    if (line.startsWith("event:")) {
      eventType = line.replace("event:", "").trim();
      continue;
    }

    if (line.startsWith("data:")) {
      dataLines.push(line.replace("data:", "").trim());
    }
  }

  const dataText = dataLines.join("\n");

  if (!dataText || dataText === "[DONE]") {
    return;
  }

  let data;
  try {
    data = JSON.parse(dataText);
  } catch (_) {
    data = { message: dataText };
  }

  onEvent(eventType, data);
};

const chatWithAI = async (req, res) => {
  try {
    const { message, history } = req.body;

    if (!message || !String(message).trim()) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    if (!getOpenAIKey()) {
      setSseHeaders(res);
      writeSseEvent(res, "done", {
        reply: CONFIG_MESSAGE,
      });
      return res.end();
    }

    const controller = new AbortController();
    res.on("close", () => {
      if (!res.writableEnded) {
        controller.abort();
      }
    });

    const upstream = await fetch(`${OPENAI_BASE_URL}/responses`, {
      method: "POST",
      headers: getOpenAIHeaders({
        "Content-Type": "application/json",
      }),
      body: JSON.stringify({
        model: CHAT_MODEL,
        stream: true,
        input: [
          { role: "system", content: SYSTEM_PROMPT },
          ...normalizeMessages(history, message),
        ],
      }),
      signal: controller.signal,
    });

    if (!upstream.ok) {
      const payload = await upstream.text();
      const errorMessage =
        extractOpenAIError(payload) ||
        `OpenAI chat failed (${upstream.status})`;

      return res.status(upstream.status).json({
        success: false,
        message: errorMessage,
      });
    }

    setSseHeaders(res);

    let fullText = "";
    let buffer = "";
    const decoder = new TextDecoder("utf-8");
    const reader = upstream.body.getReader();

    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split("\n\n");
      buffer = events.pop() || "";

      for (const rawEvent of events) {
        handleOpenAIStreamEvent(rawEvent, (eventType, data) => {
          if (eventType === "response.output_text.delta") {
            const text = typeof data?.delta === "string" ? data.delta : "";

            if (!text) {
              return;
            }

            fullText += text;
            writeSseEvent(res, "token", { text });
            return;
          }

          if (eventType === "error") {
            throw new Error(
              extractOpenAIError(data) || "OpenAI streaming error"
            );
          }
        });
      }
    }

    if (buffer.trim()) {
      handleOpenAIStreamEvent(buffer, (eventType, data) => {
        if (eventType === "response.output_text.delta") {
          const text = typeof data?.delta === "string" ? data.delta : "";

          if (text) {
            fullText += text;
            writeSseEvent(res, "token", { text });
          }
        }
      });
    }

    writeSseEvent(res, "done", { reply: fullText.trim() || "No response" });
    return res.end();
  } catch (error) {
    if (error?.name === "AbortError") {
      return res.end();
    }

    const message = error?.message || "AI response failed";

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message,
      });
    }

    try {
      writeSseEvent(res, "error", { message });
      return res.end();
    } catch (_) {
      return res.end();
    }
  }
};

module.exports = {
  chatWithAI,
};
