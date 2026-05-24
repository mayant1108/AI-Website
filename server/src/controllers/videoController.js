const { Readable } = require("stream");

const { getOpenAIKey } = require("../config/secrets");
const {
  OPENAI_CONFIG_MESSAGE,
  OPENAI_BASE_URL,
  extractOpenAIError,
  formatVideoJob,
  getOpenAIHeaders,
  isOpenAIConfigError,
  parseJsonSafely,
} = require("../utils/openai");

const VIDEO_MODEL = process.env.OPENAI_VIDEO_MODEL || "sora-2";

const toImageFile = (file) =>
  new File([file.buffer], file.originalname || "reference.png", {
    type: file.mimetype || "image/png",
  });

const toVideoFile = (file) =>
  new File([file.buffer], file.originalname || "source.mp4", {
    type: file.mimetype || "video/mp4",
  });

const buildVideoResponse = (payload) => ({
  success: true,
  video: formatVideoJob(payload),
});

const ensureOpenAIReady = (res) => {
  if (getOpenAIKey()) {
    return true;
  }

  res.status(200).json({
    success: false,
    message: OPENAI_CONFIG_MESSAGE,
  });
  return false;
};

const generateVideo = async (req, res) => {
  try {
    const { prompt, size, seconds } = req.body;
    const referenceImage = req.files?.referenceImage?.[0] || null;

    if (!prompt || !String(prompt).trim()) {
      return res.status(400).json({
        success: false,
        message: "Prompt is required",
      });
    }

    if (!ensureOpenAIReady(res)) {
      return;
    }

    let upstream;

    if (referenceImage) {
      const formData = new FormData();
      formData.append("model", VIDEO_MODEL);
      formData.append("prompt", String(prompt).trim());
      formData.append("size", size || "1280x720");
      formData.append("seconds", String(seconds || "8"));
      formData.append("input_reference", toImageFile(referenceImage));

      upstream = await fetch(`${OPENAI_BASE_URL}/videos`, {
        method: "POST",
        headers: getOpenAIHeaders(),
        body: formData,
      });
    } else {
      upstream = await fetch(`${OPENAI_BASE_URL}/videos`, {
        method: "POST",
        headers: getOpenAIHeaders({
          "Content-Type": "application/json",
        }),
        body: JSON.stringify({
          model: VIDEO_MODEL,
          prompt: String(prompt).trim(),
          size: size || "1280x720",
          seconds: String(seconds || "8"),
        }),
      });
    }

    const payload = await parseJsonSafely(upstream);

    if (!upstream.ok) {
      const errorMessage =
        extractOpenAIError(payload) ||
        `Video generation failed (${upstream.status})`;

      const statusCode = isOpenAIConfigError(errorMessage)
        ? 200
        : upstream.status;

      return res.status(statusCode).json({
        success: false,
        message: errorMessage,
      });
    }

    return res.status(200).json(buildVideoResponse(payload));
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Video generation failed",
    });
  }
};

const editVideo = async (req, res) => {
  try {
    const { prompt, sourceVideoId } = req.body;
    const uploadedVideo = req.files?.video?.[0] || null;

    if (!prompt || !String(prompt).trim()) {
      return res.status(400).json({
        success: false,
        message: "Prompt is required",
      });
    }

    if (!sourceVideoId && !uploadedVideo) {
      return res.status(400).json({
        success: false,
        message: "A generated video id or uploaded source video is required",
      });
    }

    if (!ensureOpenAIReady(res)) {
      return;
    }

    let upstream;

    if (uploadedVideo) {
      const formData = new FormData();
      formData.append("video", toVideoFile(uploadedVideo));
      formData.append("model", VIDEO_MODEL);
      formData.append("prompt", String(prompt).trim());

      upstream = await fetch(`${OPENAI_BASE_URL}/videos/edits`, {
        method: "POST",
        headers: getOpenAIHeaders(),
        body: formData,
      });
    } else {
      upstream = await fetch(`${OPENAI_BASE_URL}/videos/edits`, {
        method: "POST",
        headers: getOpenAIHeaders({
          "Content-Type": "application/json",
        }),
        body: JSON.stringify({
          video: {
            id: sourceVideoId,
          },
          prompt: String(prompt).trim(),
        }),
      });
    }

    const payload = await parseJsonSafely(upstream);

    if (!upstream.ok) {
      const errorMessage =
        extractOpenAIError(payload) ||
        `Video editing failed (${upstream.status})`;

      const statusCode = isOpenAIConfigError(errorMessage)
        ? 200
        : upstream.status;

      return res.status(statusCode).json({
        success: false,
        message: errorMessage,
      });
    }

    return res.status(200).json(buildVideoResponse(payload));
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Video editing failed",
    });
  }
};

const getVideoStatus = async (req, res) => {
  try {
    const { videoId } = req.params;

    if (!videoId) {
      return res.status(400).json({
        success: false,
        message: "Video id is required",
      });
    }

    if (!ensureOpenAIReady(res)) {
      return;
    }

    const upstream = await fetch(`${OPENAI_BASE_URL}/videos/${videoId}`, {
      method: "GET",
      headers: getOpenAIHeaders(),
    });

    const payload = await parseJsonSafely(upstream);

    if (!upstream.ok) {
      const errorMessage =
        extractOpenAIError(payload) ||
        `Video status fetch failed (${upstream.status})`;

      const statusCode = isOpenAIConfigError(errorMessage)
        ? 200
        : upstream.status;

      return res.status(statusCode).json({
        success: false,
        message: errorMessage,
      });
    }

    return res.status(200).json(buildVideoResponse(payload));
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error?.message || "Video status fetch failed",
    });
  }
};

const downloadVideoContent = async (req, res) => {
  try {
    const { videoId } = req.params;
    const variant = req.query.variant || "video";

    if (!videoId) {
      return res.status(400).json({
        success: false,
        message: "Video id is required",
      });
    }

    if (!ensureOpenAIReady(res)) {
      return;
    }

    const upstream = await fetch(
      `${OPENAI_BASE_URL}/videos/${videoId}/content?variant=${encodeURIComponent(
        variant
      )}`,
      {
        method: "GET",
        headers: getOpenAIHeaders(),
      }
    );

    if (!upstream.ok) {
      const payload = await parseJsonSafely(upstream);
      const errorMessage =
        extractOpenAIError(payload) ||
        `Video download failed (${upstream.status})`;

      const statusCode = isOpenAIConfigError(errorMessage)
        ? 200
        : upstream.status;

      return res.status(statusCode).json({
        success: false,
        message: errorMessage,
      });
    }

    res.setHeader(
      "Content-Type",
      upstream.headers.get("content-type") || "application/octet-stream"
    );

    const contentLength = upstream.headers.get("content-length");
    if (contentLength) {
      res.setHeader("Content-Length", contentLength);
    }

    Readable.fromWeb(upstream.body).pipe(res);
  } catch (error) {
    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: error?.message || "Video download failed",
      });
    }

    return res.end();
  }
};

module.exports = {
  downloadVideoContent,
  editVideo,
  generateVideo,
  getVideoStatus,
};
