const OPENAI_BASE_URL = "https://api.openai.com/v1";
const OPENAI_CONFIG_MESSAGE =
  "OpenAI API key configured nahi hai ya invalid sample key lagi hui hai. `server/.env` me real OPENAI_API_KEY add karke backend restart karo.";

const { getOpenAIKey } = require("../config/secrets");

const getOpenAIHeaders = (extraHeaders = {}) => ({
  Authorization: `Bearer ${getOpenAIKey()}`,
  ...extraHeaders,
});

const isOpenAIConfigError = (message) =>
  typeof message === "string" && message === OPENAI_CONFIG_MESSAGE;

const extractOpenAIError = (payload) => {
  if (!payload) return null;

  if (
    payload?.error?.code === "invalid_api_key" ||
    payload?.code === "invalid_api_key"
  ) {
    return OPENAI_CONFIG_MESSAGE;
  }

  if (typeof payload === "string") {
    const text = payload.trim();

    if (
      text.includes("invalid_api_key") ||
      text.toLowerCase().includes("incorrect api key provided")
    ) {
      return OPENAI_CONFIG_MESSAGE;
    }

    return text || null;
  }

  if (typeof payload?.error?.message === "string") {
    return payload.error.message;
  }

  if (typeof payload?.message === "string") {
    return payload.message;
  }

  return null;
};

const parseJsonSafely = async (response) => {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch (_) {
    return { message: text };
  }
};

const buildImageDataUrl = (base64, mimeType = "image/png") =>
  `data:${mimeType};base64,${base64}`;

const getGeneratedImage = (payload) => {
  const image = payload?.data?.[0];

  if (!image?.b64_json) {
    return null;
  }

  return {
    image: buildImageDataUrl(image.b64_json),
    revisedPrompt: image.revised_prompt || null,
  };
};

const formatVideoJob = (video) => ({
  id: video?.id || null,
  status: video?.status || "unknown",
  progress:
    typeof video?.progress === "number" ? Math.round(video.progress) : null,
  model: video?.model || null,
  createdAt: video?.created_at
    ? new Date(video.created_at * 1000).toISOString()
    : null,
  error: video?.error?.message || null,
});

module.exports = {
  OPENAI_CONFIG_MESSAGE,
  OPENAI_BASE_URL,
  extractOpenAIError,
  formatVideoJob,
  getGeneratedImage,
  getOpenAIHeaders,
  isOpenAIConfigError,
  parseJsonSafely,
};
