import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

/**
 * Aceternity UI — TextGenerateEffect
 * Smooth staggered reveal for AI-generated incident executive summaries.
 */
export function TextGenerateEffect({ words, className, maxAnimatedWords = 48 }) {
  const [textKey, setTextKey] = useState(0);
  const wordList = (words || '').split(' ').filter(Boolean);
  const visibleAnimated = wordList.slice(0, maxAnimatedWords);
  const remainder = wordList.slice(maxAnimatedWords).join(' ');

  useEffect(() => {
    setTextKey((k) => k + 1);
  }, [words]);

  return (
    <p key={textKey} className={cn('text-xs leading-relaxed text-slate-300', className)}>
      {visibleAnimated.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, filter: 'blur(4px)' }}
          animate={{ opacity: 1, filter: 'blur(0px)' }}
          transition={{
            duration: 0.28,
            delay: Math.min(idx * 0.018, 0.7),
          }}
          className="inline-block mr-1"
        >
          {word}
        </motion.span>
      ))}
      {remainder && <span className="text-slate-300">{remainder}</span>}
    </p>
  );
}
