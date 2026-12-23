'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const TYPED = 'Novo: Agente SOL com IA atendendo o WhatsApp da sua casa 24h';

export function AnnouncementBar() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (count >= TYPED.length) return;
    const timer = window.setTimeout(() => setCount((c) => c + 1), 40);
    return () => window.clearTimeout(timer);
  }, [count]);

  return (
    <div className="bg-[#1d1e20] py-2.5 text-center font-mono text-[13px] text-white">
      <span className="text-emerald-400">&gt;&gt;</span> {TYPED.slice(0, count)}
      <span className="ml-0.5 inline-block w-2 animate-pulse bg-white align-middle leading-none">&nbsp;</span>
      <Link href="/comercial/modulos/sol" className="ml-6 text-orange-300 underline underline-offset-4 hover:text-orange-200">Saiba mais</Link>
    </div>
  );
}
