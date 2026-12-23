'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';

const slides = [
  { eyebrow: 'Gestão de reservas', title: 'Sua casa cheia. Sua operação sob controle.', text: 'Organize agenda, áreas, mesas, capacidade e chegadas em uma única visão para a equipe.', image: '/apresentacao/reservas.webp', cta: 'Conhecer reservas', href: '/comercial/modulos/reservas', note: 'Agenda • áreas • mesas • lista de espera' },
  { eyebrow: 'Cardápio digital', title: 'Uma experiência melhor começa na mesa.', text: 'Apresente pratos, bebidas, fotos e preços em um cardápio digital que sua equipe consegue atualizar.', image: '/apresentacao/cardapio.webp', cta: 'Conhecer cardápio', href: '/comercial/modulos/cardapio', note: 'Categorias • fotos • preços • QR Code' },
  { eyebrow: 'Eventos e recepção', title: 'Da lista à entrada, tudo mais organizado.', text: 'Prepare eventos, organize convidados e facilite a conferência de presença na recepção.', image: '/apresentacao/checkins.webp', cta: 'Conhecer eventos', href: '/comercial/modulos/eventos', note: 'Eventos • convidados • check-in' },
  { eyebrow: 'Relacionamento', title: 'Conecte atendimento e experiência.', text: 'Centralize conversas e conheça ferramentas para apoiar o relacionamento com os clientes pelo WhatsApp.', image: '/apresentacao/whatsapp.webp', cta: 'Conhecer WhatsApp', href: '/comercial/modulos/whatsapp', note: 'Conversas • histórico • atendimento assistido' },
];

export function CommercialHeroCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacted, setInteracted] = useState(false);
  const slide = slides[active];

  useEffect(() => {
    if (paused || interacted) return;
    const timer = window.setInterval(() => setActive((current) => (current + 1) % slides.length), 6500);
    return () => window.clearInterval(timer);
  }, [paused, interacted]);

  const go = (index: number) => {
    setActive((index + slides.length) % slides.length);
    setInteracted(true);
  };

  return (
    <section aria-label="Destaques das soluções Agilizaiapp" className="relative overflow-hidden bg-[#101827] text-white" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false); }}>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_12%_20%,rgba(255,116,48,.2),transparent_36%),linear-gradient(110deg,#101827,#17243a_55%,#111827)]" />
      <div className="relative mx-auto grid min-h-[610px] w-full max-w-[1500px] items-center gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[.92fr_1.08fr] lg:px-14 lg:py-20">
        <div className="relative z-10 max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-bold uppercase tracking-[.17em] text-orange-200"><span className="h-2 w-2 rounded-full bg-orange-400" /> {slide.eyebrow}</p>
          <h1 className="mt-7 text-[2.7rem] font-extrabold leading-[1.04] tracking-[-.055em] sm:text-6xl xl:text-[4.6rem]">{slide.title}</h1>
          <p className="mt-7 max-w-xl text-lg leading-8 text-slate-300 sm:text-xl">{slide.text}</p>
          <p className="mt-6 text-sm font-semibold tracking-wide text-orange-200">{slide.note}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link href={slide.href} className="inline-flex items-center gap-3 rounded-xl bg-orange-500 px-7 py-4 text-sm font-extrabold text-white shadow-xl shadow-orange-950/30 transition hover:-translate-y-1 hover:bg-orange-400">{slide.cta}<span aria-hidden>→</span></Link>
            <Link href="/comercial/modulos" className="inline-flex items-center rounded-xl border border-white/25 px-7 py-4 text-sm font-bold text-white transition hover:bg-white/10">Ver todas as soluções</Link>
          </div>
          <div className="mt-12 flex items-center gap-3" aria-label="Navegação do carrossel">
            {slides.map((item, index) => <button key={item.eyebrow} type="button" aria-label={`Ir para destaque ${index + 1}: ${item.eyebrow}`} aria-current={active === index ? 'true' : undefined} onClick={() => go(index)} className={`h-1.5 rounded-full transition-all duration-300 ${active === index ? 'w-12 bg-orange-400' : 'w-6 bg-white/30 hover:bg-white/70'}`} />)}
            <span className="ml-2 text-xs tabular-nums text-slate-400">0{active + 1} / 0{slides.length}</span>
            <div className="ml-auto flex gap-2">
              <button type="button" aria-label="Slide anterior" onClick={() => go(active - 1)} className="grid h-11 w-11 place-items-center rounded-full border border-white/25 text-xl transition hover:bg-white/10">‹</button>
              <button type="button" aria-label="Próximo slide" onClick={() => go(active + 1)} className="grid h-11 w-11 place-items-center rounded-full border border-white/25 text-xl transition hover:bg-white/10">›</button>
            </div>
          </div>
        </div>
        <div className="relative">
          <div className="absolute -inset-8 rounded-[3rem] bg-orange-500/15 blur-3xl" />
          <div className="relative rounded-[1.8rem] border border-white/15 bg-white/10 p-2 shadow-[0_40px_100px_-35px_rgba(0,0,0,.7)] backdrop-blur-sm sm:p-3">
            <div className="flex items-center justify-between rounded-t-2xl bg-[#f8fafc] px-5 py-3 text-slate-700">
              <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-red-400"/><span className="h-2.5 w-2.5 rounded-full bg-amber-400"/><span className="h-2.5 w-2.5 rounded-full bg-emerald-400"/></div>
              <span className="text-xs font-bold">AGILIZAIAPP · PAINEL DE GESTÃO</span><span className="text-[10px] font-bold text-emerald-700">VISÃO DO SISTEMA</span>
            </div>
            <div className="relative aspect-[16/10] overflow-hidden rounded-b-xl bg-slate-100">
              <Image key={slide.image} src={slide.image} alt={`Tela ilustrativa do módulo ${slide.eyebrow} Agilizaiapp`} fill priority sizes="(max-width: 1024px) 100vw, 55vw" className="object-cover object-top transition duration-700" />
            </div>
          </div>
          <div className="absolute -bottom-6 -left-4 hidden rounded-2xl border border-white/15 bg-[#202e42] px-5 py-4 shadow-2xl sm:block"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Plataforma</p><p className="mt-1 text-sm font-extrabold">Soluções conectadas</p></div>
          <div className="absolute -right-4 top-8 hidden rounded-2xl border border-white/15 bg-white px-5 py-4 text-slate-900 shadow-2xl sm:block"><p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Experiência</p><p className="mt-1 text-sm font-extrabold">Feita para sua operação</p></div>
        </div>
      </div>
    </section>
  );
}
