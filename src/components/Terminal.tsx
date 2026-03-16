import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UmsiziBanner, ModelBadge, ThinkingSpinner, OutputDivider, HexPulse } from './StatusVisuals';
import { umsiziRoute } from '../agents/router';
import { Terminal as TerminalIcon, Send, Trash2, Code, FileCode, Edit3, X, Settings as SettingsIcon, Key, Save, Search, ExternalLink, Settings } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  model?: string;
  sources?: { title: string; uri: string }[];
  toolAction?: {
    action: 'create' | 'edit' | 'delete';
    path: string;
    content: string;
  };
}

export const Terminal = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Greetings, my guy. I am UMSIZI. How can I assist you today?', model: 'gemini' }
  ]);
  const [model, setModel] = useState<'gemini' | 'maverick'>('gemini');
  const [isThinking, setIsThinking] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  
  // User API Keys
  const [userKeys, setUserKeys] = useState({
    gemini: localStorage.getItem('umsizi_gemini_key') || '',
    maverick: localStorage.getItem('umsizi_maverick_key') || ''
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedHistory = localStorage.getItem('umsizi_history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isThinking]);

  const handleSaveKeys = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('umsizi_gemini_key', userKeys.gemini);
    localStorage.setItem('umsizi_maverick_key', userKeys.maverick);
    setShowSettings(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isThinking) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    
    const newHistory = [input, ...history.slice(0, 19)];
    setHistory(newHistory);
    localStorage.setItem('umsizi_history', JSON.stringify(newHistory));

    setInput('');
    setIsThinking(true);

    try {
      const response = await umsiziRoute(input, model, userKeys);
      
      // Parse for tool actions
      let toolAction;
      const jsonMatch = response.text.match(/```json\n([\s\S]*?)\n```/);
      if (jsonMatch) {
        try {
          toolAction = JSON.parse(jsonMatch[1]);
        } catch (e) {
          console.error("Failed to parse tool action", e);
        }
      }

      const assistantMessage: Message = { 
        role: 'assistant', 
        content: response.text.replace(/```json\n[\s\S]*?\n```/, '').trim(),
        model,
        sources: response.sources,
        toolAction
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "⚠️ Error connecting to Umsizi." }]);
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#0A0A0A] text-yellow-50 font-sans overflow-hidden selection:bg-yellow-400 selection:text-black">
      {/* Sidebar */}
      <aside className="w-64 border-r border-yellow-400/10 bg-[#0D0D0D] flex flex-col hidden md:flex">
        <div className="p-6 border-b border-yellow-400/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-yellow-400 rounded-lg flex items-center justify-center text-black font-black text-xl">U</div>
            <span className="font-bold tracking-tighter text-yellow-400">UMSIZI</span>
          </div>
          <button onClick={() => setShowSettings(true)} className="p-2 hover:bg-yellow-400/10 rounded-lg transition-colors text-yellow-400/60">
            <Settings className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <div className="text-[10px] text-yellow-400/40 uppercase tracking-widest font-bold mb-4 px-2">Recent Queries</div>
          {history.map((item, idx) => (
            <button 
              key={idx} 
              onClick={() => setInput(item)}
              className="w-full text-left px-3 py-2 text-xs text-yellow-400/60 hover:bg-yellow-400/5 rounded-lg transition-colors truncate"
            >
              {item}
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-yellow-400/10">
          <div className="flex items-center gap-3 px-3 py-2 bg-yellow-400/5 rounded-xl border border-yellow-400/10">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] text-yellow-400/60 uppercase tracking-widest font-bold">System Online</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative">
        {/* Header */}
        <header className="h-16 border-b border-yellow-400/10 flex items-center justify-between px-6 bg-[#0A0A0A]/80 backdrop-blur-xl sticky top-0 z-10">
          <div className="flex items-center gap-4">
            <div className="md:hidden w-8 h-8 bg-yellow-400 rounded-lg flex items-center justify-center text-black font-black text-xl">U</div>
            <div className="flex gap-1">
              <button 
                onClick={() => setModel('gemini')}
                className={`px-3 py-1 text-[10px] uppercase tracking-widest font-bold rounded-full transition-all ${model === 'gemini' ? 'bg-yellow-400 text-black' : 'text-yellow-400/40 hover:text-yellow-400'}`}
              >
                Gemini 3.1
              </button>
              <button 
                onClick={() => setModel('maverick')}
                className={`px-3 py-1 text-[10px] uppercase tracking-widest font-bold rounded-full transition-all ${model === 'maverick' ? 'bg-yellow-400 text-black' : 'text-yellow-400/40 hover:text-yellow-400'}`}
              >
                Maverick
              </button>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setShowSettings(true)} className="md:hidden p-2 hover:bg-yellow-400/10 rounded-lg transition-colors text-yellow-400/60">
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Chat Area */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-8 scroll-smooth scrollbar-thin scrollbar-thumb-yellow-400/20">
          <div className="max-w-3xl mx-auto w-full space-y-8">
            <UmsiziBanner />
            
            <AnimatePresence initial={false}>
              {messages.map((msg, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {msg.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-lg bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center flex-shrink-0">
                      <HexPulse />
                    </div>
                  )}
                  <div className={`max-w-[85%] space-y-2 ${msg.role === 'user' ? 'bg-yellow-400/10 border border-yellow-400/20 p-4 rounded-2xl rounded-tr-sm' : ''}`}>
                    <div className="text-yellow-50/90 leading-relaxed whitespace-pre-wrap text-sm">
                      {msg.content}
                    </div>

                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-6 pt-4 border-t border-yellow-400/10 space-y-3">
                        <div className="text-[10px] text-yellow-400/40 uppercase tracking-widest font-bold flex items-center gap-2">
                          <Search className="w-3 h-3" /> Sources Retrieved
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {msg.sources.map((source, idx) => (
                            <a 
                              key={idx}
                              href={source.uri}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-2 bg-yellow-400/5 border border-yellow-400/10 rounded-xl text-[10px] text-yellow-400 hover:bg-yellow-400/10 transition-all flex items-center gap-2 group"
                            >
                              <div className="w-5 h-5 rounded bg-yellow-400/10 flex items-center justify-center group-hover:bg-yellow-400 group-hover:text-black transition-colors">
                                {idx + 1}
                              </div>
                              <span className="truncate flex-1">{source.title}</span>
                              <ExternalLink className="w-3 h-3 opacity-40" />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {msg.toolAction && (
                      <div className="bg-yellow-400/5 border border-yellow-400/20 rounded-xl p-4 mt-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-[10px] text-yellow-400 uppercase tracking-widest font-bold">
                            <TerminalIcon className="w-3 h-3" />
                            {msg.toolAction.action} operation
                          </div>
                          <code className="text-[10px] text-yellow-400/40">{msg.toolAction.path}</code>
                        </div>
                        <pre className="text-[10px] bg-black/40 p-3 rounded-lg border border-yellow-400/5 overflow-x-auto text-yellow-400/80">
                          {msg.toolAction.content}
                        </pre>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {isThinking && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex gap-4"
              >
                <div className="w-8 h-8 rounded-lg bg-yellow-400/10 border border-yellow-400/20 flex items-center justify-center flex-shrink-0">
                  <ThinkingSpinner />
                </div>
                <div className="text-yellow-400/40 text-[10px] uppercase tracking-widest font-bold flex items-center">
                  Umsizi is thinking...
                </div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Input Area */}
        <div className="p-6 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A] to-transparent">
          <div className="max-w-3xl mx-auto w-full">
            <form onSubmit={handleSubmit} className="relative group">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask UMSIZI anything..."
                className="w-full bg-[#1A1A1A] border border-yellow-400/10 rounded-2xl py-4 pl-6 pr-16 text-sm focus:outline-none focus:border-yellow-400/40 transition-all placeholder:text-yellow-400/20 shadow-2xl"
              />
              <button 
                type="submit"
                disabled={isThinking || !input.trim()}
                className="absolute right-2 top-2 bottom-2 px-4 bg-yellow-400 text-black rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-yellow-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {isThinking ? (
                  <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </form>
            <p className="mt-3 text-[9px] text-center text-yellow-400/20 uppercase tracking-[0.2em]">
              Powered by Gemini 3.1 & Maverick Llama-4
            </p>
          </div>
        </div>
      </main>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-black border border-yellow-400/40 w-full max-w-md p-6 rounded-sm shadow-2xl shadow-yellow-400/10"
            >
              <div className="flex items-center justify-between mb-6 border-b border-yellow-400/20 pb-4">
                <div className="flex items-center gap-3 text-yellow-400">
                  <Key className="w-5 h-5" />
                  <h2 className="font-bold tracking-widest uppercase">API Configuration</h2>
                </div>
                <button 
                  onClick={() => setShowSettings(false)}
                  className="text-yellow-400/50 hover:text-yellow-400 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <form onSubmit={handleSaveKeys} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] text-yellow-400/60 uppercase tracking-widest font-bold">Gemini API Key</label>
                  <input 
                    type="password"
                    value={userKeys.gemini}
                    onChange={(e) => setUserKeys(prev => ({ ...prev, gemini: e.target.value }))}
                    placeholder="Enter Gemini Key (Optional)"
                    className="w-full bg-yellow-400/5 border border-yellow-400/20 rounded-sm py-3 px-4 focus:outline-none focus:border-yellow-400 transition-all text-yellow-400 text-sm"
                  />
                  <p className="text-[9px] text-yellow-400/30 italic">Defaults to server-side key if empty.</p>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] text-yellow-400/60 uppercase tracking-widest font-bold">SambaNova (Maverick) Key</label>
                  <input 
                    type="password"
                    value={userKeys.maverick}
                    onChange={(e) => setUserKeys(prev => ({ ...prev, maverick: e.target.value }))}
                    placeholder="Enter SambaNova Key (Optional)"
                    className="w-full bg-yellow-400/5 border border-yellow-400/20 rounded-sm py-3 px-4 focus:outline-none focus:border-yellow-400 transition-all text-yellow-400 text-sm"
                  />
                  <p className="text-[9px] text-yellow-400/30 italic">Required for Maverick if not set on server.</p>
                </div>

                <div className="pt-4 flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setShowSettings(false)}
                    className="flex-1 py-3 border border-yellow-400/20 text-yellow-400/60 font-bold text-xs uppercase tracking-widest hover:bg-yellow-400/5 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-3 bg-yellow-400 text-black font-bold text-xs uppercase tracking-widest hover:bg-yellow-300 transition-all flex items-center justify-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    Save Keys
                  </button>
                </div>

                <div className="mt-6 pt-6 border-t border-yellow-400/20">
                  <h3 className="text-[10px] text-yellow-400 font-bold uppercase tracking-widest mb-3">Browser Sidebar Mode</h3>
                  <p className="text-[10px] text-yellow-400/60 leading-relaxed mb-4">
                    To run UMSIZI as a sidebar in Chrome or Firefox:
                  </p>
                  <ol className="text-[9px] text-yellow-400/40 space-y-2 list-decimal pl-4">
                    <li>Download the extension files from the project source.</li>
                    <li>Open <code className="text-yellow-400/60">chrome://extensions</code> (Chrome) or <code className="text-yellow-400/60">about:debugging</code> (Firefox).</li>
                    <li>Enable "Developer mode".</li>
                    <li>Click "Load unpacked" and select the <code className="text-yellow-400/60">/extension</code> folder.</li>
                  </ol>
                </div>
              </form>
              
              <div className="mt-8 pt-4 border-t border-yellow-400/10 text-[9px] text-yellow-400/40 leading-relaxed">
                <p>⚠️ Keys are stored locally in your browser. They are sent to the backend proxy for API requests but never saved permanently on the server.</p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
