const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Image generation using Gemini.
// This implementation returns a dataUrl image if the SDK supports it for your model/account.
// If your SDK/model doesn't support image bytes, it will return image: null + reply text.
const generateImage = async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt) {
      return res.status(400).json({
        success: false,
        message: "Prompt is required",
      });
    }

    // Commonly used Gemini image generation model.
    // If your account doesn't have access, you may need to change this model.
    const model = genAI.getGenerativeModel({
      model: "imagen-3.0-generate-001",
    });

    // Many Gemini SDK variants use `generateContent` for both text and image-gen.
    const result = await model.generateContent(prompt);
    const response = await result.response;

    // Try to get image bytes/dataUrl (best-effort across SDK versions)
    // Different SDK versions expose different fields.
    const image =
      response?.candidates?.[0]?.content?.parts?.[0]?.inlineData ||
      response?.inlineData ||
      null;

    // If inlineData exists, convert to dataUrl
    // inlineData: { mimeType: 'image/png', data: 'base64...' }
    if (image?.data && image?.mimeType) {
      const dataUrl = `data:${image.mimeType};base64,${image.data}`;
      return res.status(200).json({ success: true, image: dataUrl });
    }

    // Fallback: return descriptive text so UI doesn't fail.
    const text = response.text ? response.text() : null;
    return res.status(200).json({
      success: true,
      image: null,
      reply: text,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "Image generation failed",
      error: error?.message || String(error),
    });
  }
};

module.exports = {
  generateImage,
};

