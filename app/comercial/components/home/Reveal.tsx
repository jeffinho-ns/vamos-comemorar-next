'use client';

import { motion, useReducedMotion } from 'framer-motion';

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  text,
  dark = false,
}: {
  eyebrow?: string;
  title: string;
  text?: string;
  dark?: boolean;
}) {
  return (
    <Reveal className="mx-auto max-w-3xl text-center">
      {eyebrow ? (
        <p className={`text-xs font-extrabold uppercase tracking-[.2em] ${dark ? 'text-orange-300' : 'text-orange-600'}`}>{eyebrow}</p>
      ) : null}
      <h2 className={`mt-3 text-4xl font-medium leading-[1.12] tracking-[-.035em] sm:text-[3.25rem] ${dark ? 'text-white' : 'text-[#1d1e20]'}`}>{title}</h2>
      {text ? <p className={`mx-auto mt-5 max-w-2xl text-base leading-7 ${dark ? 'text-white/80' : 'text-slate-600'}`}>{text}</p> : null}
    </Reveal>
  );
}
