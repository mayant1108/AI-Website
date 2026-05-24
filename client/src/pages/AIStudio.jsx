import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import Footer from "../components/Footer";
import Navbar from "../components/Navbar";

const API_BASE_URL = "http://localhost:5000";
const CHAT_TAB = "chat";
const IMAGE_TAB = "image";
const VIDEO_TAB = "video";

const IMAGE_SIZES = ["1024x1024", "1024x1536", "1536x1024"];
const IMAGE_QUALITIES = ["low", "medium", "high"];
const VIDEO_SIZES = ["1280x720", "720x1280", "854x480"];
const VIDEO_SECONDS = ["5", "8", "10"];
const ACTIVE_VIDEO_STATUSES = new Set(["queued", "in_progress"]);

const createAuthHeaders = (token, extra = {}) => ({
  Authorization: `Bearer ${token}`,
  ...extra,
});

const getStoredToken = () => {
  try {
    return localStorage.getItem("token") || "";
  } catch {
    return "";
  }
};

const parseJsonResponse = async (response) => {
  const text = await response.text();

  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
};

const useObjectUrl = (file) => {
  const url = useMemo(
    () => (file ? URL.createObjectURL(file) : ""),
    [file]
  );

  useEffect(() => {
    if (!url) {
      return undefined;
    }

    return () => URL.revokeObjectURL(url);
  }, [url]);

  return url;
};

