"use client";
import clsx from "clsx";
import React, { useRef, useState } from "react";
import { Plus, Sparkles, UploadCloud } from "lucide-react";

type UploadAreaProps = {
  onFiles: (files: FileList | File[], method: "drop" | "pick") => void;
  onSample?: () => void;
  compact?: boolean;
  t: (key: string) => string;
};

export default function UploadArea({ onFiles, onSample, compact, t }: UploadAreaProps) {
  const [isDragging, setIsDragging] = useState(false);
  // dragenter/dragleave fire for every child element; count them so the
  // highlight doesn't flicker while the pointer crosses the icon or text.
  const depth = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);

  const dragHandlers = {
    onDragEnter: (e: React.DragEvent) => {
      e.preventDefault();
      depth.current += 1;
      setIsDragging(true);
    },
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "copy";
    },
    onDragLeave: (e: React.DragEvent) => {
      e.preventDefault();
      depth.current = Math.max(0, depth.current - 1);
      if (depth.current === 0) setIsDragging(false);
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      depth.current = 0;
      setIsDragging(false);
      if (e.dataTransfer.files?.length) onFiles(e.dataTransfer.files, "drop");
    },
  };

  const input = (
    <input
      ref={inputRef}
      type="file"
      accept=".svg,image/svg+xml"
      multiple
      className="sr-only"
      id="svg-upload-input"
      onChange={(e) => {
        if (e.target.files?.length) onFiles(e.target.files, "pick");
        e.target.value = "";
      }}
    />
  );

  if (compact) {
    return (
      <div
        {...dragHandlers}
        className={clsx(
          "flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-dashed px-4 py-3 transition-colors",
          isDragging ? "border-blue-500 bg-blue-50" : "border-gray-300 bg-white"
        )}
      >
        {input}
        <p className="text-sm text-gray-500">
          {isDragging ? t("drop_release") : t("drop_more")}
        </p>
        <label htmlFor="svg-upload-input" className="btn btn-secondary btn-sm cursor-pointer">
          <Plus size={14} aria-hidden />
          {t("add_files")}
        </label>
      </div>
    );
  }

  return (
    <div
      {...dragHandlers}
      className={clsx(
        "relative overflow-hidden rounded-[var(--radius-card)] border-[1.5px] border-dashed transition-all duration-200",
        isDragging
          ? "scale-[1.005] border-blue-500 bg-blue-50/70 shadow-[0_0_0_4px_rgb(36_89_220/0.08)]"
          : "border-gray-300 bg-white hover:border-gray-400"
      )}
    >
      {input}
      <label
        htmlFor="svg-upload-input"
        className="flex min-h-[300px] lg:min-h-[360px] cursor-pointer flex-col items-center justify-center gap-4 px-6 pb-16 pt-12 text-center"
      >
        <span
          className={clsx(
            "flex h-14 w-14 items-center justify-center rounded-2xl border transition-all duration-200",
            isDragging
              ? "-translate-y-1 border-blue-200 bg-white text-blue-600"
              : "border-gray-200 bg-gray-50 text-gray-700"
          )}
        >
          <UploadCloud size={24} strokeWidth={1.6} aria-hidden />
        </span>
        <span className="space-y-1.5">
          <span className="block text-lg font-semibold tracking-tight text-gray-900">
            {isDragging ? t("drop_release") : t("drop_title")}
          </span>
          <span className="block text-sm text-gray-500">
            {t("drop_sub_1")}{" "}
            <span className="font-medium text-gray-900 underline decoration-gray-300 underline-offset-4">
              {t("drop_browse")}
            </span>
            {" · "}
            {t("drop_paste")} <kbd className="kbd">{isMac ? "⌘" : "Ctrl"}</kbd>{" "}
            <kbd className="kbd">V</kbd>
          </span>
        </span>
        <span className="text-xs text-gray-400">{t("drop_privacy")}</span>
      </label>
      {onSample && (
        <div className="absolute inset-x-0 bottom-0 flex justify-center pb-4">
          <button
            type="button"
            className="btn btn-ghost btn-sm text-gray-500"
            onClick={onSample}
          >
            <Sparkles size={13} aria-hidden />
            {t("try_sample")}
          </button>
        </div>
      )}
    </div>
  );
}
