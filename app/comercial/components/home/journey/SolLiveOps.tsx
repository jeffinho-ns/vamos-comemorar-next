'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, CalendarCheck2, CheckCircle2, Clock3, MessageCircle, QrCode } from 'lucide-react';
import { LIVE_LINKS, LIVE_ROWS } from '../journeyContent';
import { Reveal, SectionTitle } from '../Reveal';

function StatusLabel({ progress, status }: { progress: number; status: string }) {
  if (progress === 100) return <span className="inline-flex items-center gap-1.5 text-xs text-white/70"><CheckCircle2 className="h-4 w-4 text-emerald-400" />{status}</span>;
  if (progress === 0) return <span className="inline-flex items-center gap-1.5 text-xs text-white/70"><Clock3 className="h-4 w-4" />{status}</span>;
  return <span className="text-xs text-white/60">{status}</span>;
}

export function SolLiveOps() {
  return (
    <div className="mx-auto max-w-[1200px] px-5 pt-28 sm:px-8">
      <SectionTitle dark title="Uma operação que roda sozinha, 24 horas por dia" text="Reservas, check-ins, cardápio e conversas acontecendo ao mesmo tempo, com a equipe acompanhando tudo pelo painel." />
      <div className="mt-14 grid items-center gap-10 rounded-3xl bg-[#0d0d0f] p-6 sm:p-10 lg:grid-cols-2 lg:gap-20">
        <Reveal className="relative">
          <div className="absolute -top-8 right-0 z-10 flex gap-3 rounded-2xl bg-white/15 p-3 backdrop-blur-md sm:right-6">
            {[CalendarCheck2, QrCode, MessageCircle].map((Icon, index) => (
              <span key={index} className="grid h-10 w-10 place-items-center rounded-xl bg-orange-500/90 text-white"><Icon className="h-5 w-5" /></span>
            ))}
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#1a1b1f] p-5">
            <div className="flex items-center gap-3">
              <p className="font-medium">Operação ao vivo</p>
              <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />Conectado</span>
            </div>
            <ul className="mt-4 space-y-2">
              {LIVE_ROWS.map(({ icon: Icon, label, status, progress }) => (
                <li key={label} className="flex items-center gap-3 rounded-lg bg-white/[.06] px-3 py-3 text-sm">
                  <Icon className="h-4 w-4 shrink-0 text-white/60" />
                  <span className="flex-1 truncate text-white/90">{label}</span>
                  {progress > 0 && progress < 100 ? (
                    <span className="hidden h-1.5 w-20 overflow-hidden rounded-full bg-white/10 sm:block">
                      <motion.span className="block h-full rounded-full bg-orange-500" initial={{ width: '0%' }} whileInView={{ width: `${progress}%` }} viewport={{ once: true }} transition={{ duration: 1.4, ease: 'easeOut' }} />
                    </span>
                  ) : null}
                  <StatusLabel progress={progress} status={status} />
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          {LIVE_LINKS.map((link) => (
            <Link key={link.label} href={link.href} className="group flex items-center justify-between border-b border-white/15 py-5 text-xl text-white">
              {link.label}
              <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1 group-hover:text-orange-300" />
            </Link>
          ))}
        </Reveal>
      </div>
    </div>
  );
}