function TabButton({ active, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
        active
          ? "bg-purple-600 text-white shadow-lg shadow-purple-600/30"
          : "border border-neutral-800 bg-neutral-950 text-neutral-300 hover:border-purple-500 hover:text-white"
      }`}
    >
      {label}
    </button>
  );
}

function Surface({ title, subtitle, children, actions }) {
  return (
    <section className="rounded-3xl border border-neutral-800 bg-neutral-950/90 p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.02)] backdrop-blur">
      <div className="flex flex-col gap-4 border-b border-neutral-800 pb-4 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">{title}</h2>
          {subtitle ? (
            <p className="mt-1 max-w-2xl text-sm text-neutral-400">{subtitle}</p>
          ) : null}
        </div>

        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>

      <div className="pt-5">{children}</div>
    </section>
  );
}

function StatCard({ eyebrow, title, text }) {
  return (
    <div className="rounded-2xl border border-neutral-800 bg-neutral-950/80 p-4">
      <p className="text-xs uppercase tracking-[0.24em] text-purple-400">{eyebrow}</p>
      <h3 className="mt-2 text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-neutral-400">{text}</p>
    </div>
  );
}

function EmptyPreview({ title, text }) {
  return (
    <div className="flex min-h-60 items-center justify-center rounded-2xl border border-dashed border-neutral-800 bg-black/30 p-6 text-center">
      <div>
        <h3 className="text-lg font-semibold text-white">{title}</h3>
        <p className="mt-2 text-sm text-neutral-400">{text}</p>
      </div>
    </div>
  );
}

function AIStudio({ initialTab = CHAT_TAB }) {
  const navigate = useNavigate();
  const bottomRef = useRef(null);

  const [activeTab, setActiveTab] = useState(initialTab);
  const [token, setToken] = useState(() => getStoredToken());

  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([
    {
      role: "assistant",
      text: "Hello! Main Mayant AI hoon. Chat, image, aur video workflow me help kar sakta hoon.",
    },
  ]);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");

  const [imageMode, setImageMode] = useState("generate");
  const [imagePrompt, setImagePrompt] = useState("");
  const [imageSize, setImageSize] = useState(IMAGE_SIZES[0]);
  const [imageQuality, setImageQuality] = useState(IMAGE_QUALITIES[1]);
  const [imageSourceFile, setImageSourceFile] = useState(null);
  const [imageMaskFile, setImageMaskFile] = useState(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError] = useState("");
  const [imageResult, setImageResult] = useState("");
  const [imageRevisedPrompt, setImageRevisedPrompt] = useState("");

  const [videoMode, setVideoMode] = useState("generate");
  const [videoPrompt, setVideoPrompt] = useState("");
  const [videoSize, setVideoSize] = useState(VIDEO_SIZES[0]);
  const [videoSeconds, setVideoSeconds] = useState(VIDEO_SECONDS[1]);
  const [videoReferenceImage, setVideoReferenceImage] = useState(null);
  const [videoUploadFile, setVideoUploadFile] = useState(null);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoError, setVideoError] = useState("");
  const [videoJob, setVideoJob] = useState(null);
  const [videoResultUrl, setVideoResultUrl] = useState("");
  const [videoResultLoading, setVideoResultLoading] = useState(false);

  const imageSourcePreview = useObjectUrl(imageSourceFile);
  const imageMaskPreview = useObjectUrl(imageMaskFile);
  const videoReferencePreview = useObjectUrl(videoReferenceImage);
  const videoUploadPreview = useObjectUrl(videoUploadFile);

  useEffect(() => {
    const refreshToken = () => setToken(getStoredToken());
    window.addEventListener("storage", refreshToken);
    refreshToken();

    return () => window.removeEventListener("storage", refreshToken);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, chatLoading, activeTab]);

  useEffect(() => {
    return () => {
      if (videoResultUrl) {
        URL.revokeObjectURL(videoResultUrl);
      }
    };
  }, [videoResultUrl]);

  useEffect(() => {
    if (!videoJob?.id || !ACTIVE_VIDEO_STATUSES.has(videoJob.status)) {
      return undefined;
    }

    const intervalId = window.setInterval(async () => {
      try {
        const currentToken = getStoredToken();
        if (!currentToken) {
          return;
        }

        const response = await fetch(`${API_BASE_URL}/api/video/${videoJob.id}`, {
          headers: createAuthHeaders(currentToken),
        });
        const payload = await parseJsonResponse(response);

        if (!response.ok || !payload?.success) {
          throw new Error(payload?.message || "Video status refresh failed");
        }

        setVideoJob(payload.video);
      } catch (error) {
        setVideoError(error?.message || "Video status refresh failed");
      }
    }, 4000);

    return () => window.clearInterval(intervalId);
  }, [videoJob?.id, videoJob?.status]);

  useEffect(() => {
    if (videoJob?.status !== "completed" || !videoJob?.id) {
      return undefined;
    }

    let cancelled = false;

    const fetchVideoAsset = async () => {
      try {
        setVideoResultLoading(true);
        const currentToken = getStoredToken();
        if (!currentToken) {
          throw new Error("Please login first.");
        }

        const response = await fetch(
          `${API_BASE_URL}/api/video/${videoJob.id}/content?variant=video`,
          {
            headers: createAuthHeaders(currentToken),
          }
        );

        if (!response.ok) {
          const payload = await parseJsonResponse(response);
          throw new Error(payload?.message || "Video download failed");
        }

        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);

        if (cancelled) {
          URL.revokeObjectURL(objectUrl);
          return;
        }

        setVideoResultUrl((currentUrl) => {
          if (currentUrl) {
            URL.revokeObjectURL(currentUrl);
          }

          return objectUrl;
        });
      } catch (error) {
        if (!cancelled) {
          setVideoError(error?.message || "Video download failed");
        }
      } finally {
        if (!cancelled) {
          setVideoResultLoading(false);
        }
      }
    };

    fetchVideoAsset();

    return () => {
      cancelled = true;
    };
  }, [videoJob?.id, videoJob?.status]);

  const requireLogin = () => {
    const currentToken = getStoredToken();

    if (!currentToken) {
      return "";
    }

    return currentToken;
  };

  const handleSendMessage = async (event) => {
    event.preventDefault();
    setChatError("");

    const currentToken = requireLogin();
    const text = chatInput.trim();

    if (!currentToken) {
      setChatError("Please login first.");
      return;
    }

    if (!text) {
      return;
    }

    const userMessage = { role: "user", text };
    const historyToSend = [...chatMessages, userMessage];

    setChatInput("");
    setChatLoading(true);
    setChatMessages((previous) => [
      ...previous,
      userMessage,
      { role: "assistant", text: "" },
    ]);

    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: "POST",
        headers: createAuthHeaders(currentToken, {
          "Content-Type": "application/json",
        }),
        body: JSON.stringify({
          message: text,
          history: historyToSend,
        }),
      });

      if (!response.ok) {
        const payload = await parseJsonResponse(response);
        throw new Error(payload?.message || "Chat request failed");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() || "";

        for (const rawEvent of events) {
          const lines = rawEvent.split("\n");
          const eventType = lines
            .find((line) => line.startsWith("event:"))
            ?.replace("event:", "")
            .trim();
          const dataLine = lines
            .find((line) => line.startsWith("data:"))
            ?.replace("data:", "")
            .trim();

          if (!eventType || !dataLine) {
            continue;
          }

          const data = JSON.parse(dataLine);

          if (eventType === "token" && data?.text) {
            setChatMessages((previous) => {
              const next = [...previous];
              const lastIndex = next.length - 1;
              next[lastIndex] = {
                ...next[lastIndex],
                text: `${next[lastIndex].text}${data.text}`,
              };
              return next;
            });
          }

          if (eventType === "done") {
            setChatMessages((previous) => {
              const next = [...previous];
              const lastIndex = next.length - 1;
              next[lastIndex] = {
                role: "assistant",
                text: data?.reply || next[lastIndex].text,
              };
              return next;
            });
          }

          if (eventType === "error") {
            throw new Error(data?.message || "Chat streaming failed");
          }
        }
      }
    } catch (error) {
      setChatError(error?.message || "Chat request failed");
      setChatMessages((previous) => {
        const next = [...previous];
        const lastIndex = next.length - 1;

        if (next[lastIndex]?.role === "assistant" && !next[lastIndex]?.text) {
          next[lastIndex] = {
            role: "assistant",
            text: "Reply complete nahi ho paya. Dobara try karein.",
          };
        }

        return next;
      });
    } finally {
      setChatLoading(false);
    }
  };

  const handleImageSubmit = async (event) => {
    event.preventDefault();
    setImageError("");
    setImageRevisedPrompt("");

    const currentToken = requireLogin();
    if (!currentToken) {
      setImageError("Please login first.");
      return;
    }

    if (!imagePrompt.trim()) {
      setImageError("Prompt is required.");
      return;
    }

    if (imageMode === "edit" && !imageSourceFile) {
      setImageError("Source image upload required for edit mode.");
      return;
    }

    setImageLoading(true);
    setImageResult("");

    try {
      let response;

      if (imageMode === "generate") {
        response = await fetch(`${API_BASE_URL}/api/image/generate`, {
          method: "POST",
          headers: createAuthHeaders(currentToken, {
            "Content-Type": "application/json",
          }),
          body: JSON.stringify({
            prompt: imagePrompt.trim(),
            size: imageSize,
            quality: imageQuality,
          }),
        });
      } else {
        const formData = new FormData();
        formData.append("prompt", imagePrompt.trim());
        formData.append("size", imageSize);
        formData.append("quality", imageQuality);
        formData.append("images", imageSourceFile);

        if (imageMaskFile) {
          formData.append("mask", imageMaskFile);
        }

        response = await fetch(`${API_BASE_URL}/api/image/edit`, {
          method: "POST",
          headers: createAuthHeaders(currentToken),
          body: formData,
        });
      }

      const payload = await parseJsonResponse(response);

      if (!response.ok || !payload?.success) {
        throw new Error(payload?.message || "Image request failed");
      }

      setImageResult(payload.image || "");
      setImageRevisedPrompt(payload.revisedPrompt || "");
    } catch (error) {
      setImageError(error?.message || "Image request failed");
    } finally {
      setImageLoading(false);
    }
  };

  const handleVideoSubmit = async (event) => {
    event.preventDefault();
    setVideoError("");

    const currentToken = requireLogin();
    if (!currentToken) {
      setVideoError("Please login first.");
      return;
    }

    if (!videoPrompt.trim()) {
      setVideoError("Prompt is required.");
      return;
    }

    if (videoMode === "edit" && !videoUploadFile && !videoJob?.id) {
      setVideoError("Upload a source video or generate a video first for edit mode.");
      return;
    }

    setVideoLoading(true);
    setVideoResultUrl((currentUrl) => {
      if (currentUrl) {
        URL.revokeObjectURL(currentUrl);
      }

      return "";
    });

    try {
      const formData = new FormData();
      formData.append("prompt", videoPrompt.trim());

      let endpoint = `${API_BASE_URL}/api/video/generate`;

      if (videoMode === "generate") {
        formData.append("size", videoSize);
        formData.append("seconds", videoSeconds);

        if (videoReferenceImage) {
          formData.append("referenceImage", videoReferenceImage);
        }
      } else {
        endpoint = `${API_BASE_URL}/api/video/edit`;

        if (videoUploadFile) {
          formData.append("video", videoUploadFile);
        } else if (videoJob?.id) {
          formData.append("sourceVideoId", videoJob.id);
        }
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: createAuthHeaders(currentToken),
        body: formData,
      });

      const payload = await parseJsonResponse(response);

      if (!response.ok || !payload?.success) {
        throw new Error(payload?.message || "Video request failed");
      }

      setVideoJob(payload.video);
    } catch (error) {
      setVideoError(error?.message || "Video request failed");
    } finally {
      setVideoLoading(false);
    }
  };

  const downloadAsset = (url, fileName) => {
    if (!url) {
      return;
    }

    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
  };

  const renderChatTab = () => (
    <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
      <Surface
        title="Official AI Chat"
        subtitle="Streaming chat powered by OpenAI Responses API. Conversation state stays in the current browser session."
      >
        <div className="flex h-[560px] flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-black/60">
          <div className="border-b border-neutral-800 bg-gradient-to-r from-purple-600 to-fuchsia-500 px-4 py-3 text-sm font-semibold text-white">
            Mayant AI Chat Console
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {chatMessages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                    message.role === "user"
                      ? "bg-purple-600 text-white"
                      : "border border-neutral-800 bg-neutral-900 text-neutral-200"
                  }`}
                >
                  {message.text}
                </div>
              </div>
            ))}

            {chatLoading ? (
              <div className="rounded-2xl border border-neutral-800 bg-neutral-900 px-4 py-3 text-sm text-neutral-400">
                Mayant AI response stream kar raha hai...
              </div>
            ) : null}

            {chatError ? (
              <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                {chatError}
              </div>
            ) : null}

            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSendMessage}
            className="border-t border-neutral-800 bg-neutral-950 p-4"
          >
            <div className="flex flex-col gap-3 md:flex-row">
              <textarea
                rows={3}
                value={chatInput}
                onChange={(event) => setChatInput(event.target.value)}
                placeholder="Ask for code, copy, prompt ideas, image concepts, or video scene planning..."
                className="min-h-24 flex-1 rounded-2xl border border-neutral-800 bg-black px-4 py-3 text-sm text-white outline-none transition focus:border-purple-500"
              />

              <button
                type="submit"
                disabled={chatLoading}
                className="rounded-2xl bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60 md:self-end"
              >
                {chatLoading ? "Sending..." : "Send"}
              </button>
            </div>
          </form>
        </div>
      </Surface>

      <div className="space-y-6">
        <StatCard
          eyebrow="Live"
          title="Streaming responses"
          text="Backend SSE stream ko frontend bubbles me render karta hai, so replies gradually show hoti hain instead of waiting for one final block."
        />
        <StatCard
          eyebrow="Use cases"
          title="Prompting + planning"
          text="Chat tab image prompts, video scenes, landing page copy, FAQs, captions, aur product notes banane ke liye ready hai."
        />
        <StatCard
          eyebrow="Auth"
          title="Protected workspace"
          text="Studio endpoints login token ke saath protected hain, taaki anonymous visitors AI requests hit na karein."
        />
      </div>
    </div>
  );

  const renderImageTab = () => (
    <div className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
      <Surface
        title="Image Generation + Editing"
        subtitle="Prompt-only image generation aur uploaded image edits dono same UI se control karo."
        actions={
          <>
            <TabButton
              active={imageMode === "generate"}
              label="Generate"
              onClick={() => setImageMode("generate")}
            />
            <TabButton
              active={imageMode === "edit"}
              label="Edit Upload"
              onClick={() => setImageMode("edit")}
            />
          </>
        }
      >
        <form onSubmit={handleImageSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm text-neutral-300">Prompt</label>
            <textarea
              rows={5}
              value={imagePrompt}
              onChange={(event) => setImagePrompt(event.target.value)}
              placeholder={
                imageMode === "generate"
                  ? "Example: Premium product shot of a matte black smart bottle on warm stone, soft studio highlights, realistic reflections"
                  : "Example: Keep the same subject, replace the background with a neon cyberpunk city and add cinematic rim light"
              }
              className="w-full rounded-2xl border border-neutral-800 bg-black px-4 py-3 text-sm text-white outline-none transition focus:border-purple-500"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm text-neutral-300">Size</label>
              <select
                value={imageSize}
                onChange={(event) => setImageSize(event.target.value)}
                className="w-full rounded-2xl border border-neutral-800 bg-black px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
              >
                {IMAGE_SIZES.map((sizeOption) => (
                  <option key={sizeOption} value={sizeOption}>
                    {sizeOption}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm text-neutral-300">Quality</label>
              <select
                value={imageQuality}
                onChange={(event) => setImageQuality(event.target.value)}
                className="w-full rounded-2xl border border-neutral-800 bg-black px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
              >
                {IMAGE_QUALITIES.map((qualityOption) => (
                  <option key={qualityOption} value={qualityOption}>
                    {qualityOption}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {imageMode === "edit" ? (
            <div className="grid gap-4 md:grid-cols-2">
              <label className="rounded-2xl border border-dashed border-neutral-700 bg-black/40 p-4">
                <span className="block text-sm font-semibold text-white">
                  Source image
                </span>
                <span className="mt-1 block text-xs text-neutral-400">
                  PNG, JPG, or WEBP upload karein.
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="mt-4 block w-full text-sm text-neutral-300 file:mr-4 file:rounded-full file:border-0 file:bg-purple-600 file:px-4 file:py-2 file:text-white"
                  onChange={(event) =>
                    setImageSourceFile(event.target.files?.[0] || null)
                  }
                />
              </label>

              <label className="rounded-2xl border border-dashed border-neutral-700 bg-black/40 p-4">
                <span className="block text-sm font-semibold text-white">
                  Optional mask
                </span>
                <span className="mt-1 block text-xs text-neutral-400">
                  Transparent alpha mask ho to targeted edit aur clean hota hai.
                </span>
                <input
                  type="file"
                  accept="image/png,image/webp"
                  className="mt-4 block w-full text-sm text-neutral-300 file:mr-4 file:rounded-full file:border-0 file:bg-neutral-800 file:px-4 file:py-2 file:text-white"
                  onChange={(event) =>
                    setImageMaskFile(event.target.files?.[0] || null)
                  }
                />
              </label>
            </div>
          ) : null}

          {imageError ? (
            <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {imageError}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={imageLoading}
            className="w-full rounded-2xl bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {imageLoading
              ? imageMode === "generate"
                ? "Generating image..."
                : "Editing image..."
              : imageMode === "generate"
                ? "Generate image"
                : "Edit image"}
          </button>
        </form>
      </Surface>

      <div className="space-y-6">
        <Surface
          title="Preview + Result"
          subtitle="Source uploads, masks, and generated outputs yahan show honge."
          actions={
            imageResult ? (
              <button
                type="button"
                onClick={() => downloadAsset(imageResult, "mayant-image.png")}
                className="rounded-full border border-neutral-700 px-4 py-2 text-sm text-white transition hover:border-purple-500"
              >
                Download PNG
              </button>
            ) : null
          }
        >
          <div className="grid gap-4">
            {imageMode === "edit" ? (
              <div className="grid gap-4 md:grid-cols-2">
                {imageSourcePreview ? (
                  <img
                    src={imageSourcePreview}
                    alt="Source preview"
                    className="h-52 w-full rounded-2xl border border-neutral-800 object-cover"
                  />
                ) : (
                  <EmptyPreview
                    title="Source image preview"
                    text="Edit mode me uploaded image yahan dikhegi."
                  />
                )}

                {imageMaskPreview ? (
                  <img
                    src={imageMaskPreview}
                    alt="Mask preview"
                    className="h-52 w-full rounded-2xl border border-neutral-800 object-cover"
                  />
                ) : (
                  <EmptyPreview
                    title="Mask preview"
                    text="Mask optional hai. Agar upload karoge to isolated edits aur better control milega."
                  />
                )}
              </div>
            ) : null}

            {imageResult ? (
              <img
                src={imageResult}
                alt="AI result"
                className="w-full rounded-3xl border border-neutral-800 bg-black/40 object-cover"
              />
            ) : (
              <EmptyPreview
                title="Generated image output"
                text="Prompt submit karne ke baad final image yahan render hogi."
              />
            )}

            {imageRevisedPrompt ? (
              <div className="rounded-2xl border border-neutral-800 bg-black/40 p-4 text-sm text-neutral-300">
                <div className="mb-2 text-xs uppercase tracking-[0.24em] text-purple-400">
                  Revised prompt
                </div>
                {imageRevisedPrompt}
              </div>
            ) : null}
          </div>
        </Surface>

        <StatCard
          eyebrow="Workflow"
          title="Generate or edit"
          text="Prompt-only generation ke liye direct JSON request use hoti hai, aur uploaded edits ke liye multipart request with source image and optional alpha mask."
        />
      </div>
    </div>
  );

  const renderVideoTab = () => (
    <div className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
      <Surface
        title="Video Generation + Editing"
        subtitle="Official OpenAI video jobs create, poll, aur download karne ke liye single control room."
        actions={
          <>
            <TabButton
              active={videoMode === "generate"}
              label="Generate"
              onClick={() => setVideoMode("generate")}
            />
            <TabButton
              active={videoMode === "edit"}
              label="Edit"
              onClick={() => setVideoMode("edit")}
            />
          </>
        }
      >
        <form onSubmit={handleVideoSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm text-neutral-300">Prompt</label>
            <textarea
              rows={5}
              value={videoPrompt}
              onChange={(event) => setVideoPrompt(event.target.value)}
              placeholder={
                videoMode === "generate"
                  ? "Example: A cinematic slow dolly shot through a rain-soaked neon alley, reflective puddles, fog, and dramatic backlight"
                  : "Example: Keep the same motion and framing, but change the overall palette to warm sunset orange and add floating dust particles"
              }
              className="w-full rounded-2xl border border-neutral-800 bg-black px-4 py-3 text-sm text-white outline-none transition focus:border-purple-500"
            />
          </div>

          {videoMode === "generate" ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-neutral-300">
                    Output size
                  </label>
                  <select
                    value={videoSize}
                    onChange={(event) => setVideoSize(event.target.value)}
                    className="w-full rounded-2xl border border-neutral-800 bg-black px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
                  >
                    {VIDEO_SIZES.map((sizeOption) => (
                      <option key={sizeOption} value={sizeOption}>
                        {sizeOption}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-neutral-300">
                    Duration
                  </label>
                  <select
                    value={videoSeconds}
                    onChange={(event) => setVideoSeconds(event.target.value)}
                    className="w-full rounded-2xl border border-neutral-800 bg-black px-4 py-3 text-sm text-white outline-none focus:border-purple-500"
                  >
                    {VIDEO_SECONDS.map((secondsOption) => (
                      <option key={secondsOption} value={secondsOption}>
                        {secondsOption} seconds
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="block rounded-2xl border border-dashed border-neutral-700 bg-black/40 p-4">
                <span className="block text-sm font-semibold text-white">
                  Optional image reference
                </span>
                <span className="mt-1 block text-xs text-neutral-400">
                  First-frame style ya character consistency ke liye image upload kar sakte ho.
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="mt-4 block w-full text-sm text-neutral-300 file:mr-4 file:rounded-full file:border-0 file:bg-purple-600 file:px-4 file:py-2 file:text-white"
                  onChange={(event) =>
                    setVideoReferenceImage(event.target.files?.[0] || null)
                  }
                />
              </label>
            </>
          ) : (
            <label className="block rounded-2xl border border-dashed border-neutral-700 bg-black/40 p-4">
              <span className="block text-sm font-semibold text-white">
                Optional uploaded source video
              </span>
              <span className="mt-1 block text-xs text-neutral-400">
                Agar eligible account hai to uploaded MP4 edit kar sakte ho. Warna latest generated job id use hoga.
              </span>
              <input
                type="file"
                accept="video/mp4,video/quicktime,video/webm"
                className="mt-4 block w-full text-sm text-neutral-300 file:mr-4 file:rounded-full file:border-0 file:bg-neutral-800 file:px-4 file:py-2 file:text-white"
                onChange={(event) =>
                  setVideoUploadFile(event.target.files?.[0] || null)
                }
              />
            </label>
          )}

          {videoError ? (
            <div className="rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {videoError}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={videoLoading}
            className="w-full rounded-2xl bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {videoLoading
              ? videoMode === "generate"
                ? "Starting render..."
                : "Starting edit..."
              : videoMode === "generate"
                ? "Generate video"
                : "Edit video"}
          </button>
        </form>
      </Surface>

      <div className="space-y-6">
        <Surface
          title="Job Monitor"
          subtitle="Video APIs async render jobs return karti hain, isliye yahan status, progress, aur final asset render hota hai."
          actions={
            videoResultUrl ? (
              <button
                type="button"
                onClick={() => downloadAsset(videoResultUrl, "mayant-video.mp4")}
                className="rounded-full border border-neutral-700 px-4 py-2 text-sm text-white transition hover:border-purple-500"
              >
                Download MP4
              </button>
            ) : null
          }
        >
          <div className="space-y-4">
            {videoReferencePreview && videoMode === "generate" ? (
              <img
                src={videoReferencePreview}
                alt="Video reference"
                className="h-48 w-full rounded-2xl border border-neutral-800 object-cover"
              />
            ) : null}

            {videoUploadPreview && videoMode === "edit" ? (
              <video
                src={videoUploadPreview}
                controls
                className="h-56 w-full rounded-2xl border border-neutral-800 bg-black/40 object-cover"
              />
            ) : null}

            {videoJob ? (
              <div className="rounded-2xl border border-neutral-800 bg-black/40 p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs uppercase tracking-[0.24em] text-purple-400">
                      Video job
                    </div>
                    <div className="mt-2 text-sm text-neutral-300">{videoJob.id}</div>
                  </div>

                  <div className="rounded-full border border-neutral-700 px-3 py-1 text-xs uppercase tracking-[0.2em] text-white">
                    {videoJob.status}
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-neutral-800 bg-neutral-950/80 p-3">
                    <div className="text-xs uppercase tracking-[0.18em] text-neutral-500">
                      Progress
                    </div>
                    <div className="mt-2 text-lg font-semibold text-white">
                      {videoJob.progress ?? 0}%
                    </div>
                  </div>

                  <div className="rounded-2xl border border-neutral-800 bg-neutral-950/80 p-3">
                    <div className="text-xs uppercase tracking-[0.18em] text-neutral-500">
                      Model
                    </div>
                    <div className="mt-2 text-lg font-semibold text-white">
                      {videoJob.model || "Sora"}
                    </div>
                  </div>

                  <div className="rounded-2xl border border-neutral-800 bg-neutral-950/80 p-3">
                    <div className="text-xs uppercase tracking-[0.18em] text-neutral-500">
                      Created
                    </div>
                    <div className="mt-2 text-sm font-semibold text-white">
                      {videoJob.createdAt
                        ? new Date(videoJob.createdAt).toLocaleString()
                        : "Pending"}
                    </div>
                  </div>
                </div>

                {videoJob.error ? (
                  <div className="mt-4 rounded-2xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                    {videoJob.error}
                  </div>
                ) : null}
              </div>
            ) : (
              <EmptyPreview
                title="No video job yet"
                text="Prompt submit karte hi render job yahan appear hogi."
              />
            )}

            {videoResultLoading ? (
              <div className="rounded-2xl border border-neutral-800 bg-black/40 px-4 py-3 text-sm text-neutral-400">
                Final video asset download ho raha hai...
              </div>
            ) : null}

            {videoResultUrl ? (
              <video
                src={videoResultUrl}
                controls
                className="w-full rounded-3xl border border-neutral-800 bg-black object-cover"
              />
            ) : null}
          </div>
        </Surface>

        <StatCard
          eyebrow="Official"
          title="Sora video jobs"
          text="UI async job lifecycle ko expose karta hai: create, poll status, and download final MP4 from the backend proxy."
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen overflow-hidden bg-black text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-[-8rem] top-[-4rem] h-72 w-72 rounded-full bg-purple-600/20 blur-[120px]" />
        <div className="absolute right-[-6rem] top-40 h-80 w-80 rounded-full bg-cyan-500/15 blur-[120px]" />
        <div className="absolute bottom-0 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-fuchsia-500/10 blur-[150px]" />
      </div>

      <div className="relative z-10">
        <Navbar />

        <main className="mx-auto max-w-7xl px-6 py-12">
          <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="rounded-[2rem] border border-neutral-800 bg-neutral-950/85 p-8 shadow-[0_40px_120px_rgba(0,0,0,0.45)]">
              <div className="inline-flex rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-2 text-xs uppercase tracking-[0.26em] text-purple-300">
                Official AI Studio
              </div>

              <h1 className="mt-6 max-w-4xl text-4xl font-bold leading-tight md:text-6xl">
                Chat, image editing, aur video generation ek hi workspace me.
              </h1>

              <p className="mt-5 max-w-2xl text-base leading-7 text-neutral-400 md:text-lg">
                Existing Mayant AI visual style ko preserve karke studio-style
                interface banaya gaya hai jahan official OpenAI chat, image
                generation/editing, aur video jobs same flow me kaam karte hain.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab(CHAT_TAB)}
                  className="rounded-full bg-purple-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-purple-500"
                >
                  Open chat
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab(IMAGE_TAB)}
                  className="rounded-full border border-neutral-700 px-5 py-3 text-sm font-semibold text-white transition hover:border-purple-500"
                >
                  Edit images
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab(VIDEO_TAB)}
                  className="rounded-full border border-neutral-700 px-5 py-3 text-sm font-semibold text-white transition hover:border-purple-500"
                >
                  Create videos
                </button>
              </div>

              <div className="mt-8 rounded-3xl border border-neutral-800 bg-black/40 p-5">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <div className="text-xs uppercase tracking-[0.22em] text-neutral-500">
                      Session
                    </div>
                    <div className="mt-2 text-lg font-semibold text-white">
                      {token ? "Authenticated" : "Login required"}
                    </div>
                    <p className="mt-2 text-sm text-neutral-400">
                      AI requests ke liye live API key server par configured honi chahiye.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    {token ? (
                      <button
                        type="button"
                        onClick={() => setActiveTab(CHAT_TAB)}
                        className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-neutral-200"
                      >
                        Continue
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => navigate("/login")}
                          className="rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-neutral-200"
                        >
                          Login
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate("/register")}
                          className="rounded-full border border-neutral-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-purple-500"
                        >
                          Register
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid gap-4">
              <StatCard
                eyebrow="Chat"
                title="OpenAI text streaming"
                text="Assistant responses token-by-token render hoti hain for a real-time feel."
              />
              <StatCard
                eyebrow="Images"
                title="Generate or edit uploads"
                text="Prompt se new visuals banao ya uploaded image ko mask ke saath refine karo."
              />
              <StatCard
                eyebrow="Video"
                title="Async render monitoring"
                text="Video create/edit jobs queue, progress, and final MP4 preview workflow ke saath integrated hain."
              />
            </div>
          </section>

          <section className="mt-10">
            <div className="flex flex-wrap gap-3">
              <TabButton
                active={activeTab === CHAT_TAB}
                label="AI Chat"
                onClick={() => setActiveTab(CHAT_TAB)}
              />
              <TabButton
                active={activeTab === IMAGE_TAB}
                label="Images"
                onClick={() => setActiveTab(IMAGE_TAB)}
              />
              <TabButton
                active={activeTab === VIDEO_TAB}
                label="Videos"
                onClick={() => setActiveTab(VIDEO_TAB)}
              />
            </div>

            <div className="mt-8">
              {activeTab === CHAT_TAB ? renderChatTab() : null}
              {activeTab === IMAGE_TAB ? renderImageTab() : null}
              {activeTab === VIDEO_TAB ? renderVideoTab() : null}
            </div>
          </section>
        </main>

        <Footer />
      </div>
    </div>
  );
}

export default AIStudio;
