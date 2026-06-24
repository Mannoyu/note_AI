// app/components/editor/ImageUploader.tsx
"use client";

import Image from "next/image";
import { useRef, useState } from "react";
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

  function handleFiles(files: FileList | File[]) {
    Array.from(files)
      .filter((file) => file.type.startsWith("image/"))
      .forEach((file) => {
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
      <div className="label-nb mb-1.5 flex items-center gap-1.5">
        <IconImage /> ATTACHMENTS
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={`cursor-pointer border-2 border-dashed p-5 text-center transition-colors ${
          dragOver ? "border-neon" : "border-border bg-input hover:border-neon"
        }`}
      >
        <div className="mb-1 flex justify-center">
          <IconUpload className="text-text-muted" />
        </div>
        <div className="text-sm font-medium text-text-dim">DROP FILES HERE OR CLICK</div>
        <div className="mt-0.5 font-mono text-xs text-text-muted">PNG / JPG / WebP -&gt; OCR</div>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files) {
              handleFiles(e.target.files);
              e.target.value = "";
            }
          }}
        />
      </div>

      {images.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {images.map((img) => {
            const isOcrBusy = ocrBusy?.has(img.id);
            const hasOcr = img.ocrText && !img.ocrText.startsWith("OCR");

            return (
              <div
                key={img.id}
                className={`group relative flex h-[60px] w-[60px] items-center justify-center border-2 bg-elevated ${
                  isOcrBusy ? "animate-pulse border-neon" : hasOcr ? "border-neon" : "border-border"
                }`}
                title={img.ocrText || (isOcrBusy ? "识别中..." : "未识别")}
              >
                {img.dataUrl ? (
                  <Image
                    src={img.dataUrl}
                    alt={img.name}
                    fill
                    unoptimized
                    sizes="60px"
                    className="object-cover"
                  />
                ) : (
                  <IconFileImage className="text-text-muted" size={22} />
                )}

                {isOcrBusy && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                    <span className="animate-pulse font-mono text-[10px] text-neon">OCR</span>
                  </div>
                )}

                {hasOcr && (
                  <div className="absolute right-0 bottom-0 left-0 bg-neon py-0.5 text-center font-mono text-[8px] leading-none text-black">
                    OK
                  </div>
                )}

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemove(img.id);
                  }}
                  className="absolute top-0 right-0 flex h-5 w-5 items-center justify-center border-b border-l border-border bg-root text-text-dim opacity-0 transition-opacity hover:border-[#ff1744] hover:bg-[#ff1744] hover:text-white group-hover:opacity-100"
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
