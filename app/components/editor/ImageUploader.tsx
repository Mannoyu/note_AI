// app/components/editor/ImageUploader.tsx
"use client";

import { useState, useRef } from "react";
import { IconUpload, IconFileImage, IconX, IconImage } from "../icons";
import { ImageItem } from "@/app/lib/types";

export default function ImageUploader({
  images,
  onAdd,
  onRemove,
  ocrBusy,
}: {
  images: ImageItem[];
  onAdd: (img: ImageItem) => void;
  onRemove: (id: string) => void;
  ocrBusy?: Set<string>;
}) {
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function handleFiles(files: FileList) {
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        onAdd({
          id: crypto.randomUUID(),
          name: file.name,
          ocrText: "",
          dataUrl: (e.target?.result as string) || "",
        });
      };
      reader.readAsDataURL(file);
    });
  }

  return (
    <div>
      <div className="label-nb flex items-center gap-1.5 mb-1.5">
        <IconImage /> ATTACHMENTS
      </div>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => { e.preventDefault(); setDragOver(false); handleFiles(e.dataTransfer.files); }}
        onClick={() => inputRef.current?.click()}
        className={`border-2 border-dashed p-5 text-center cursor-pointer transition-colors ${
          dragOver ? "border-neon" : "border-border bg-input hover:border-neon"
        }`}
      >
        <div className="flex justify-center mb-1"><IconUpload className="text-text-muted" /></div>
        <div className="text-sm text-text-dim font-medium">DROP FILES HERE OR CLICK</div>
        <div className="text-xs text-text-muted mt-0.5 font-mono">PNG / JPG / WebP → OCR</div>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          className="hidden"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
      </div>

      {images.length > 0 && (
        <div className="flex gap-2 flex-wrap mt-2">
          {images.map((img) => {
            const isOcrBusy = ocrBusy?.has(img.id);
            const hasOcr = img.ocrText && !img.ocrText.startsWith("OCR");
            return (
              <div
                key={img.id}
                className={`relative w-[60px] h-[60px] border-2 bg-elevated flex items-center justify-center group ${
                  isOcrBusy ? "border-neon animate-pulse" : hasOcr ? "border-neon" : "border-border"
                }`}
                title={img.ocrText || (isOcrBusy ? "识别中..." : "未识别")}
              >
                {img.dataUrl ? (
                  <img src={img.dataUrl} alt={img.name} className="w-full h-full object-cover" />
                ) : (
                  <IconFileImage className="text-text-muted" size={22} />
                )}
                {isOcrBusy && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <span className="font-mono text-[10px] text-neon animate-pulse">OCR</span>
                  </div>
                )}
                {hasOcr && (
                  <div className="absolute bottom-0 left-0 right-0 bg-neon text-black font-mono text-[8px] text-center leading-none py-0.5">
                    ✓
                  </div>
                )}
                <button
                  onClick={(e) => { e.stopPropagation(); onRemove(img.id); }}
                  className="absolute top-0 right-0 w-5 h-5 bg-root border-l border-b border-border text-text-dim flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer hover:bg-[#ff1744] hover:text-white hover:border-[#ff1744]"
                >
                  <IconX size={12} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
