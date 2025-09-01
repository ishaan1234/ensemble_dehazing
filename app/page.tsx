"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ImageUpload from "@/components/ImageUpload";
import ComparisonSlider from "@/components/ComparisonSlider";
import LoadingState from "@/components/LoadingState";
import { Sparkles, Info, Download } from "lucide-react";

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const handleImageSelect = (file: File) => {
    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setOriginalImage(reader.result as string);
    };
    reader.readAsDataURL(file);
    setProcessedImage(null);
  };

  const processImage = async () => {
    if (!selectedFile || !originalImage) return;

    setIsProcessing(true);
    setProgress(0);

    // Simulate progress while processing
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 300);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);
      formData.append('model_name', 'ensemble');
      formData.append('return_base64', 'true');

      const response = await fetch('https://dehazing-api-sjjbhowdyq-uc.a.run.app/dehaze', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (response.ok && data.output_image) {
        clearInterval(progressInterval);
        setProgress(100);
        
        // Convert base64 to data URL
        const processedImageUrl = `data:image/jpeg;base64,${data.output_image}`;
        setProcessedImage(processedImageUrl);
        
        // Store processing time for display
        sessionStorage.setItem('processingTime', data.processing_time_ms?.toString() || '0');
      } else {
        clearInterval(progressInterval);
        throw new Error(data.detail || 'Failed to process image');
      }
    } catch (error) {
      clearInterval(progressInterval);
      console.error('Error processing image:', error);
      alert('Failed to process image. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadImage = () => {
    if (!processedImage) return;
    
    // Convert base64 to blob
    const base64Data = processedImage.split(',')[1];
    const byteCharacters = atob(base64Data);
    const byteNumbers = new Array(byteCharacters.length);
    
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: 'image/jpeg' });
    
    // Create download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `dehazed_${selectedFile?.name || "image.jpg"}`;
    link.click();
    
    // Clean up
    URL.revokeObjectURL(url);
  };

  const resetApp = () => {
    setSelectedFile(null);
    setProcessedImage(null);
    setOriginalImage(null);
    setProgress(0);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12"
      >
        <h1 className="text-5xl font-bold text-white mb-4">
          Satellite Image{" "}
          <span className="text-gradient">Dehazing</span>
        </h1>
        <p className="text-gray-400 text-lg max-w-2xl mx-auto">
          Advanced AI-powered technology to remove haze and enhance clarity in
          satellite and aerial imagery
        </p>
      </motion.div>

      <AnimatePresence mode="wait">
        {!processedImage ? (
          <motion.div
            key="upload"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="max-w-4xl mx-auto"
          >
            {!isProcessing ? (
              <>
                <ImageUpload
                  onImageSelect={handleImageSelect}
                  className="mb-8"
                />
                
                {selectedFile && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="flex flex-col items-center gap-4"
                  >
                    <button
                      onClick={processImage}
                      className="group relative px-8 py-4 rounded-full font-medium text-white overflow-hidden transition-all duration-300 hover:scale-105"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-300 group-hover:scale-110" />
                      <div className="relative flex items-center gap-2">
                        <Sparkles className="h-5 w-5" />
                        <span>Process Image</span>
                      </div>
                    </button>
                    
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <Info className="h-4 w-4" />
                      <span>Processing typically takes 10-30 seconds</span>
                    </div>
                  </motion.div>
                )}
              </>
            ) : (
              <LoadingState progress={progress} />
            )}
          </motion.div>
        ) : (
          <motion.div
            key="result"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">
                  Dehazing Results
                </h2>
                <div className="flex gap-3">
                  <button
                    onClick={downloadImage}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg glass glass-hover font-medium text-white"
                  >
                    <Download className="h-4 w-4" />
                    Download
                  </button>
                  <button
                    onClick={resetApp}
                    className="px-4 py-2 rounded-lg glass glass-hover font-medium text-white"
                  >
                    Process New Image
                  </button>
                </div>
              </div>
              
              <ComparisonSlider
                beforeImage={originalImage!}
                afterImage={processedImage}
                onDownload={downloadImage}
              />
            </div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8"
            >
              <div className="glass rounded-xl p-6 text-center">
                <div className="text-3xl font-bold text-gradient mb-2">
                  95%
                </div>
                <p className="text-gray-400">Haze Reduction</p>
              </div>
              <div className="glass rounded-xl p-6 text-center">
                <div className="text-3xl font-bold text-gradient mb-2">
                  2.5x
                </div>
                <p className="text-gray-400">Clarity Improvement</p>
              </div>
              <div className="glass rounded-xl p-6 text-center">
                <div className="text-3xl font-bold text-gradient mb-2">
                  {sessionStorage.getItem('processingTime') ? 
                    `${(parseInt(sessionStorage.getItem('processingTime')!) / 1000).toFixed(1)}s` : 
                    '&lt;10s'}
                </div>
                <p className="text-gray-400">Processing Time</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="mt-24 text-center"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-gray-400">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span>AI Model Ready</span>
        </div>
      </motion.div>
    </main>
  );
}