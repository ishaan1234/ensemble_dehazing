"use client";

import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, Image as ImageIcon, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface ImageUploadProps {
  onImageSelect: (file: File) => void;
  className?: string;
}

export default function ImageUpload({ onImageSelect, className }: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (file) {
        setFileName(file.name);
        const reader = new FileReader();
        reader.onload = () => {
          setPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
        onImageSelect(file);
      }
    },
    [onImageSelect]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".tiff", ".bmp"],
    },
    multiple: false,
  });

  const clearImage = () => {
    setPreview(null);
    setFileName("");
  };

  return (
    <div className={cn("w-full", className)}>
      <AnimatePresence mode="wait">
        {!preview ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
          >
            <div
              {...getRootProps()}
              className={cn(
                "relative overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer",
                "glass hover:bg-white/10",
                isDragActive
                  ? "border-purple-500 bg-purple-500/10"
                  : "border-white/20 hover:border-white/40"
              )}
            >
              <input {...getInputProps()} />
              <div className="p-12 text-center">
                <motion.div
                  animate={{ y: isDragActive ? -5 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Upload className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                </motion.div>
                <p className="text-lg font-medium text-white mb-2">
                  {isDragActive
                    ? "Drop your satellite image here"
                    : "Drag & drop satellite image"}
                </p>
                <p className="text-sm text-gray-400">
                  or click to browse • PNG, JPG, TIFF up to 50MB
                </p>
              </div>
              <div className="absolute inset-0 -z-10">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 to-pink-500/20 opacity-0 transition-opacity duration-300 hover:opacity-100" />
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="relative rounded-2xl overflow-hidden glass"
          >
            <div className="relative aspect-video">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt="Preview"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <button
                onClick={clearImage}
                className="absolute top-4 right-4 p-2 rounded-full bg-red-500/80 hover:bg-red-500 transition-colors"
              >
                <X className="h-5 w-5 text-white" />
              </button>
              <div className="absolute bottom-4 left-4 flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-white/80" />
                <p className="text-white/80 text-sm font-medium truncate max-w-xs">
                  {fileName}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}