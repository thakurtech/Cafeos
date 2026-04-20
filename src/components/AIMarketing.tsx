import { useState } from 'react';
import { motion } from 'motion/react';
import { Image as ImageIcon, Video, Sparkles, Send, Map } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export function AIMarketing() {
  const [activeTab, setActiveTab] = useState<'images' | 'videos'>('images');
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedMedia, setGeneratedMedia] = useState<{ type: 'image'|'video', url: string }[]>([]);

  const handleGenerate = async () => {
    if (!prompt) return;
    setIsGenerating(true);
    try {
      if (activeTab === 'images') {
        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-image-preview',
          contents: {
            parts: [{ text: `Professional food photography for a cafe marketing campaign: ${prompt}, attractive lighting, high resolution.` }],
          },
          config: {
            imageConfig: { aspectRatio: "1:1", imageSize: "1K" },
          },
        });
        
        for (const part of response.candidates?.[0]?.content?.parts || []) {
          if (part.inlineData) {
            setGeneratedMedia(prev => [{
              type: 'image',
              url: `data:image/png;base64,${part.inlineData.data}`
            }, ...prev]);
            break;
          }
        }
      } else {
        // Video Generation
        const operation = await ai.models.generateVideos({
          model: 'veo-3.1-lite-generate-preview',
          prompt: `Cinematic cafe aesthetic: ${prompt}, slow motion, warm lighting, 1080p`,
          config: {
            numberOfVideos: 1,
            aspectRatio: '16:9'
          }
        });
        
        let polledOp = operation;
        while (!polledOp.done) {
          await new Promise(resolve => setTimeout(resolve, 5000));
          // @ts-ignore
          polledOp = await ai.models.getOperation({ operationId: polledOp.name });
        }
        
        if (polledOp.response?.generatedVideos?.[0]?.video?.uri) {
           setGeneratedMedia(prev => [{
            type: 'video',
            url: polledOp.response.generatedVideos[0].video.uri
          }, ...prev]);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
      setPrompt('');
    }
  };

  return (
    <div className="flex h-full max-w-6xl mx-auto p-4 lg:p-8 gap-8">
      {/* Input Section */}
      <div className="flex-1 flex flex-col max-w-md">
        <h1 className="text-[32px] leading-[1.1] font-[800] text-zinc-100 mb-2 font-display">AI Marketing Studio</h1>
        <p className="text-[16px] text-zinc-400 mb-8 leading-relaxed">Generate professional photos & promotional videos for your cafe's Instagram or Menu.</p>

        <div className="flex bg-zinc-900 border border-white/5 p-1 rounded-xl mb-6 shadow-sm">
          <button 
            onClick={() => setActiveTab('images')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-[12px] uppercase tracking-wide font-[700] rounded-lg transition-colors ${activeTab === 'images' ? 'bg-amber-500/10 text-amber-500' : 'text-zinc-500 hover:bg-zinc-800'}`}
          >
            <ImageIcon className="w-4 h-4" /> Food Photos
          </button>
          <button 
            onClick={() => setActiveTab('videos')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-[12px] uppercase tracking-wide font-[700] rounded-lg transition-colors ${activeTab === 'videos' ? 'bg-amber-500/10 text-amber-500' : 'text-zinc-500 hover:bg-zinc-800'}`}
          >
            <Video className="w-4 h-4" /> Promo Videos
          </button>
        </div>

        <div className="bg-zinc-900 border border-white/5 rounded-[16px] p-5 flex-1 flex flex-col hidden lg:flex space-y-4 shadow-sm mb-4">
          <h3 className="text-[14px] font-[700] flex items-center gap-2 text-zinc-100"><Sparkles className="w-4 h-4 text-amber-500" /> Inspiration</h3>
          <div className="space-y-2">
            {['A steaming cup of cappuccino next to a croissant', 'Slow motion pouring of caramel over a brownie', 'Cozy cafe interior with rain outside'].map((suggestion, i) => (
              <button 
                  key={i} 
                  onClick={() => setPrompt(suggestion)}
                  className="w-full text-left text-[14px] p-3 border border-white/5 bg-zinc-950 rounded-xl hover:border-amber-500/30 hover:bg-amber-500/5 transition-all text-zinc-400 hover:text-amber-500"
                >
                "{suggestion}"
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <textarea 
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isGenerating}
            placeholder={`Describe the ${activeTab.slice(0,-1)} you want to generate...`}
            className="w-full px-4 py-4 bg-zinc-900 border border-white/10 rounded-[16px] focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10 transition-all text-zinc-100 placeholder:text-zinc-500 min-h-[140px] resize-none pr-14 shadow-sm"
          />
          <button 
            onClick={handleGenerate}
            disabled={isGenerating || !prompt}
            className="absolute bottom-4 right-4 w-10 h-10 bg-amber-500 text-zinc-950 rounded-xl flex items-center justify-center shadow-[0_4px_20px_rgba(245,158,11,0.3)] hover:bg-amber-400 transition-all disabled:opacity-50 disabled:hover:bg-amber-500 disabled:shadow-none"
          >
            {isGenerating ? <div className="w-4 h-4 rounded-full border-2 border-zinc-950 border-t-transparent animate-spin"/> : <Send className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Output Section */}
      <div className="flex-[2] bg-zinc-900 border border-white/5 shadow-2xl shadow-black/50 rounded-[24px] p-6 overflow-y-auto">
        {generatedMedia.length === 0 ? (
           <div className="h-full flex flex-col items-center justify-center text-zinc-700">
             <Sparkles className="w-16 h-16 mb-4 opacity-50" />
             <p className="font-[600] text-[16px] text-zinc-500">Your generated {activeTab} will appear here</p>
           </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {generatedMedia.map((media, i) => (
              <div key={i} className="group relative rounded-[16px] overflow-hidden aspect-square border border-white/10 bg-zinc-950 shadow-sm">
                {media.type === 'image' ? (
                  <img src={media.url} alt="Generated" className="w-full h-full object-cover" />
                ) : (
                  <video src={media.url} autoPlay loop muted playsInline className="w-full h-full object-cover" />
                )}
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-[2px]">
                  <button className="btn-secondary font-[700] hover:bg-zinc-800 px-6 text-zinc-100 border border-white/20">Download</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
