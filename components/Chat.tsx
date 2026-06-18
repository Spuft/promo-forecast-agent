"use client";

import { useAgent } from "@agentbase-sdk/react";
import { useState } from "react";

export default function Chat() {
  const [input, setInput] = useState("");
  const { messages, send, stop, clear, isRunning, error, session } = useAgent({
    api: "/api/agent",
    system: "You are a helpful AI assistant. Be concise and friendly.",
    mode: "fast",
    onError: (error) => {
      console.error("Agent error:", error);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isRunning) return;

    send(input);
    setInput("");
  };

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto p-4">
      {/* Header */}
      <div className="mb-4 p-4 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Agentbase Chat
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {session ? (
                <span>Session: {session.substring(0, 8)}...</span>
              ) : (
                <span>No active session</span>
              )}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={clear}
              disabled={messages.length === 0}
              className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              Clear
            </button>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <div className="text-red-700 dark:text-red-400 font-semibold">
            Error
          </div>
          <div className="text-red-600 dark:text-red-300">{error.message}</div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 dark:text-gray-400 mt-8">
            <p className="text-lg mb-4">Start a conversation!</p>
            <p className="text-sm">
              Try asking: &quot;What can you help me with?&quot;
            </p>
          </div>
        )}

        {messages.map((message, msgIndex) => (
          <div
            key={msgIndex}
            className={`flex ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`rounded-lg px-4 py-3 max-w-[80%] ${
                message.role === "user"
                  ? "bg-blue-500 text-white"
                  : "bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-700 shadow-sm"
              }`}
            >
              {/* Role Badge */}
              <div className="text-xs font-semibold mb-1 opacity-70">
                {message.role === "user" ? "You" : "Assistant"}
              </div>

              {/* Message Content */}
              <div className="space-y-2">
                {message.content.map((item, index) => (
                  <div key={index}>
                    {item.type === "text" && (
                      <div className="whitespace-pre-wrap">{item.text}</div>
                    )}
                    {item.type === "thinking" && (
                      <div className="text-sm italic opacity-70 border-l-2 border-gray-400 dark:border-gray-600 pl-2 my-1">
                        💭 {item.text}
                      </div>
                    )}
                    {item.type === "tool_use" && (
                      <div className="text-sm bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded p-2 my-1">
                        <div className="font-semibold text-blue-700 dark:text-blue-400">
                          🔧 Tool Use:
                        </div>
                        <pre className="text-blue-600 dark:text-blue-300 text-xs mt-1 overflow-x-auto">
                          {item.text}
                        </pre>
                      </div>
                    )}
                    {item.type === "tool_response" && (
                      <div className="text-sm bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded p-2 my-1">
                        <div className="font-semibold text-green-700 dark:text-green-400">
                          ✅ Tool Result:
                        </div>
                        <pre className="text-green-600 dark:text-green-300 text-xs mt-1 overflow-x-auto">
                          {item.text}
                        </pre>
                      </div>
                    )}
                    {item.type === "transfer" && (
                      <div className="text-sm bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded p-2 my-1">
                        <div className="font-semibold text-purple-700 dark:text-purple-400">
                          🔄 Transferred to: {item.agent}
                        </div>
                        {item.context && (
                          <div className="text-purple-600 dark:text-purple-300 text-xs mt-1">
                            {item.context}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Timestamp */}
              <div className="text-xs mt-2 opacity-50">
                {message.createdAt.toLocaleTimeString()}
              </div>
            </div>
          </div>
        ))}

        {isRunning && (
          <div className="flex justify-start">
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg px-4 py-2 shadow-sm">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.1s]"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleSubmit}
        className="flex gap-2 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          disabled={isRunning}
        />
        {isRunning ? (
          <button
            type="button"
            onClick={stop}
            className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            Stop
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim()}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            Send
          </button>
        )}
      </form>
    </div>
  );
}
