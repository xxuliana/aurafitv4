import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

interface ToastProps {
  message: string;
  type: 'success' | 'error';
  onClose: () => void;
}

export const Toast = ({ message, type, onClose }: ToastProps) => (
  <motion.div 
    initial={{ opacity: 0, y: 50, x: '-50%' }}
    animate={{ opacity: 1, y: 0, x: '-50%' }}
    exit={{ opacity: 0, y: 20, x: '-50%' }}
    className={`fixed bottom-10 left-1/2 z-[500] flex items-center gap-3 px-6 py-4 rounded-full shadow-2xl border ${
      type === 'success' ? 'bg-white border-primary/20 text-dark' : 'bg-red-600 border-white text-white'
    }`}
  >
    {type === 'success' ? <CheckCircle2 size={18} className="text-primary" /> : <AlertCircle size={18} />}
    <span className="font-medium text-sm tracking-tight">{message}</span>
    <button onClick={onClose} className="ml-4 opacity-40 hover:opacity-100 transition-opacity">
      <X size={14} />
    </button>
  </motion.div>
);
