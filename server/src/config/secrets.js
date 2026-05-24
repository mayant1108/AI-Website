const getJwtSecret = () => process.env.JWT_SECRET || "mayant-ai-dev-secret";

const looksLikePlaceholderKey = (apiKey) => {
  if (!apiKey) {
    return true;
  }

  const normalizedKey = apiKey.trim().toLowerCase();

  if (!normalizedKey.startsWith("sk-")) {
    return normalizedKey.includes("your_openai_api_key");
  }

  return (
    normalizedKey.includes("your-") ||
    normalizedKey.includes("your_") ||
    normalizedKey.includes("real-openai") ||
    normalizedKey.includes("openai-api-key") ||
    normalizedKey.includes("xxxxxxxx")
  );
};

const getOpenAIKey = () => {
  const apiKey = process.env.OPENAI_API_KEY?.trim() || "";

  if (looksLikePlaceholderKey(apiKey)) {
    return "";
  }

  return apiKey;
};

module.exports = {
  getJwtSecret,
  getOpenAIKey,
};
