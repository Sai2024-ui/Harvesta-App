"use client";

import React, { useRef } from "react";

export default function AIUploader({ file, setFile, disabled }) {
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleRemove = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const isPdf = file?.type === "application/pdf" || file?.name.toLowerCase().endsWith(".pdf");

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-neutral-700">
        Upload File <span className="text-neutral-400 font-normal">(Optional - Images, PDF)</span>
      </label>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*,.pdf,application/pdf"
        disabled={disabled}
        className="hidden"
        id="clovy-file-upload"
      />

      {!file ? (
        <label
          htmlFor="clovy-file-upload"
          className={`flex items-center justify-center gap-3 px-4 py-4 border-2 border-dashed rounded-xl cursor-pointer transition-all ${
            disabled
              ? "bg-neutral-50 border-neutral-200 text-neutral-400 cursor-not-allowed"
              : "border-primary-200 bg-primary-50/40 hover:bg-primary-50 hover:border-primary-400 text-primary-700"
          }`}
        >
          <div className="p-2 rounded-lg bg-primary-100/70 text-primary-600">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
            </svg>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-1 text-sm">
            <span className="font-semibold text-primary-800">Click to upload document or photo</span>
            <span className="text-neutral-500 text-xs">(JPEG, PNG, WEBP, or PDF up to 10MB)</span>
          </div>
        </label>
      ) : (
        <div className="flex items-center justify-between p-3.5 bg-neutral-50 border border-neutral-200 rounded-xl shadow-2xs">
          <div className="flex items-center gap-3 min-w-0">
            <div className={`p-2.5 rounded-lg shrink-0 ${isPdf ? "bg-red-100 text-red-600" : "bg-emerald-100 text-emerald-600"}`}>
              {isPdf ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-neutral-800 truncate" title={file.name}>
                {file.name}
              </p>
              <p className="text-xs text-neutral-500">
                {formatFileSize(file.size)} • {isPdf ? "PDF Document" : "Image Attachment"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRemove}
            disabled={disabled}
            className="p-1.5 ml-2 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Remove attachment"
            aria-label="Remove attachment"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      )}
    </div>
  );
}
