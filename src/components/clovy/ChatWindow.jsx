"use client";

import React, { useState, useRef, useEffect } from "react";
import ChatBubble from "./ChatBubble";
import ChatInput from "./ChatInput";
import SuggestedPrompts from "./SuggestedPrompts";
import LoadingBubble from "./LoadingBubble";
import { askClovy } from "@/services/clovy";
import { useToast } from "@/context/ToastContext";

export default function ChatWindow() {
  const toast = useToast();
  const [messages, setMessages] = useState([]);
  const [prompt, setPrompt] = useState("");
  const [file, setFile] = useState(null);
  const [isThinking, setIsThinking] = useState(false);
  const [lastRequest, setLastRequest] = useState(null);

  const messagesEndRef = useRef(null);
  const AI_SERVICE_URL = process.env.NEXT_PUBLIC_BRAIN2_API;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isThinking]);

  const getCurrentTimestamp = () => {
    return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const handleSend = async (overridePrompt, overrideFile) => {
    const textToSend = overridePrompt !== undefined ? overridePrompt : prompt;
    const fileToSend = overrideFile !== undefined ? overrideFile : file;

    if (!textToSend.trim() && !fileToSend) {
      return;
    }

    const promptText = textToSend.trim();
    const attachedFile = fileToSend;

    // Save for Regenerate action
    setLastRequest({ prompt: promptText, file: attachedFile });

    const userMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: promptText,
      file: attachedFile ? { name: attachedFile.name, type: attachedFile.type } : null,
      timestamp: getCurrentTimestamp(),
    };

    // Append user message immediately
    setMessages((prev) => [...prev, userMessage]);
    setPrompt("");
    setFile(null);
    setIsThinking(true);

    try {
      const formData = new FormData();
      formData.append("prompt", promptText);
      if (attachedFile) {
        formData.append("file", attachedFile);
      }

      const data = await askClovy(formData);

      if (data.success && data.response) {
        const assistantMessage = {
          id: `ai-${Date.now()}`,
          sender: "assistant",
          text: data.response,
          timestamp: getCurrentTimestamp(),
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        const errorMessage = {
          id: `err-${Date.now()}`,
          sender: "assistant",
          text: data.error || "Sorry, I couldn't process your request. Please try again.",
          isError: true,
          timestamp: getCurrentTimestamp(),
        };
        setMessages((prev) => [...prev, errorMessage]);
      }
    } catch (err) {
      console.error("Clovy AI request error:", err);
      const errorMessage = {
        id: `err-${Date.now()}`,
        sender: "assistant",
        text: `Unable to connect to Clovy AI service. Please verify backend service at ${AI_SERVICE_URL} and try again.`,
        isError: true,
        timestamp: getCurrentTimestamp(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleRegenerate = () => {
    if (lastRequest) {
      handleSend(lastRequest.prompt, lastRequest.file);
    } else {
      toast.error("No previous message to regenerate");
    }
  };

  const handleSelectPrompt = (selectedText) => {
    setPrompt(selectedText);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] max-w-5xl mx-auto w-full bg-neutral-50/50 rounded-2xl shadow-xs border border-neutral-100 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 bg-white border-b border-neutral-100 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-primary-600 text-white flex items-center justify-center text-xl shadow-xs">
            🌱
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-extrabold text-neutral-900 tracking-tight">
                Clovy AI
              </h1>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-200 uppercase tracking-wider">
                Intelligent Companion
              </span>
            </div>
            <p className="text-xs text-neutral-400 font-medium">
              Your Intelligent Agricultural Companion
            </p>
          </div>
        </div>
      </div>

      {/* Conversation Scrollable Feed */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-4">
        {messages.length === 0 ? (
          <SuggestedPrompts onSelectPrompt={handleSelectPrompt} disabled={isThinking} />
        ) : (
          messages.map((msg) => (
            <ChatBubble key={msg.id} message={msg} onRegenerate={handleRegenerate} />
          ))
        )}

        {isThinking && <LoadingBubble />}

        <div ref={messagesEndRef} />
      </div>

      {/* Sticky Bottom Input Bar */}
      <ChatInput
        prompt={prompt}
        setPrompt={setPrompt}
        file={file}
        setFile={setFile}
        onSend={() => handleSend()}
        disabled={isThinking}
      />
    </div>
  );
}
