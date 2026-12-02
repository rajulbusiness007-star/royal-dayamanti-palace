import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUp, Globe, MessageSquare, Sparkles, X, Zap } from 'lucide-react';
import { useHotel } from '../context/HotelContext';

interface ChatSource {
  uri: string;
  title: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  modelUsed?: string;
  sources?: ChatSource[];
}

export const ConciergeChatWidget: React.FC = () => {
  const { data, currentPath } = useHotel();
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<'standard' | 'search' | 'fast'>('standard');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: `Welcome to ${data.brand.hotelName}. I am your digital hospitality concierge. Ask me about our suites, dining venues, spa rituals, or switch to Live Web Search for real-time local travel & weather updates.`,
    },
  ]);

  const threadEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const sendMessage = async (textOverride?: string) => {
    const promptText = (textOverride ?? input).trim();
    if (!promptText || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: promptText,
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!textOverride) setInput('');
    setError(null);
    setLoading(true);

    try {
      const apiMessages = nextHistory
        .filter((m) => m.id !== 'welcome')
        .map((m) => ({ role: m.role, text: m.text }));

      const res = await fetch('/api/ai/concierge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          mode,
          pageContext: currentPath,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Unable to reach concierge service.');
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: json.reply,
          modelUsed: json.modelUsed,
          sources: json.sources,
        },
      ]);
    } catch {
      setError('Network error while contacting concierge service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Royal Daymanti Palace Hotel Concierge"
          className="fixed bottom-5 right-5 z-40 h-12 px-5 rounded-full btn-royal-midnight shadow-xl inline-flex items-center gap-2.5 text-xs font-medium cursor-pointer"
        >
          <MessageSquare className="w-4 h-4 text-[#C99A42]" aria-hidden="true" />
          <span>Palace Concierge</span>
        </button>
      )}

      <AnimatePresence>
        {open && (
          <motion.section
            role="dialog"
            aria-label="Royal Daymanti Palace Hotel Hospitality Concierge Chat"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-4 right-4 z-50 w-[min(420px,calc(100vw-2rem))] h-[min(600px,calc(100vh-5rem))] bg-[#FFFDF8] border border-[#C99A42]/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-5 py-4 bg-[#071B49] text-[#FFFFFF] border-b border-[#C99A42]/35 flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] tracking-[0.2em] uppercase text-[#C99A42] font-semibold">
                  {data.brand.brandWordmark} Hospitality
                </p>
                <h2 className="text-lg font-serif font-medium text-[#FFFFFF] leading-tight">
                  Digital Concierge
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close concierge chat"
                className="w-9 h-9 rounded-full border border-[#C99A42]/45 text-[#FFFFFF] flex items-center justify-center hover:bg-[#C99A42] hover:text-[#071B49] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Mode Selector */}
            <div className="px-4 py-2.5 bg-[#F4E7D0] border-b border-[#C99A42]/30 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMode('standard')}
                className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer transition-colors ${
                  mode === 'standard'
                    ? 'bg-[#071B49] text-[#FFFFFF] shadow-sm'
                    : 'text-[#292A32] hover:bg-[#FFFDF8]'
                }`}
              >
                <Sparkles className="w-3 h-3 text-[#C99A42]" aria-hidden="true" />
                <span>Concierge</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('search')}
                className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer transition-colors ${
                  mode === 'search'
                    ? 'bg-[#071B49] text-[#FFFFFF] shadow-sm'
                    : 'text-[#292A32] hover:bg-[#FFFDF8]'
                }`}
              >
                <Globe className="w-3 h-3 text-[#C99A42]" aria-hidden="true" />
                <span>Live Search</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('fast')}
                className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-semibold inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer transition-colors ${
                  mode === 'fast'
                    ? 'bg-[#071B49] text-[#FFFFFF] shadow-sm'
                    : 'text-[#292A32] hover:bg-[#FFFDF8]'
                }`}
              >
                <Zap className="w-3 h-3 text-[#C99A42]" aria-hidden="true" />
                <span>Instant</span>
              </button>
            </div>

            {/* Scrollable Thread */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FFFDF8]">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-[#071B49] text-[#FFFFFF]'
                        : 'bg-[#F4E7D0]/65 border border-[#C99A42]/35 text-[#292A32]'
                    }`}
                  >
                    {msg.text}

                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-3 pt-2.5 border-t border-[#C99A42]/25 space-y-1">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-[#071B49]">
                          Google Search Sources
                        </p>
                        <ul className="space-y-1">
                          {msg.sources.map((src) => (
                            <li key={src.uri}>
                              <a
                                href={src.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[11px] text-[#071B49] underline hover:text-[#641927] break-all"
                              >
                                {src.title}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                  {msg.modelUsed && (
                    <span className="mt-1 px-1 text-[10px] font-mono text-[#292A32]/65">
                      {msg.modelUsed}
                    </span>
                  )}
                </div>
              ))}

              {loading && (
                <div className="bg-[#F4E7D0]/65 border border-[#C99A42]/35 rounded-2xl px-4 py-2.5 text-xs text-[#292A32] w-fit">
                  {mode === 'search' ? 'Searching live travel information...' : 'Composing concierge reply...'}
                </div>
              )}

              {error && (
                <div role="alert" className="p-3 rounded-xl bg-[#641927] text-xs text-[#FFFFFF]">
                  {error}
                </div>
              )}
              <div ref={threadEndRef} />
            </div>

            {/* Starter Prompts */}
            <div className="px-4 py-2 border-t border-[#C99A42]/25 bg-[#F4E7D0]/70 flex items-center gap-1.5 overflow-x-auto">
              <button
                type="button"
                onClick={() => sendMessage('Compare the available room categories and max occupancy.')}
                className="px-2.5 py-1 rounded-full bg-[#FFFDF8] border border-[#C99A42]/40 text-[#071B49] text-[11px] font-medium whitespace-nowrap hover:border-[#C99A42] cursor-pointer"
              >
                Compare Suites
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('search');
                  sendMessage('What is the seasonal weather and top local travel tips for visiting Damoh right now?');
                }}
                className="px-2.5 py-1 rounded-full bg-[#FFFDF8] border border-[#C99A42]/40 text-[#071B49] text-[11px] font-medium whitespace-nowrap hover:border-[#C99A42] cursor-pointer"
              >
                Live Weather & Travel
              </button>
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-3 bg-[#FFFDF8] border-t border-[#C99A42]/30 flex items-center gap-2"
            >
              <label htmlFor="concierge-input" className="sr-only">
                Ask the hotel concierge
              </label>
              <input
                id="concierge-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  mode === 'search'
                    ? 'Ask live travel, weather, or local events...'
                    : 'Ask about suites, dining, spa, or bookings...'
                }
                className="flex-1 h-10 px-3.5 bg-[#F4E7D0]/50 border border-[#C99A42]/35 rounded-full text-xs text-[#292A32]"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="w-10 h-10 rounded-full btn-royal-gold flex items-center justify-center shrink-0 disabled:opacity-40 cursor-pointer"
              >
                <ArrowUp className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
};
