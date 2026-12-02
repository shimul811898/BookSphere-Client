"use client";
import React, { useState } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import { compressImageFileToDataUrl } from "@/lib/image-upload";

const PRESETS = {
  avatar: { maxWidth: 400, maxHeight: 400, quality: 0.82 },
  cover: { maxWidth: 700, maxHeight: 950, quality: 0.82 },
};

export default function ImagePickerField({
  label = "Image",
  value = "",
  onChange,
  preset = "cover",
  previewShape = "cover",
  urlPlaceholder = "https://example.com/image.jpg",
}) {
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const isGalleryData = typeof value === "string" && value.startsWith("data:");
  const compressOpts = PRESETS[preset] || PRESETS.cover;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setError("");
    setProcessing(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file, compressOpts);
      onChange(dataUrl);
    } catch (err) {
      setError(err?.message || "Failed to load image.");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold text-slate-700">{label}</label>

      <div className="flex flex-wrap items-center gap-3">
        {/* Live Preview */}
        {value ? (
          <div className="relative shrink-0">
            <img
              src={value}
              alt="Preview"
              className={`object-cover border border-slate-200 bg-slate-100 shadow-xs ${
                previewShape === "circle"
                  ? "w-16 h-16 rounded-full"
                  : "w-14 h-20 rounded-xl"
              }`}
            />
            <button
              type="button"
              onClick={() => {
                setError("");
                onChange("");
              }}
              title="Remove image"
              className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center shadow cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        ) : (
          <div
            className={`border border-dashed border-slate-300 bg-slate-50 text-slate-400 flex items-center justify-center shrink-0 ${
              previewShape === "circle"
                ? "w-16 h-16 rounded-full"
                : "w-14 h-20 rounded-xl"
            }`}
          >
            <ImageIcon className="w-5 h-5" />
          </div>
        )}

        {/* Gallery Upload + Optional URL */}
        <div className="flex-1 min-w-[180px] space-y-2">
          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-700 font-bold text-xs transition cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{processing ? "Processing..." : "Choose from Gallery"}</span>
            <input
              type="file"
              accept="image/*"
              disabled={processing}
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          <input
            type="text"
            value={isGalleryData ? "" : value}
            onChange={(e) => {
              setError("");
              onChange(e.target.value);
            }}
            placeholder={
              isGalleryData
                ? "Gallery image selected (paste URL to replace)"
                : urlPlaceholder
            }
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 text-xs text-slate-800"
          />
        </div>
      </div>

      {error && <p className="text-[11px] font-semibold text-red-600">{error}</p>}
    </div>
  );
}
