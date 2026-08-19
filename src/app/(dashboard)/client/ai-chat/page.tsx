import React from "react";

export default function ClientAIChatPage() {
  return (
    <div className="space-y-6 h-[calc(100vh-10rem)] flex flex-col">
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">AI Fitness Chatbot</h1>
        <p className="text-zinc-500 dark:text-zinc-400">Trợ lý sức khỏe 24/7. Hỏi đáp dinh dưỡng, cách tập luyện hoặc quét calo qua ảnh.</p>
      </div>

      <div className="flex-1 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col overflow-hidden">
        {/* Chat area */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          <div className="flex gap-3 items-start">
            <div className="w-8 h-8 rounded-full bg-zinc-900 text-white flex items-center justify-center text-xs">AI</div>
            <div className="bg-zinc-100 dark:bg-zinc-800 rounded-lg p-3 max-w-[80%] text-sm text-zinc-900 dark:text-zinc-50">
              Xin chào! Tôi có thể giúp gì cho mục tiêu thể hình của bạn hôm nay? Bạn có thể hỏi tôi cách tập Squat đúng tư thế hoặc chụp ảnh bữa ăn để tôi tính calo nhé!
            </div>
          </div>
        </div>

        {/* Input box */}
        <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 flex gap-2">
          <input
            type="text"
            className="flex-1 px-4 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-transparent"
            placeholder="Hỏi AI..."
          />
          <button className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 rounded-lg font-medium">
            Gửi
          </button>
        </div>
      </div>
    </div>
  );
}
