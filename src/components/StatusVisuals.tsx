import React from 'react';
import { motion } from 'framer-motion';

export const UmsiziBanner = () => {
  return (
    <div className="py-12 text-center">
      <div className="inline-flex flex-col items-center">
        <div className="w-16 h-16 bg-yellow-400 rounded-2xl flex items-center justify-center text-black font-black text-4xl mb-6 shadow-2xl shadow-yellow-400/20">
          U
        </div>
        <h1 className="text-3xl font-black tracking-tighter text-yellow-400 mb-2">UMSIZI</h1>
        <p className="text-yellow-400/40 text-xs uppercase tracking-[0.4em] font-bold">
          Cyber-African Intelligence
        </p>
      </div>
    </div>
  );
};

export const ModelBadge = ({ model }: { model: string }) => {
  const name = model === "gemini" ? "Gemini 3.1" : "Maverick Llama-4";
  return (
    <span className="inline-flex items-center px-2 py-0.5 bg-yellow-400/10 text-yellow-400 font-bold text-[10px] rounded-full border border-yellow-400/20 uppercase tracking-widest">
      {name}
    </span>
  );
};

export const ThinkingSpinner = () => {
  return (
    <div className="flex gap-1">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          animate={{ 
            scale: [1, 1.5, 1],
            opacity: [0.3, 1, 0.3]
          }}
          transition={{ 
            repeat: Infinity, 
            duration: 1, 
            delay: i * 0.2 
          }}
          className="w-1.5 h-1.5 bg-yellow-400 rounded-full"
        />
      ))}
    </div>
  );
};

export const OutputDivider = () => {
  return (
    <div className="h-px w-full bg-yellow-400/5 my-8" />
  );
};

export const HexPulse = () => {
  return (
    <div className="w-4 h-4 border-2 border-yellow-400 rounded-sm animate-pulse rotate-45" />
  );
};
