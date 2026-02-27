'use client';

import { motion } from 'framer-motion';

export default function Button({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  icon,
  fullWidth = false,
  className = '',
  onClick,
  disabled = false,
  type = 'button'
}) {
  const baseStyles = "relative overflow-hidden rounded-lg font-medium transition-all duration-300 flex items-center justify-center gap-2";
  
  const variants = {
    primary: "bg-gradient-to-r from-cosmos-glow to-purple-600 text-white hover:shadow-[0_0_20px_rgba(74,95,142,0.8)]",
    secondary: "bg-cosmos-light text-white hover:bg-cosmos-accent border border-cosmos-glow/30",
    outline: "border-2 border-cosmos-glow text-white hover:bg-cosmos-glow/20",
    ghost: "text-gray-300 hover:text-white hover:bg-cosmos-light/50",
    danger: "bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30"
  };

  const sizes = {
    sm: "px-4 py-2 text-sm",
    md: "px-6 py-3 text-base",
    lg: "px-8 py-4 text-lg"
  };

  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.98 }}
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`
        ${baseStyles}
        ${variants[variant]}
        ${sizes[size]}
        ${fullWidth ? 'w-full' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
        ${className}
      `}
    >
      {icon && <span className="text-lg">{icon}</span>}
      {children}
      {variant === 'primary' && (
        <motion.div
          className="absolute inset-0 bg-white/20"
          initial={{ x: '-100%' }}
          whileHover={{ x: '100%' }}
          transition={{ duration: 0.5 }}
        />
      )}
    </motion.button>
  );
}