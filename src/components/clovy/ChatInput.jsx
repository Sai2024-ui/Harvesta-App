"use client";

import React, { useState, useRef } from "react";
import UploadPreview from "./UploadPreview";
import { useToast } from "@/context/ToastContext";

const SUPPORTED_EXTENSIONS = ["jpg", "jpeg", "png", "pdf"];
const SUPPORTED_MIME_TYPES = ["image/jpeg", "image/jpg", "image/png", "application/pdf"];

export default function ChatInput({ prompt, setPrompt, file, setFile, onSend, disabled }) {
  const toast = useToast();
  const fileInputRef = useRef(null);
  const textareaRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const validateAndSetFile = (selectedFile) => {
    if (!selectedFile) return;

    const ext = selectedFile.name.split(".").pop().toLowerCase();
    const isMimeValid = SUPPORTED_MIME_TYPES.includes(selectedFile.type);
    const isExtValid = SUPPORTED_EXTENSIONS.includes(ext);

    if (!isMimeValid && !isExtValid) {
      toast.error("Supported files are JPG, JPEG, PNG, PDF");
      return;
    }

    setFile(selectedFile);
  };

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    validateAndSetFile(selected);
    // Reset file input value so selecting the same file triggers onChange again
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!disabled && (prompt.trim() || file)) {
        onSend();
      }
    }
  };

  // Drag and Drop handlers
  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const droppedFiles = e.dataTransfer?.files;
    if (droppedFiles && droppedFiles.length > 0) {
      validateAndSetFile(droppedFiles[0]);
    }
  };

  const isSendDisabled = disabled || (!prompt.trim() && !file);

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`relative sticky bottom-0 bg-white border-t border-neutral-100 p-3 sm:p-4 transition-all duration-200 ${
        isDragging ? "bg-emerald-50/80 ring-2 ring-emerald-500 border-emerald-500" : ""
      }`}
    >
      {isDragging && (
        <div className="absolute inset-0 bg-emerald-500/10 backdrop-blur-xs flex items-center justify-center font-bold text-xs text-emerald-800 z-20 pointer-events-none rounded-xl border-2 border-dashed border-emerald-500">
          🌱 Drop your image or PDF here to attach
        </div>
      )}

      <div className="max-w-4xl mx-auto flex flex-col gap-2">
        {/* Attached file preview */}
        {file && <UploadPreview file={file} onRemove={() => setFile(null)} />}

        {/* Input box container */}
        <div className="flex items-end gap-2 bg-neutral-50/80 border border-neutral-200/90 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100 rounded-2xl p-2 transition-all shadow-2xs">
          {/* File Upload Button */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.pdf"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={disabled}
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 rounded-xl text-neutral-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
            title="Attach image or PDF (JPG, PNG, PDF)"
          >
            {/* Paperclip Icon */}
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
            </svg>
          </button>

          {/* Large Prompt Textarea */}
          <textarea
            ref={textareaRef}
            rows={1}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Clovy about crops, disease detection, soil reports, or market pricing..."
            disabled={disabled}
            className="flex-1 bg-transparent border-0 focus:outline-none focus:ring-0 text-sm text-neutral-800 placeholder-neutral-400 resize-none max-h-32 py-2 px-1 leading-relaxed"
          />

          {/* Send Button */}
          <button
            type="button"
            disabled={isSendDisabled}
            onClick={onSend}
            className="p-2.5 rounded-xl bg-gradient-to-tr from-emerald-600 to-primary-600 hover:from-emerald-700 hover:to-primary-700 text-white font-bold text-xs shadow-md disabled:opacity-40 disabled:hover:from-emerald-600 disabled:hover:to-primary-600 transition-all duration-150 cursor-pointer disabled:cursor-not-allowed shrink-0"
            title="Send message (Enter)"
          >
            {/* Paper Airplane Send Icon */}
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>

        <div className="flex items-center justify-between text-[11px] text-neutral-400 px-2 font-medium">
          <span>Shift + Enter for new line • Enter to send</span>
          <span>Supports JPG, JPEG, PNG, PDF</span>
        </div>
      </div>
    </div>
  );
}
