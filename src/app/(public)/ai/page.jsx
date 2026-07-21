import React from "react";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";

export default function AIAssistantPage() {
  return (
    <div className="py-12 px-4 max-w-4xl mx-auto w-full sm:px-6 lg:px-8 flex-1 flex flex-col gap-6">
      <div className="border-b border-neutral-100 pb-6">
        <h1 className="text-3xl font-extrabold text-neutral-900 tracking-tight flex items-center gap-2">
          AI Assistant
          <span className="text-xs bg-emerald-500 text-white px-2 py-0.5 rounded-full font-bold uppercase tracking-wider animate-pulse">
            Beta
          </span>
        </h1>
        <p className="text-neutral-500 text-sm mt-1">
          Ask our intelligent assistant about soil conditions, crop pricing trends, and market advice.
        </p>
      </div>

      <Card className="flex-1 min-h-[400px] flex flex-col justify-between p-6">
        {/* Chat History Placeholder */}
        <div className="flex-1 flex flex-col gap-4 overflow-y-auto pr-2 mb-6">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
              AI
            </div>
            <div className="bg-neutral-50 rounded-2xl rounded-tl-none p-3.5 max-w-lg text-sm text-neutral-800">
              Hello! I am your Harvesta AI Assistant. You can ask me anything about crop pricing, farming recommendations, or how to set up your marketplace shop.
            </div>
          </div>
          
          <div className="flex items-start gap-3 justify-end">
            <div className="bg-primary-50 text-primary-900 rounded-2xl rounded-tr-none p-3.5 max-w-lg text-sm">
              What is the current market price trend for Organic Strawberries?
            </div>
            <div className="w-8 h-8 rounded-full bg-neutral-200 text-neutral-700 flex items-center justify-center font-bold text-xs">
              ME
            </div>
          </div>

          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs">
              AI
            </div>
            <div className="bg-neutral-50 rounded-2xl rounded-tl-none p-3.5 max-w-lg text-sm text-neutral-800 flex flex-col gap-2">
              <p>Organic Strawberries are seeing a strong 8% price increase this week due to rising demand and limited early-season harvest.</p>
              <p className="font-semibold text-xs text-emerald-700">Recommended action: List strawberry yields soon to capture premium prices.</p>
            </div>
          </div>
        </div>

        {/* Chat Input Placeholder */}
        <div className="flex gap-3 border-t border-neutral-100 pt-4">
          <Input placeholder="Ask about soil, crops, or marketplace setup..." className="flex-1" />
          <Button variant="primary" className="self-end h-[46px]">Send</Button>
        </div>
      </Card>
    </div>
  );
}
