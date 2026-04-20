import { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const LIVE_MODEL = 'gemini-3.1-flash-live-preview';

export function useLiveVoice() {
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [volume, setVolume] = useState(0); // visualizer
  const sessionRef = useRef<any>(null);
  
  // Audio playback context
  const audioCtxRef = useRef<AudioContext | null>(null);
  const nextTimeRef = useRef<number>(0);

  const initAudio = () => {
    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new window.AudioContext({ sampleRate: 24000 });
      nextTimeRef.current = audioCtxRef.current.currentTime;
    }
  };

  const playAudioChunk = (base64Data: string) => {
    if (!audioCtxRef.current) return;
    
    // Decode base64 int16 PCM (24kHz) to Float32 payload
    const raw = window.atob(base64Data);
    const audioData = new Float32Array(raw.length / 2);
    for (let i = 0; i < raw.length / 2; i++) {
      const char0 = raw.charCodeAt(i * 2) & 0xff;
      const char1 = raw.charCodeAt(i * 2 + 1) & 0xff;
      const int16 = char0 | (char1 << 8);
      const signed = int16 >= 32768 ? int16 - 65536 : int16;
      audioData[i] = signed / 32768.0;
    }

    const buffer = audioCtxRef.current.createBuffer(1, audioData.length, 24000);
    buffer.getChannelData(0).set(audioData);
    
    const source = audioCtxRef.current.createBufferSource();
    source.buffer = buffer;
    source.connect(audioCtxRef.current.destination);

    const currentTime = audioCtxRef.current.currentTime;
    // ensure gapless
    if (nextTimeRef.current < currentTime) {
      nextTimeRef.current = currentTime;
    }
    source.start(nextTimeRef.current);
    nextTimeRef.current += buffer.duration;
  };

  const float32ToInt16Base64 = (float32Array: Float32Array) => {
    const buffer = new ArrayBuffer(float32Array.length * 2);
    const view = new DataView(buffer);
    for (let i = 0; i < float32Array.length; i++) {
      let s = Math.max(-1, Math.min(1, float32Array[i]));
      view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    }
    let binary = '';
    const bytes = new Uint8Array(buffer);
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  };

  const micStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);

  const startVoice = useCallback(async () => {
    try {
      setIsConnecting(true);
      initAudio();
      await audioCtxRef.current?.resume();

      const stream = await navigator.mediaDevices.getUserMedia({ audio: {
        sampleRate: 16000,
        channelCount: 1,
        echoCancellation: true,
      } });
      micStreamRef.current = stream;

      // Create an audio context just for grabbing 16kHz audio out of the mic
      const sourceCtx = new AudioContext({ sampleRate: 16000 });
      const source = sourceCtx.createMediaStreamSource(stream);
      // Deprecated but works simply for reacting
      const processor = sourceCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;
      
      source.connect(processor);
      processor.connect(sourceCtx.destination);

      let localSession: any = null;

      const sessionPromise = ai.live.connect({
        model: LIVE_MODEL,
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Aoede" } },
          },
          systemInstruction: "You are BrewOS Live Assistant. You have a friendly, casual cafe worker vibe. Keep responses brief.",
        },
        callbacks: {
          onopen: () => {
            setIsConnected(true);
            setIsConnecting(false);
          },
          onmessage: async (msg: LiveServerMessage) => {
            const base64Audio = msg.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
            if (base64Audio) {
              playAudioChunk(base64Audio);
            }
            if (msg.serverContent?.interrupted) {
              // Flush play queue
              if (audioCtxRef.current) {
                nextTimeRef.current = audioCtxRef.current.currentTime;
              }
            }
          },
          onerror: (err) => {
            console.error(err);
            stopVoice();
          },
          onclose: () => {
            stopVoice();
          }
        }
      });
      
      // Save session
      localSession = await sessionPromise;
      sessionRef.current = localSession;

      // Actually send mic input
      processor.onaudioprocess = (e) => {
        if (!sessionRef.current) return;
        const inputData = e.inputBuffer.getChannelData(0);
        // compute fake volume
        const sum = inputData.reduce((a, b) => a + Math.abs(b), 0);
        setVolume(sum / inputData.length);
        
        const b64 = float32ToInt16Base64(inputData);
        sessionRef.current.sendRealtimeInput({
          audio: {
            data: b64,
            mimeType: 'audio/pcm;rate=16000'
          }
        });
      };

    } catch (err) {
      console.error(err);
      stopVoice();
    }
  }, []);

  const stopVoice = useCallback(() => {
    setIsConnected(false);
    setIsConnecting(false);
    
    if (sessionRef.current) {
       sessionRef.current.close?.();
       sessionRef.current = null;
    }
    
    if (processorRef.current) {
       processorRef.current.disconnect();
       processorRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach(t => t.stop());
      micStreamRef.current = null;
    }
    setVolume(0);
  }, []);

  return { isConnected, isConnecting, volume, startVoice, stopVoice };
}
