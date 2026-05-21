import React, { useState } from 'react';
import axios from 'axios';
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function ImageComponent() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultImage, setResultImage] = useState(null);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    setLoading(true);
    setResultImage(null);

    try {
      const res = await axios.post('http://localhost:5000/api/image', { prompt });
      if (res.data?.success) {
        // server will return { image: <base64/dataUrl> }
        setResultImage(res.data.image);
      } else {
        setResultImage(null);
      }
    } catch (err) {
      setResultImage(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-black text-white min-h-screen">
      <Navbar />

      <div className="max-w-4xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold text-purple-500">AI Image Generator</h1>
        <p className="text-gray-400 mt-2">Prompt likho aur image backend se generate hogi.</p>

        <form onSubmit={handleGenerate} className="mt-8 bg-neutral-900 border border-neutral-800 rounded-xl p-5">
          <label className="block text-sm text-gray-300 mb-2">Image Prompt</label>
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., A futuristic city at sunset, ultra detailed"
            className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-purple-500"
          />

          <button
            type="submit"
            disabled={loading}
            className="mt-4 bg-purple-600 hover:bg-purple-700 disabled:opacity-60 text-white px-6 py-3 rounded-lg font-semibold transition"
          >
            {loading ? 'Generating...' : 'Generate Image'}
          </button>
        </form>

        <div className="mt-8">
          {resultImage ? (
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4">
              <img
                src={resultImage}
                alt="Generated"
                className="w-full rounded-lg"
              />
            </div>
          ) : (
            <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-8 text-gray-400 text-center">
              Image yahan show hogi.
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}

