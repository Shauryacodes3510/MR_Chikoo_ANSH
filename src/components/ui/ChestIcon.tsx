import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { useDecorativeLoop } from '../../hooks/useDecorativeLoop';

interface ChestIconProps {
  className?: string;
  isLocked?: boolean;
  isCurrent?: boolean;
  isOpen?: boolean;
}

export const OPENED_CHEST_IMAGE_URL = 'https://i.postimg.cc/c4JqTLvT/eee11a5b-9f65-41e4-bbea-701fb184cfc5-(1).webp';

export default function ChestIcon({ className = "w-12 h-12", isLocked = false, isCurrent = false, isOpen = false }: ChestIconProps) {
  // The "current chest" bob only runs while on screen (never under reduced motion).
  const rootRef = useRef<HTMLDivElement>(null);
  const loop = useDecorativeLoop(rootRef);

  if (isOpen) {
    return (
      <div className={`relative ${className} flex items-center justify-center select-none`}>
        <motion.img
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          src={OPENED_CHEST_IMAGE_URL}
          alt="Opened Chest"
          onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/Chest.webp'; }}
          className="w-full h-full object-contain filter drop-shadow-[0_8px_16px_rgba(245,158,11,0.5)]"
          referrerPolicy="no-referrer"
        />
      </div>
    );
  }

  return (
    <div ref={rootRef} className={`relative ${className} perspective-[1000px]`}>
      {/* Platform/Base Shadow */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[90%] h-2 bg-black/10 rounded-full blur-[2px]" />

      <motion.div
        animate={isCurrent && loop ? {
          rotate: [-1, 1, -1],
          y: [0, -4, 0],
          scale: [1, 1.05, 1]
        } : isCurrent ? { rotate: 0, y: 0, scale: 1 } : {}}
        transition={isCurrent && loop ? {
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        } : { duration: 0.3 }}
        className="w-full h-full relative"
      >
        {/* Chest Base (Bottom Half) */}
        <div className={`absolute bottom-0 left-0 right-0 h-[60%] rounded-b-lg border-[3px] border-amber-950 z-10 transition-colors duration-500
          ${isLocked ? 'bg-slate-300 border-slate-500' : 'bg-gradient-to-b from-amber-600 to-amber-800'}`}>
          {/* Base Decor - Vertical Straps */}
          <div className={`absolute top-0 bottom-0 left-[15%] w-[12%] ${isLocked ? 'bg-slate-400' : 'bg-amber-400 border-x border-amber-950/20'}`} />
          <div className={`absolute top-0 bottom-0 right-[15%] w-[12%] ${isLocked ? 'bg-slate-400' : 'bg-amber-400 border-x border-amber-950/20'}`} />
        </div>

        {/* Chest Lid (Top Half) */}
        <motion.div 
          initial={false}
          className={`absolute bottom-[60%] left-0 right-0 h-[45%] rounded-t-2xl border-[3px] border-amber-950 z-20 origin-bottom transition-colors duration-500
            ${isLocked ? 'bg-slate-400 border-slate-500' : 'bg-gradient-to-b from-amber-400 to-amber-600'}`}
        >
          {/* Lid Decor - Vertical Straps */}
          <div className={`absolute top-0 bottom-0 left-[15%] w-[12%] ${isLocked ? 'bg-slate-500' : 'bg-amber-300 border-x border-amber-950/20'}`} />
          <div className={`absolute top-0 bottom-0 right-[15%] w-[12%] ${isLocked ? 'bg-slate-500' : 'bg-amber-300 border-x border-amber-950/20'}`} />
          
          {/* Lid Decor - Horizontal Strap at bottom */}
          <div className={`absolute bottom-0 left-0 right-0 h-[20%] ${isLocked ? 'bg-slate-500' : 'bg-amber-500 border-t border-amber-950/20'}`} />

          {/* Keyhole/Handle */}
          <div className={`absolute bottom-[-15%] left-1/2 -translate-x-1/2 w-[25%] h-[40%] rounded-md border-2 border-amber-950 flex items-center justify-center z-30 shadow-md transition-colors
            ${isLocked ? 'bg-slate-300' : 'bg-amber-400'}`}>
            <div className={`w-[20%] h-[50%] rounded-full ${isLocked ? 'bg-slate-500' : 'bg-amber-900'}`} />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
