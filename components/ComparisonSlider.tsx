"use client";

import React from "react";
import {
  ReactCompareSlider,
  ReactCompareSliderImage,
} from "react-compare-slider";
import { motion } from "framer-motion";
import { Download, Maximize2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ComparisonSliderProps {
  beforeImage: string;
  afterImage: string;
  onDownload?: () => void;
  className?: string;
}

export default function ComparisonSlider({
  beforeImage,
  afterImage,
  onDownload,
  className,
}: ComparisonSliderProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      className={cn("relative rounded-2xl overflow-hidden glass", className)}
    >
      <div className="relative max-w-md mx-auto">
        <div className="relative aspect-square">
          <ReactCompareSlider
            itemOne={
              <ReactCompareSliderImage
                src={beforeImage}
                alt="Original"
                style={{ objectFit: "cover" }}
              />
            }
            itemTwo={
              <ReactCompareSliderImage
                src={afterImage}
                alt="Dehazed"
                style={{ objectFit: "cover" }}
              />
            }
            style={{
              height: "100%",
              width: "100%",
              "--divider-color": "rgba(147, 51, 234, 0.8)",
              "--divider-width": "3px",
            } as React.CSSProperties}
            position={50}
            handle={
              <div className="flex items-center justify-center w-12 h-12 bg-purple-500 rounded-full shadow-lg shadow-purple-500/50">
                <div className="flex gap-1">
                  <div className="w-0.5 h-6 bg-white rounded-full" />
                  <div className="w-0.5 h-6 bg-white rounded-full" />
                </div>
              </div>
            }
          />
        </div>
        
        <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full glass text-sm font-medium text-white">
          Before
        </div>
        
        <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full glass text-sm font-medium text-white">
          After
        </div>
        
        {onDownload && (
          <button
            onClick={onDownload}
            className="absolute bottom-4 right-4 p-3 rounded-full glass glass-hover group"
          >
            <Download className="h-5 w-5 text-white group-hover:scale-110 transition-transform" />
          </button>
        )}
      </div>
    </motion.div>
  );
}