"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import ImageUpload from "@/components/ImageUpload";
import LoadingState from "@/components/LoadingState";
import { Settings, Code, Zap, BarChart3, Download, AlertCircle } from "lucide-react";
import Link from "next/link";


export default function DevMode() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [apiUrl, setApiUrl] = useState("https://dehazing-api-sjjbhowdyq-uc.a.run.app");
  const [selectedModel, setSelectedModel] = useState("ensemble");
  const [compareMode, setCompareMode] = useState(false);
  const [results, setResults] = useState<{
    type: string;
    data: {
      output_image?: string;
      model_used?: string;
      processing_time_ms?: number;
      comparison_image?: string;
      results?: Record<string, { processing_time_ms?: number }>;
    };
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [apiHealth, setApiHealth] = useState<{
    status: string;
    available_models?: string[];
  } | null>(null);

  const models = [
    { value: "ensemble", label: "Ensemble (Best Quality)" },
    { value: "transunet", label: "TransUNet" },
    { value: "transunet_cbam", label: "TransUNet + CBAM" },
    { value: "transunet_channel_attention", label: "TransUNet + Channel Attention" },
    { value: "pix2pix_unet", label: "Pix2Pix U-Net" },
  ];

  const handleImageSelect = (file: File) => {
    setSelectedFile(file);
    setResults(null);
    setError(null);
  };

  const checkHealth = async () => {
    try {
      const response = await fetch(`${apiUrl}/health`);
      const data = await response.json();
      setApiHealth(data);
      setError(null);
    } catch {
      setError("Failed to connect to API");
      setApiHealth(null);
    }
  };

  const processImage = async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    setError(null);
    setResults(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("return_base64", "true");

      if (compareMode) {
        const response = await fetch(`${apiUrl}/dehaze/compare`, {
          method: "POST",
          body: formData,
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.detail || "Comparison failed");
        
        setResults({
          type: "comparison",
          data: data,
        });
      } else {
        formData.append("model_name", selectedModel);
        const response = await fetch(`${apiUrl}/dehaze`, {
          method: "POST",
          body: formData,
        });

        const data = await response.json();
        if (!response.ok) throw new Error(data.detail || "Processing failed");
        
        setResults({
          type: "single",
          data: data,
        });
      }
    } catch (err) {
      setError((err as Error).message || "An error occurred");
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadResult = (base64Data: string, filename: string) => {
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: "image/jpeg" });
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Code className="h-8 w-8 text-purple-500" />
            <h1 className="text-4xl font-bold text-white">
              Dev Mode
            </h1>
          </div>
          <Link
            href="/"
            className="px-4 py-2 rounded-lg glass glass-hover font-medium text-white"
          >
            Back to Main
          </Link>
        </div>
        <p className="text-gray-400 text-lg">
          Advanced testing interface for model comparison and API configuration
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 space-y-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="glass rounded-xl p-6"
          >
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Settings className="h-5 w-5" />
              API Configuration
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  API Endpoint
                </label>
                <input
                  type="text"
                  value={apiUrl}
                  onChange={(e) => setApiUrl(e.target.value)}
                  className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-purple-500"
                  placeholder="https://api.example.com"
                />
              </div>
              
              <button
                onClick={checkHealth}
                className="w-full px-4 py-2 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 font-medium transition-colors flex items-center justify-center gap-2"
              >
                <Zap className="h-4 w-4" />
                Check Health
              </button>
              
              {apiHealth && (
                <div className="p-3 rounded-lg bg-green-500/20 text-green-300 text-sm">
                  <p className="font-medium">✓ API Status: {apiHealth.status}</p>
                  <p className="text-xs mt-1">Models: {apiHealth.available_models?.length || 0}</p>
                </div>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="glass rounded-xl p-6"
          >
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Model Selection
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={compareMode}
                    onChange={(e) => setCompareMode(e.target.checked)}
                    className="w-4 h-4 text-purple-500 bg-white/10 border-white/20 rounded focus:ring-purple-500"
                  />
                  <span className="text-white">Compare All Models</span>
                </label>
              </div>
              
              {!compareMode && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Select Model
                  </label>
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:border-purple-500"
                  >
                    {models.map((model) => (
                      <option key={model.value} value={model.value}>
                        {model.label}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <ImageUpload
              onImageSelect={handleImageSelect}
              className="mb-6"
            />
            
            {selectedFile && !isProcessing && !results && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-center"
              >
                <button
                  onClick={processImage}
                  className="px-8 py-4 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium hover:scale-105 transition-transform"
                >
                  {compareMode ? "Compare Models" : "Process Image"}
                </button>
              </motion.div>
            )}
            
            {isProcessing && <LoadingState message="Processing image..." />}
            
            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-4 rounded-lg bg-red-500/20 border border-red-500/30 text-red-300 flex items-center gap-2"
              >
                <AlertCircle className="h-5 w-5" />
                {error}
              </motion.div>
            )}
            
            {results && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {results.type === "single" ? (
                  <div className="glass rounded-xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold text-white">
                        {results.data.model_used}
                      </h3>
                      <button
                        onClick={() => downloadResult(results.data.output_image || '', `dehazed_${selectedModel}.jpg`)}
                        className="flex items-center gap-2 px-4 py-2 rounded-lg glass glass-hover text-white"
                      >
                        <Download className="h-4 w-4" />
                        Download
                      </button>
                    </div>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`data:image/jpeg;base64,${results.data.output_image}`}
                      alt="Dehazed"
                      className="w-full rounded-lg"
                    />
                    <div className="mt-4 grid grid-cols-2 gap-4">
                      <div className="text-center p-3 rounded-lg bg-white/5">
                        <p className="text-2xl font-bold text-gradient">
                          {results.data.processing_time_ms ? `${results.data.processing_time_ms.toFixed(0)}ms` : 'N/A'}
                        </p>
                        <p className="text-sm text-gray-400">Processing Time</p>
                      </div>
                      <div className="text-center p-3 rounded-lg bg-white/5">
                        <p className="text-2xl font-bold text-gradient">
                          {results.data.processing_time_ms ? `${(results.data.processing_time_ms / 1000).toFixed(2)}s` : 'N/A'}
                        </p>
                        <p className="text-sm text-gray-400">Total Time</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="glass rounded-xl p-6">
                      <h3 className="text-xl font-bold text-white mb-4">
                        Model Comparison Grid
                      </h3>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`data:image/jpeg;base64,${results.data.comparison_image}`}
                        alt="Model Comparison"
                        className="w-full rounded-lg"
                      />
                      <button
                        onClick={() => downloadResult(results.data.comparison_image || '', "model_comparison.jpg")}
                        className="mt-4 flex items-center gap-2 px-4 py-2 rounded-lg glass glass-hover text-white mx-auto"
                      >
                        <Download className="h-4 w-4" />
                        Download Comparison
                      </button>
                    </div>
                    
                    <div className="glass rounded-xl p-6">
                      <h3 className="text-xl font-bold text-white mb-4">
                        Performance Metrics
                      </h3>
                      <div className="space-y-3">
                        {Object.entries(results.data.results || {}).map(([model, data]) => {
                          const modelData = data as { processing_time_ms?: number };
                          return (
                            <div key={model} className="flex items-center justify-between p-3 rounded-lg bg-white/5">
                              <span className="text-white font-medium">{model}</span>
                              <span className="text-purple-400">
                                {modelData?.processing_time_ms ? `${modelData.processing_time_ms.toFixed(0)}ms` : 'N/A'}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                      <div className="mt-4 text-center p-3 rounded-lg bg-purple-500/20">
                        <p className="text-sm text-gray-300">Total Processing Time</p>
                        <p className="text-2xl font-bold text-gradient">
                          {results.data.processing_time_ms ? `${results.data.processing_time_ms.toFixed(0)}ms` : 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </motion.div>
        </div>
      </div>
    </main>
  );
}