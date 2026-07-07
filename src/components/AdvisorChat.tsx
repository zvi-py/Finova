/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { 
  Bot, 
  Send, 
  Volume2, 
  VolumeX, 
  User as UserIcon, 
  RotateCcw,
  RefreshCw
} from "lucide-react";
import { ChatMessage } from "../types";

interface AdvisorChatProps {
  chatHistory: ChatMessage[];
  onSendMessage: (message: string) => Promise<string>;
  onClearHistory: () => void;
  triggerVoiceSpeech: (text: string) => void;
  isSpeaking: boolean;
  stopVoiceSpeech: () => void;
}

export default function AdvisorChat({
  chatHistory,
  onSendMessage,
  onClearHistory,
  triggerVoiceSpeech,
  isSpeaking,
  stopVoiceSpeech
}: AdvisorChatProps) {
  const [userInput, setUserInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom whenever history increments
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, isLoading]);

  // Recommended smart inquiry prompts
  const suggestionQueries = [
    "Is my shopping spend lowkey draining me?",
    "Rate my financial vibe check score.",
    "Can I afford business travel or holiday packages next month?",
    "Write a 3-month side-hustle compounding blueprint.",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isLoading) return;

    const message = userInput;
    setUserInput("");
    setIsLoading(true);

    await onSendMessage(message);
    setIsLoading(false);
  };

  const handleSuggestionClick = async (query: string) => {
    if (isLoading) return;
    setIsLoading(true);
    await onSendMessage(query);
    setIsLoading(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-260px)] lg:h-[calc(100vh-220px)] min-h-[450px] lg:min-h-[550px] font-sans animate-fade-in">
      
      {/* Left Column: Smart suggestion cards & advisory guidelines */}
      <div className="glass-light p-5 rounded-[2rem] border-white/50 lg:col-span-1 flex flex-col justify-between hidden lg:flex shadow-md">
        <div className="space-y-4">
          <div className="flex items-center gap-1.5 text-[#1c1311] font-bold text-xs uppercase tracking-wider font-mono">
            Inquiry Templates
          </div>
          <p className="text-xs text-[#7a605c] leading-relaxed">
            Click any query below. Finova will analyze your transactions ledger, health metrics, and budgets dynamically.
          </p>

          <div className="space-y-2 pt-2">
            {suggestionQueries.map((query, idx) => (
              <button
                key={idx}
                onClick={() => handleSuggestionClick(query)}
                disabled={isLoading}
                className="w-full text-left p-3.5 rounded-2xl bg-white/45 hover:bg-[#ede0d4]/40 border border-white/80 hover:border-[#ddb892]/40 transition-all text-xs text-[#3a221f] leading-relaxed cursor-pointer disabled:opacity-50"
              >
                {query} ↦
              </button>
            ))}
          </div>
        </div>

        {/* Advisor Details */}
        <div className="pt-4 border-t border-neutral-900/5 space-y-3">
          <div className="flex items-center justify-between text-[11px] text-[#7a605c] font-mono">
            <span>Advisor: Finova v2.0</span>
            <span className="text-[#2e6151] font-bold uppercase">ONLINE</span>
          </div>
          <p className="text-[10px] text-[#7a605c] leading-relaxed">
            Finova processes custom context windows injected directly from your transaction category ledgers and saving progress sheets.
          </p>
          <button
            onClick={onClearHistory}
            className="w-full py-2 rounded-full text-[10px] font-mono text-rose-500 hover:text-white border border-rose-500/20 hover:bg-rose-500 transition-all font-semibold cursor-pointer"
          >
            Clear Conversation Logs
          </button>
        </div>
      </div>
      
      {/* Right Column: Chat layout */}
      <div className="pop-card-3d-static bg-white lg:col-span-3 flex flex-col justify-between overflow-hidden relative">
        
        {/* Chat upper bar header */}
        <div className="px-5 py-4 border-b border-white bg-white/30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#e16e4a]/10 text-[#e16e4a] border border-[#e16e4a]/15 flex items-center justify-center">
              <Bot size={18} />
            </div>
            <div>
              <h3 className="text-xs font-bold text-[#1c1311]">Finova AI Fin-Bestie</h3>
              <span className="text-[10px] text-[#e16e4a] font-mono tracking-wide flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#e16e4a] animate-pulse" /> Gemini Natural Intelligence (Live & Bussin)
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isSpeaking && (
              <button 
                onClick={stopVoiceSpeech}
                className="text-xs bg-[#e16e4a] text-white px-3 py-1 rounded-full font-mono flex items-center gap-1 text-[10px] font-bold cursor-pointer"
                title="Mute playback"
              >
                <VolumeX size={12} /> MUTE
              </button>
            )}
            <button
              onClick={onClearHistory}
              title="Reset Chat"
              className="lg:hidden p-2 text-[#7a605c] hover:text-[#1c1311] hover:bg-white/40 rounded-full transition cursor-pointer"
            >
              <RotateCcw size={14} />
            </button>
          </div>
        </div>

        {/* Chat bubble stream area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          
          {chatHistory.length === 0 && (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-sm mx-auto py-12">
              <div className="w-12 h-12 rounded-full bg-[#f39e76]/10 flex items-center justify-center text-[#e16e4a] mb-3 border border-[#e16e4a]/10 animate-pulse">
                <Bot size={24} />
              </div>
              <h4 className="text-sm font-bold text-[#1f1b1a]">Meet your Personal Fintech Copilot</h4>
              <p className="text-xs text-[#7a605c] mt-2 leading-relaxed">
                “I can analyze your monthly card flows, forecast budget spill risks, simulate compound SIP trajectories, and suggest savings blueprints.”
              </p>
            </div>
          )}

          {chatHistory.map((msg) => {
            const isModel = msg.role === "model";
            return (
              <div
                key={msg.id}
                className={`flex gap-3 max-w-[85%] ${isModel ? "mr-auto" : "ml-auto flex-row-reverse"}`}
              >
                {/* Icon marker */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center border shrink-0 text-xs ${
                  isModel 
                    ? "bg-[#1c1311] text-[#f7efe9] border-white/5" 
                    : "bg-[#e16e4a] text-white border-white/10"
                }`}>
                  {isModel ? <Bot size={13} /> : <UserIcon size={13} />}
                </div>

                {/* Bubble Container */}
                <div className={`p-4 rounded-2xl text-xs leading-relaxed space-y-2 border ${
                  isModel
                    ? "bg-white/70 border-[#ddb892]/20 text-[#3a221f]"
                    : "bg-[#1c1311] border-transparent text-[#ede0d4]"
                }`}>
                  
                  {/* TTS Action for Model replies */}
                  {isModel && (
                    <div className="flex justify-between items-center pb-2 border-b border-neutral-905/5 mb-1">
                      <span className="text-[9px] text-[#e16e4a] font-mono tracking-wider flex items-center gap-0.5">ADVISOR STATEMENT</span>
                      <button
                        onClick={() => triggerVoiceSpeech(msg.content)}
                        id={`speech-btn-${msg.id}`}
                        className="p-1 rounded-full bg-white text-[#cbd5e1] hover:text-[#e16e4a] border border-neutral-900/5 transition cursor-pointer"
                        title="Synthesize and Speak Text"
                      >
                        <Volume2 size={11} className={isSpeaking ? "text-[#e16e4a] animate-pulse" : "text-[#7a605c]"} />
                      </button>
                    </div>
                  )}

                  <p className="whitespace-pre-wrap font-sans leading-relaxed break-words">{msg.content}</p>
                </div>
              </div>
            );
          })}

          {/* Typing indicator */}
          {isLoading && (
            <div className="flex gap-3 max-w-[40%] mr-auto">
              <div className="w-8 h-8 rounded-full bg-[#1c1311] text-[#f7efe9] flex items-center justify-center text-xs shrink-0">
                <Bot size={13} />
              </div>
              <div className="p-4 rounded-2xl bg-white/80 border border-[#ddb892]/20 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#e16e4a] animate-bounce [animation-delay:-0.3s]" />
                <span className="w-2 h-2 rounded-full bg-[#e16e4a] animate-bounce [animation-delay:-0.15s]" />
                <span className="w-2 h-2 rounded-full bg-[#e16e4a] animate-bounce" />
              </div>
            </div>
          )}

          <div ref={scrollRef} />
        </div>

        {/* Dynamic horizontal suggestions list */}
        <div className="px-4 py-2.5 border-t border-[#ddb892]/15 bg-[#ede0d4]/15 flex items-center gap-2 overflow-x-auto no-scrollbar select-none">
          <span className="text-[9px] font-mono text-[#e16e4a] shrink-0 uppercase tracking-widest font-extrabold">Quick Prompts:</span>
          {suggestionQueries.map((query, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSuggestionClick(query)}
              disabled={isLoading}
              className="shrink-0 text-left px-3.5 py-1.5 rounded-full bg-white/70 hover:bg-[#ede0d4]/50 border border-[#ddb892]/20 hover:border-[#ddb892]/50 transition-all text-[10px] text-[#3a221f] cursor-pointer disabled:opacity-50 font-sans shadow-xs"
            >
              {query}
            </button>
          ))}
        </div>

        {/* Input area */}
        <form onSubmit={handleSubmit} className="p-4 border-t border-white bg-white/20 flex gap-2">
          <input
            type="text"
            required
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            disabled={isLoading}
            placeholder={isLoading ? "Please wait, model reasoning..." : "Ask Finova (e.g., 'Will I save ₹50,000 by Diwali?')"}
            className="w-full text-xs px-4 py-3 rounded-full bg-white/80 border border-[#ddb892]/30 text-[#1a1210] placeholder-[#7a605c]/60 focus:outline-none focus:border-[#e16e4a]/50 font-sans shadow-inner"
          />
          <button
            type="submit"
            disabled={isLoading || !userInput.trim()}
            id="chat-send-btn"
            className="px-5 bg-[#1c1311] text-white rounded-full hover:bg-neutral-800 disabled:opacity-40 transition shrink-0 flex items-center justify-center cursor-pointer"
          >
            {isLoading ? <RefreshCw className="animate-spin text-white" size={14} /> : <Send size={13} className="text-white" />}
          </button>
        </form>

      </div>

    </div>
  );
}
