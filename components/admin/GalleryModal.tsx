"use client";

import React, { useState, useEffect } from "react";
import { X, Image as ImageIcon, CheckCircle } from "lucide-react";
import { AdminGalleryItem } from "@/lib/admin-data";

import { ImageUploadDropzone } from "@/components/admin/ImageUploadDropzone";

interface GalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: Omit<AdminGalleryItem, "id">) => void;
  initialGalleryItem?: AdminGalleryItem | null;
}

export function GalleryModal({
  isOpen,
  onClose,
  onSave,
  initialGalleryItem,
}: GalleryModalProps) {
  const [src, setSrc] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFormError(null);
      setSrc(initialGalleryItem?.src || "");
    }, 0);
    return () => clearTimeout(timer);
  }, [initialGalleryItem, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!src.trim()) {
      setFormError("Please upload a photo or select an image for this gallery item.");
      return;
    }

    const fallbackTitle =
      initialGalleryItem?.title?.trim() || "Sundarban Gallery Photo";

    onSave({
      src: src.trim(),
      alt: initialGalleryItem?.alt?.trim() || fallbackTitle,
      title: fallbackTitle,
      location: initialGalleryItem?.location || "Sundarban Tiger Reserve",
      column: initialGalleryItem?.column || "col3",
      category: initialGalleryItem?.category || "Wildlife",
      order: Number(initialGalleryItem?.order) || 1,
      status: initialGalleryItem?.status || "Active",
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white border border-slate-200 rounded-[4px] shadow-2xl w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-[3px]">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                {initialGalleryItem ? "Edit Gallery Photo" : "Add Photo to Gallery"}
              </h3>
              <p className="text-xs text-slate-500">
                Upload a photo to display in the website gallery
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-[3px] text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 text-xs">
          {formError && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded font-medium flex items-center justify-between">
              <span>{formError}</span>
              <button
                type="button"
                onClick={() => setFormError(null)}
                className="text-rose-500 hover:text-rose-700 font-bold ml-2"
              >
                ✕
              </button>
            </div>
          )}

          <div>
            <ImageUploadDropzone
              value={src}
              onChange={(newVal) => {
                setSrc(newVal);
                if (formError) setFormError(null);
              }}
              label="Upload Photo *"
              helperText="Upload your JPG, PNG, or WebP photo"
              folder="gallery"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-slate-300 text-slate-700 font-bold hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded bg-emerald-700 hover:bg-emerald-800 text-white font-bold transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle className="w-4 h-4" />
              <span>{initialGalleryItem ? "Update Photo" : "Add to Gallery"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
