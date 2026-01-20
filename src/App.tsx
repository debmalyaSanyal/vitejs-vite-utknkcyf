import React, { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Client } from "@gradio/client";

// Example high-quality garment images (Replace with your own URLs)
const CLOTHES = [
  { id: 1, name: "Casual Denim", url: "https://raw.githubusercontent.com/yisol/IDM-VTON/main/example/cloth/00001_00.jpg" },
  { id: 2, name: "Formal Shirt", url: "https://raw.githubusercontent.com/yisol/IDM-VTON/main/example/cloth/04655_00.jpg" },
];

export default function VirtualTryOn() {
  const webcamRef = useRef<Webcam>(null);
  const [selectedCloth, setSelectedCloth] = useState(CLOTHES[0]);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const runAI = useCallback(async () => {
    if (!webcamRef.current) return;
    setLoading(true);

    try {
      const screenshot = webcamRef.current.getScreenshot();
      if (!screenshot) throw new Error("Camera failed");

      // 1. Connect to the High-Quality IDM-VTON Engine (Free)
      const client = await Client.connect("yisol/IDM-VTON");
      
      // 2. Convert Base64 screenshot to Blob for the API
      const response = await fetch(screenshot);
      const blob = await response.blob();

      // 3. Send to AI
      const result = await client.predict("/process", {
        dict: { background: blob, layers: [], composite: null },
        garm_img: selectedCloth.url,
        garment_des: "clothing item",
        is_checked: true,
        is_checked_crop: false,
        denoise_steps: 30,
        seed: 42,
      });

      // @ts-ignore - Gradio output structure
      setResultImage(result.data[0].url);
    } catch (err) {
      console.error("Try-on error:", err);
      alert("AI Processing failed. Try again!");
    } finally {
      setLoading(false);
    }
  }, [selectedCloth]);

  return (
    <div className="min-h-screen bg-black text-white p-8 font-sans">
      <div className="max-w-5xl mx-auto">
        <header className="mb-10 text-center">
          <h1 className="text-5xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-500">
            AI MIRROR PRO
          </h1>
          <p className="text-gray-400">High-Fidelity Virtual Try-On • 2026 Edition</p>
        </header>

        <div className="grid md:grid-cols-2 gap-8 items-start">
          {/* CAMERA SECTION */}
          <div className="space-y-6">
            <div className="relative rounded-2xl border-2 border-gray-800 bg-gray-900 overflow-hidden">
              <Webcam
                ref={webcamRef}
                audio={false}
                screenshotFormat="image/jpeg"
                className="w-full h-auto mirror-mode"
              />
              <div className="absolute top-4 left-4 bg-red-600 px-3 py-1 rounded text-xs font-bold animate-pulse">
                LIVE CAMERA
              </div>
            </div>

            <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800">
              <h3 className="mb-4 font-bold text-gray-400 uppercase text-xs tracking-widest">Select Garment</h3>
              <div className="flex gap-4">
                {CLOTHES.map((cloth) => (
                  <button
                    key={cloth.id}
                    onClick={() => setSelectedCloth(cloth)}
                    className={`w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                      selectedCloth.id === cloth.id ? 'border-orange-500 scale-110' : 'border-transparent'
                    }`}
                  >
                    <img src={cloth.url} className="w-full h-full object-cover" alt={cloth.name} />
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={runAI}
              disabled={loading}
              className="w-full py-5 bg-gradient-to-r from-orange-500 to-red-600 rounded-2xl font-black text-xl hover:shadow-[0_0_20px_rgba(249,115,22,0.4)] disabled:opacity-50 transition-all"
            >
              {loading ? "PROCESSING..." : "GENERATE LOOK"}
            </button>
          </div>

          {/* RESULT SECTION */}
          <div className="h-full">
            <div className="relative aspect-[3/4] rounded-2xl border-2 border-dashed border-gray-700 bg-gray-900/50 flex flex-col items-center justify-center overflow-hidden">
              {resultImage ? (
                <img src={resultImage} className="w-full h-full object-cover animate-fade-in" alt="Result" />
              ) : (
                <div className="text-center p-10">
                  <div className="text-5xl opacity-20 mb-4">🧥</div>
                  <p className="text-gray-600 font-medium">Your new look will appear here</p>
                </div>
              )}
              {loading && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center backdrop-blur-sm">
                  <div className="text-center">
                    <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-orange-500 font-bold">STITCHING FABRIC...</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}