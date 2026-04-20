import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, 
  X, 
  Mic,
  MicOff,
  Send,
  Loader2,
  Volume2
} from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { useLiveVoice } from '../hooks/useLiveVoice';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const CHAT_MODEL = 'gemini-3.1-flash-lite-preview';

interface Message {
  role: 'user' | 'model';
  text: string;
}

export function AIChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Hi! I am the BrewOS AI Assistant. I can help you with operations, marketing, and resolving cafe issues. How can I help?' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  
  const { isConnected, isConnecting, volume, startVoice, stopVoice } = useLiveVoice();

  // Maintain a persistent chat instance
  const chatRef = useRef<any>(null);

  useEffect(() => {
    if (!chatRef.current) {
      chatRef.current = ai.chats.create({
        model: CHAT_MODEL,
        config: {
          systemInstruction: "You are the BrewOS internal cafe assistant. Assist cafe staff and owners with operations, recipe knowledge, troubleshooting POS issues, and marketing.",
          tools: [{ googleSearch: {} }] // Add search grounding
        }
      });
    }
  }, []);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    // Switch to text mode if in voice mode
    if (isVoiceMode) {
      stopVoice();
      setIsVoiceMode(false);
    }
    
    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsTyping(true);

    try {
      if (!chatRef.current) return;
      const response = await chatRef.current.sendMessage({ message: userMessage });
      setMessages(prev => [...prev, { role: 'model', text: response.text }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: 'Sorry, I encountered an error. Please try again.' }]);
    } finally {
      setIsTyping(false);
    }
  };

  const toggleVoiceMode = () => {
    if (isConnected || isConnecting) {
      stopVoice();
      setIsVoiceMode(false);
    } else {
      setIsVoiceMode(true);
      startVoice();
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-amber-500 text-zinc-950 rounded-full shadow-[0_4px_20px_rgba(245,158,11,0.3)] flex items-center justify-center hover:scale-105 active:scale-95 transition-transform z-40"
      >
        <MessageSquare className="w-6 h-6" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-24 right-6 w-80 h-[500px] bg-zinc-900 rounded-[24px] shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] border border-white/10 overflow-hidden flex flex-col z-50 text-zinc-100 max-h-[80vh]"
          >
            <div className="bg-zinc-950 border-b border-white/5 text-zinc-100 p-4 flex items-center justify-between z-10 relative">
              <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${isVoiceMode ? 'bg-amber-500 animate-pulse shadow-[0_0_8px_rgba(245,158,11,0.8)]' : 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]'}`} />
                <span className="text-[15px] font-[800] font-display">{isVoiceMode ? 'Live Assistant' : 'BrewOS Assistant'}</span>
              </div>
              <button 
                onClick={() => {
                   setIsOpen(false);
                   stopVoice();
                   setIsVoiceMode(false);
                }} 
                className="text-zinc-500 hover:text-zinc-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isVoiceMode ? (
              <div className="flex-1 overflow-y-auto p-4 flex flex-col items-center justify-center bg-zinc-900 relative">
                {/* Voice visualization */}
                <div className="absolute inset-0 flex items-center justify-center opacity-10">
                  <div 
                    className="w-32 h-32 bg-amber-500 rounded-full transition-all duration-75"
                    style={{ transform: `scale(${1 + volume * 5})` }}
                  />
                </div>
                
                {isConnecting ? (
                  <div className="flex flex-col items-center z-10">
                    <Loader2 className="w-8 h-8 text-amber-500 animate-spin mb-4" />
                    <p className="text-zinc-400 font-[600] text-[15px]">Connecting to Voice...</p>
                  </div>
                ) : (
                  <div className="flex flex-col items-center z-10 text-center">
                    <Volume2 className="w-12 h-12 text-amber-500 mb-4" />
                    <h3 className="text-[20px] font-[800] text-zinc-100 mb-2">Speak Now</h3>
                    <p className="text-zinc-500 text-[13px] max-w-[200px]">The AI is listening. Talk naturally to ask questions or get help.</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-zinc-900">
                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`p-3 rounded-[16px] max-w-[85%] text-[13px] leading-relaxed ${
                      msg.role === 'user' 
                        ? 'bg-amber-500 text-zinc-950 rounded-tr-sm shadow-sm font-[500]' 
                        : 'bg-zinc-800 border border-white/5 text-zinc-300 rounded-tl-sm shadow-sm'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex justify-start">
                    <div className="p-3 bg-zinc-800 border border-white/5 rounded-[16px] rounded-tl-sm shadow-sm">
                      <Loader2 className="w-4 h-4 animate-spin text-amber-500/50" />
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="p-3 bg-zinc-950 border-t border-white/5 flex items-center gap-2">
              <button 
                onClick={toggleVoiceMode}
                className={`p-2 rounded-full transition-colors ${isVoiceMode || isConnected ? 'bg-red-500/20 text-red-400 border border-red-500/30' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-100 border border-transparent'}`}
                title={isVoiceMode ? 'Stop Voice Mode' : 'Start Voice Mode'}
              >
                {isVoiceMode || isConnected ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>
              <input 
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                placeholder={isVoiceMode ? "Mute and type..." : "Ask BrewOS..."}
                className="flex-1 bg-transparent px-2 text-[14px] text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                className="p-2 bg-amber-500 text-zinc-950 rounded-full hover:bg-amber-400 disabled:opacity-50 transition-colors shadow-sm"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
