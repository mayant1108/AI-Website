const { getOpenAIKey } = require("../config/secrets");
const {
  OPENAI_CONFIG_MESSAGE,
  OPENAI_BASE_URL,
  extractOpenAIError,
  getGeneratedImage,
  getOpenAIHeaders,
  isOpenAIConfigError,
  parseJsonSafely,
} = require("../utils/openai");

const IMAGE_MODEL = process.env.OPENAI_IMAGE_MODEL || "gpt-image-2";
const DEFAULT_IMAGE_SIZE = "1024x1024";
const DEFAULT_IMAGE_QUALITY = "medium";

const toImageFile = (file) =>
  new File([file.buffer], file.originalname || "image.png", {
    type: file.mimetype || "image/png",
  });

const generateImage = async (req, res) => {
  try {
    const { prompt, size, quality } = req.body;

    if (!prompt || !String(prompt).trim()) {
      return res.status(400).json({
        success: false,
        message: "Prompt is required",
      });
    }

    if (!getOpenAIKey()) {
      return res.status(200).json({
        success: false,
        message: OPENAI_CONFIG_MESSAGE,
      });
    }

    const upstream = await fetch(`${OPENAI_BASE_URL}/images/generations`, {
      method: "POST",
      headers: getOpenAIHeaders({
        "Content-Type": "application/json",
      }),
      body: JSON.stringify({
        model: IMAGE_MODEL,
        prompt: String(prompt).trim(),
        size: size || DEFAULT_IMAGE_SIZE,
        quality: quality || DEFAULT_IMAGE_QUALITY,
      }),
    });

    const payload = await parseJsonSafely(upstream);

    if (!upstream.ok) {
      const errorMessage =
        extractOpenAIError(payload) ||
        `Image generation failed (${upstream.status})`;

      const statusCode = isOpenAIConfigError(errorMessage)
        ? 200
        : upstream.status;

      return res.status(statusCode).json({
        success: false,
        message: errorMessage,
      });
    }

    const generatedImage = getGeneratedImage(payload);

    if (!generatedImage) {
      return res.status(200).json({
        success: true,
        image: null,
        revisedPrompt: null,
        message: "Image response did not include image bytes",
      });
    }

    return res.status(200).json({
      success: true,
      image: generatedImage.image,
      revisedPrompt: generatedImage.revisedPrompt,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Image generation failed",
    });
  }
};

const editImage = async (req, res) => {
  try {
    const { prompt, size, quality } = req.body;
    const imageFiles = req.files?.images || [];
    const maskFile = req.files?.mask?.[0] || null;

    if (!prompt || !String(prompt).trim()) {
      return res.status(400).json({
        success: false,
        message: "Prompt is required",
      });
    }

    if (!imageFiles.length) {
      return res.status(400).json({
        success: false,
        message: "At least one source image is required for editing",
      });
    }

    if (!getOpenAIKey()) {
      return res.status(200).json({
        success: false,
        message: OPENAI_CONFIG_MESSAGE,
      });
    }

    const formData = new FormData();
    formData.append("model", IMAGE_MODEL);
    formData.append("prompt", String(prompt).trim());
    formData.append("size", size || DEFAULT_IMAGE_SIZE);
    formData.append("quality", quality || DEFAULT_IMAGE_QUALITY);

    for (const file of imageFiles) {
      formData.append("image[]", toImageFile(file));
    }

    if (maskFile) {
      formData.append("mask", toImageFile(maskFile));
    }

    const upstream = await fetch(`${OPENAI_BASE_URL}/images/edits`, {
      method: "POST",
      headers: getOpenAIHeaders(),
      body: formData,
    });

    const payload = await parseJsonSafely(upstream);

    if (!upstream.ok) {
      const errorMessage =
        extractOpenAIError(payload) ||
        `Image editing failed (${upstream.status})`;

      const statusCode = isOpenAIConfigError(errorMessage)
        ? 200
        : upstream.status;

      return res.status(statusCode).json({
        success: false,
        message: errorMessage,
      });
    }

    const generatedImage = getGeneratedImage(payload);

    if (!generatedImage) {
      return res.status(200).json({
        success: true,
        image: null,
        revisedPrompt: null,
        message: "Image response did not include edited image bytes",
      });
    }

    return res.status(200).json({
      success: true,
      image: generatedImage.image,
      revisedPrompt: generatedImage.revisedPrompt,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Image editing failed",
    });
  }
};

module.exports = {
  editImage,
  generateImage,
};
