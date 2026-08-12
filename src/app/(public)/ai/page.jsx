"use client";

import React from "react";
import ChatWindow from "@/components/clovy/ChatWindow";

export default function ClovyAIPublicPage() {
  return (
    <div className="py-6 px-2 sm:px-4 max-w-7xl mx-auto w-full flex-1 flex flex-col">
      <ChatWindow />
    </div>
  );
}
