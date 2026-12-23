'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, Bot, Minimize2 } from 'lucide-react';

export function AskBar() {
  const router = useRouter();
  const [text, setText] = useState('');
  const [minimized, setMinimized] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const query = text.trim();
    router.push(query ? `/comercial/modulos?busca=${encodeURIComponent(query)}` : '/comercial/contratar');
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
      <AnimatePresence mode="wait" initial={false}>
        {minimized ? (
          <motion.button
            key="mini"
            type="button"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.6, opacity: 0 }}
            onClick={() => setMinimized(false)}
            aria-label="Abrir assistente"
            className="pointer-events-auto ml-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#101827] text-orange-300 shadow-2xl"
          >
            <Bot className="h-6 w-6" />
          </motion.button>
        ) : (
          <motion.form
            key="bar"
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            onSubmit={submit}
            className="pointer-events-auto flex w-full max-w-[460px] items-center gap-2 rounded-2xl border border-slate-200 bg-white p-2 pl-3 shadow-[0_12px_40px_-10px_rgba(15,23,42,.35)]"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-slate-300 text-slate-700"><Bot className="h-4 w-4" /></span>
            <label className="flex-1">
              <span className="sr-only">Pergunte sobre o Agilizaiapp</span>
              <input value={text} onChange={(event) => setText(event.target.value)} placeholder="Pergunte qualquer coisa sobre o Agilizaiapp." className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-500" />
            </label>
            <button type="submit" aria-label="Enviar" className={`grid h-8 w-8 shrink-0 place-items-center rounded-full transition ${text ? 'bg-orange-500 text-white' : 'bg-slate-100 text-slate-400'}`}><ArrowUp className="h-4 w-4" /></button>
            <button type="button" aria-label="Minimizar" onClick={() => setMinimized(true)} className="grid h-8 w-8 shrink-0 place-items-center text-slate-500 hover:text-slate-900"><Minimize2 className="h-4 w-4" /></button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
