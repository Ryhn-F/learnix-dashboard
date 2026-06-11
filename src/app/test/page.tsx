"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Upload,
  Image as ImageIcon,
  FileText,
  Loader2,
  Copy,
  Check,
  X,
  Sparkles,
  Eye,
  Code,
  AlertCircle,
} from "lucide-react";

interface OcrResult {
  success: boolean;
  data?: {
    fullText: string;
    textBlocks: Array<{
      text: string;
      boundingBox: Array<{ x: number; y: number }>;
    }>;
    fullTextAnnotation: unknown;
    rawResponse: unknown;
  };
  error?: string;
  message?: string;
  details?: unknown;
}

export default function TestPage() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [ocrResult, setOcrResult] = useState<OcrResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<"text" | "json">("text");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please select an image file");
      return;
    }

    setFileName(file.name);
    setOcrResult(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      setSelectedImage(e.target?.result as string);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleSubmit = async () => {
    if (!selectedImage) return;

    setIsLoading(true);
    setOcrResult(null);

    try {
      const response = await fetch("/api/ocr-test", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          image: selectedImage,
          languageHints: ["en", "id"], // English and Indonesian
        }),
      });

      const result: OcrResult = await response.json();
      setOcrResult(result);
    } catch (error) {
      setOcrResult({
        success: false,
        error: "Network error",
        message:
          error instanceof Error ? error.message : "Failed to connect to API",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const clearImage = () => {
    setSelectedImage(null);
    setFileName("");
    setOcrResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Animated background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl animate-pulse" />
        <div
          className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "1s" }}
        />
        <div
          className="absolute top-1/2 left-1/2 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl animate-pulse"
          style={{ animationDelay: "2s" }}
        />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-full text-blue-400 text-sm mb-6">
            <Sparkles className="w-4 h-4" />
            <span>Google Vision OCR Test</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Extract Text from Images
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Upload an image and let Google Vision AI extract all text content.
            Supports multiple languages and handwriting.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
          {/* Upload Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 h-full">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <ImageIcon className="w-5 h-5 text-blue-400" />
                </div>
                <h2 className="text-xl font-semibold text-white">
                  Upload Image
                </h2>
              </div>

              {/* Drop Zone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`
                  relative border-2 border-dashed rounded-xl transition-all duration-300 cursor-pointer
                  ${
                    isDragging
                      ? "border-blue-500 bg-blue-500/10"
                      : selectedImage
                      ? "border-slate-600 bg-slate-800/30"
                      : "border-slate-600 hover:border-blue-500/50 hover:bg-slate-800/30"
                  }
                  ${selectedImage ? "p-4" : "p-8"}
                `}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleInputChange}
                  className="hidden"
                />

                <AnimatePresence mode="wait">
                  {selectedImage ? (
                    <motion.div
                      key="preview"
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="relative"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={selectedImage}
                        alt="Selected"
                        className="w-full h-64 object-contain rounded-lg"
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          clearImage();
                        }}
                        className="absolute top-2 right-2 p-2 bg-red-500/80 hover:bg-red-500 text-white rounded-lg transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <div className="mt-3 flex items-center gap-2 text-slate-400 text-sm">
                        <FileText className="w-4 h-4" />
                        <span className="truncate">{fileName}</span>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="upload"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="text-center"
                    >
                      <div className="inline-flex p-4 bg-slate-800/50 rounded-full mb-4">
                        <Upload className="w-8 h-8 text-slate-400" />
                      </div>
                      <p className="text-white font-medium mb-2">
                        Drop your image here or click to browse
                      </p>
                      <p className="text-slate-500 text-sm">
                        Supports PNG, JPG, JPEG, GIF, WEBP
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Submit Button */}
              <motion.button
                onClick={handleSubmit}
                disabled={!selectedImage || isLoading}
                whileHover={{ scale: selectedImage && !isLoading ? 1.02 : 1 }}
                whileTap={{ scale: selectedImage && !isLoading ? 0.98 : 1 }}
                className={`
                  w-full mt-6 py-3 px-6 rounded-xl font-medium flex items-center justify-center gap-2 transition-all
                  ${
                    selectedImage && !isLoading
                      ? "bg-linear-to-r from-blue-600 to-cyan-600 text-white hover:shadow-lg hover:shadow-blue-500/25"
                      : "bg-slate-700 text-slate-400 cursor-not-allowed"
                  }
                `}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span>Extract Text</span>
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>

          {/* Results Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6 h-full">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-500/10 rounded-lg">
                    <FileText className="w-5 h-5 text-purple-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">Result</h2>
                </div>

                {ocrResult?.success && (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setViewMode("text")}
                      className={`p-2 rounded-lg transition-colors ${
                        viewMode === "text"
                          ? "bg-blue-500/20 text-blue-400"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setViewMode("json")}
                      className={`p-2 rounded-lg transition-colors ${
                        viewMode === "json"
                          ? "bg-blue-500/20 text-blue-400"
                          : "text-slate-400 hover:text-white"
                      }`}
                    >
                      <Code className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div
                className="relative bg-slate-800/50 rounded-xl p-4 min-h-[400px] max-h-[500px] overflow-auto"
                style={{ scrollbarGutter: "stable" }}
              >
                <AnimatePresence mode="wait">
                  {isLoading ? (
                    <motion.div
                      key="loading"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 flex flex-col items-center justify-center"
                    >
                      <div className="relative">
                        <div className="w-16 h-16 border-4 border-blue-500/20 rounded-full" />
                        <div className="absolute inset-0 w-16 h-16 border-4 border-t-blue-500 rounded-full animate-spin" />
                      </div>
                      <p className="text-slate-400 mt-4">
                        Analyzing image with Google Vision AI...
                      </p>
                    </motion.div>
                  ) : ocrResult ? (
                    <motion.div
                      key="result"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                    >
                      {ocrResult.success ? (
                        <>
                          {viewMode === "text" ? (
                            <div className="space-y-4">
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-green-400 flex items-center gap-1">
                                  <Check className="w-4 h-4" />
                                  Text extracted successfully
                                </span>
                                <button
                                  onClick={() =>
                                    copyToClipboard(
                                      ocrResult.data?.fullText || ""
                                    )
                                  }
                                  className="flex items-center gap-1 text-sm text-slate-400 hover:text-white transition-colors"
                                >
                                  {copied ? (
                                    <Check className="w-4 h-4 text-green-400" />
                                  ) : (
                                    <Copy className="w-4 h-4" />
                                  )}
                                  <span>{copied ? "Copied!" : "Copy"}</span>
                                </button>
                              </div>
                              <div className="prose prose-invert max-w-none">
                                <pre className="whitespace-pre-wrap text-slate-300 text-sm leading-relaxed font-mono bg-slate-900/50 p-4 rounded-lg">
                                  {ocrResult.data?.fullText ||
                                    "No text detected in the image."}
                                </pre>
                              </div>
                              {ocrResult.data?.textBlocks &&
                                ocrResult.data.textBlocks.length > 0 && (
                                  <div className="mt-4 pt-4 border-t border-slate-700">
                                    <p className="text-sm text-slate-400 mb-2">
                                      Detected{" "}
                                      {ocrResult.data.textBlocks.length} text
                                      blocks
                                    </p>
                                  </div>
                                )}
                            </div>
                          ) : (
                            <div className="space-y-4">
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-blue-400">
                                  Raw JSON Response
                                </span>
                                <button
                                  onClick={() =>
                                    copyToClipboard(
                                      JSON.stringify(ocrResult, null, 2)
                                    )
                                  }
                                  className="flex items-center gap-1 text-sm text-slate-400 hover:text-white transition-colors"
                                >
                                  {copied ? (
                                    <Check className="w-4 h-4 text-green-400" />
                                  ) : (
                                    <Copy className="w-4 h-4" />
                                  )}
                                  <span>{copied ? "Copied!" : "Copy"}</span>
                                </button>
                              </div>
                              <pre className="text-xs text-slate-300 overflow-auto font-mono bg-slate-900/50 p-4 rounded-lg">
                                {JSON.stringify(ocrResult, null, 2)}
                              </pre>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="flex flex-col items-center justify-center h-full min-h-[300px]">
                          <div className="p-4 bg-red-500/10 rounded-full mb-4">
                            <AlertCircle className="w-8 h-8 text-red-400" />
                          </div>
                          <h3 className="text-lg font-medium text-white mb-2">
                            Error
                          </h3>
                          <p className="text-slate-400 text-center mb-4">
                            {ocrResult.message || ocrResult.error}
                          </p>
                          {ocrResult.details && (
                            <pre className="text-xs text-slate-500 bg-slate-900/50 p-4 rounded-lg overflow-auto max-w-full">
                              {JSON.stringify(
                                ocrResult.details as Record<string, unknown>,
                                null,
                                2
                              )}
                            </pre>
                          )}
                        </div>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-col items-center justify-center h-full min-h-[300px] text-center"
                    >
                      <div className="p-4 bg-slate-700/30 rounded-full mb-4">
                        <FileText className="w-8 h-8 text-slate-500" />
                      </div>
                      <h3 className="text-lg font-medium text-slate-400 mb-2">
                        No results yet
                      </h3>
                      <p className="text-slate-500 text-sm max-w-xs">
                        Upload an image and click &quot;Extract Text&quot; to
                        see the OCR results here
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>

        {/* API Info Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8 max-w-7xl mx-auto"
        >
          <div className="bg-slate-900/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-white mb-4">
              API Endpoint Information
            </h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-medium text-slate-400 mb-2">
                  Endpoint
                </h4>
                <code className="text-blue-400 bg-slate-800/50 px-3 py-2 rounded-lg block">
                  POST /api/ocr-test
                </code>
              </div>
              <div>
                <h4 className="text-sm font-medium text-slate-400 mb-2">
                  Request Body (JSON)
                </h4>
                <pre className="text-sm text-slate-300 bg-slate-800/50 p-3 rounded-lg overflow-auto">
                  {`{
  "image": "base64-encoded-image",
  "languageHints": ["en", "id"]
}`}
                </pre>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
