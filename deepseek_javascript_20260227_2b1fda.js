'use client';

import { motion } from 'framer-motion';

export default function Card({ 
  children, 
  className = '',
  hover = true,
  glow = true,
  onClick
}) {
  return (
    <motion.div
      whileHover={hover ? { y: -5 } : {}}
      className={`
        glass-card rounded-2xl overflow-hidden
        ${glow ? 'cosmos-glow' : ''}
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
      onClick={onClick}
    >
      {children}
    </motion.div>
  );
}