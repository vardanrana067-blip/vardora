'use client';

import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Info, AlertCircle } from 'lucide-react';
import { useStore } from '@/lib/store-context';

export default function ToastBanner() {
  const { toasts } = useStore();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 pointer-events-none max-w-sm"
    >
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ duration: 0.22 }}
            className={`pointer-events-auto flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-semibold shadow-xl border ${
              toast.tone === 'error'
                ? 'bg-[#fff2f0] border-[#d62818]/40 text-[#9c1b10]'
                : toast.tone === 'success'
                ? 'bg-[#2c1606] border-[#f5bf2f]/60 text-[#fff7e6]'
                : 'bg-[#fcf2dc] border-[#d6b26a] text-[#2c1606]'
            }`}
          >
            {toast.tone === 'error' ? (
              <AlertCircle className="w-4 h-4 shrink-0 text-[#d62818]" />
            ) : toast.tone === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#ffd859]" />
            ) : (
              <Info className="w-4 h-4 shrink-0 text-[#9c5a08]" />
            )}
            <span>{toast.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
