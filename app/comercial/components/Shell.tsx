'use client';

import Link from 'next/link';
import { useState } from 'react';

const LINKS = [
  { href: '/comercial#solucoes', label: 'Soluções' },
  { href: '/comercial/modulos', label: 'Módulos' },
  { href: '/comercial#como-funciona', label: 'Como funciona' },
  { href: '/comercial#precos', label: 'Fale com a equipe' },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-slate-900 antialiased selection:bg-orange-100 selection:text-orange-950 [&_a:focus-visible]:outline [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-4 [&_a:focus-visible]:outline-orange-600 [&_button:focus-visible]:outline [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-4 [&_button:focus-visible]:outline-orange-600">
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-[1500px] items-center justify-between px-5 py-4 sm:px-8 lg:px-14">
          <Link href="/comercial" className="group flex items-center gap-3" aria-label="Agilizaiapp - início"><span className="grid h-11 w-11 place-items-center rounded-xl bg-orange-500 text-xl font-black text-white shadow-lg shadow-orange-500/20 transition group-hover:-rotate-6">A</span><span className="text-[1.35rem] font-extrabold tracking-tight text-slate-950">agilizai<span className="text-orange-500">app</span></span></Link>
          <nav className="hidden items-center gap-9 text-sm font-semibold text-slate-600 lg:flex" aria-label="Navegação comercial">{LINKS.map(link => <Link key={link.href} href={link.href} className="relative py-2 transition hover:text-orange-600">{link.label}</Link>)}</nav>
          <div className="hidden items-center gap-6 lg:flex"><Link href="/comercial/entrar" className="text-sm font-bold text-slate-700 transition hover:text-orange-600">Entrar</Link><Link href="/comercial/contratar" className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-orange-500/20 transition hover:-translate-y-0.5 hover:bg-orange-600">Fale com um especialista <span>→</span></Link></div>
          <button type="button" className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold lg:hidden" aria-expanded={open} aria-controls="commercial-mobile-nav" onClick={() => setOpen(value => !value)}>{open ? 'Fechar' : 'Menu'}</button>
        </div>
        {open ? <nav id="commercial-mobile-nav" className="space-y-1 border-t border-slate-100 bg-white px-5 py-4 shadow-xl lg:hidden" aria-label="Navegação mobile">{LINKS.map(link => <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-orange-50">{link.label}</Link>)}<Link href="/comercial/entrar" onClick={() => setOpen(false)} className="block rounded-lg px-3 py-3 text-sm font-semibold">Entrar</Link><Link href="/comercial/contratar" onClick={() => setOpen(false)} className="mt-2 block rounded-xl bg-orange-500 px-4 py-3 text-center text-sm font-extrabold text-white">Fale com um especialista</Link></nav> : null}
      </header>
      <main>{children}</main>
      <footer className="border-t border-slate-200 bg-[#f5f7fa]">
        <div className="mx-auto grid w-full max-w-[1500px] gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1.5fr_1fr_1fr_1fr] lg:px-14">
          <div><Link href="/comercial" className="inline-flex items-center gap-2 text-2xl font-extrabold tracking-tight">agilizai<span className="text-orange-500">app</span></Link><p className="mt-5 max-w-sm text-sm leading-7 text-slate-600">Tecnologia para conectar processos, equipes e experiências em bares, restaurantes, rooftops e espaços de eventos.</p></div>
          <div><p className="text-sm font-extrabold">Plataforma</p><div className="mt-5 space-y-3 text-sm text-slate-600"><Link className="block hover:text-orange-600" href="/comercial/modulos">Todos os módulos</Link><Link className="block hover:text-orange-600" href="/comercial#solucoes">Soluções</Link><Link className="block hover:text-orange-600" href="/comercial/contratar">Como contratar</Link></div></div>
          <div><p className="text-sm font-extrabold">Atendimento</p><div className="mt-5 space-y-3 text-sm text-slate-600"><Link className="block hover:text-orange-600" href="/comercial/contratar">Fale com a equipe</Link><Link className="block hover:text-orange-600" href="/comercial/entrar">Área do cliente</Link></div></div>
          <div><p className="text-sm font-extrabold">Já é cliente?</p><p className="mt-5 text-sm leading-6 text-slate-600">Acesse seu ambiente de gestão e continue sua operação.</p><Link href="/login" className="mt-4 inline-flex text-sm font-extrabold text-orange-600 hover:text-orange-700">Entrar no painel →</Link></div>
        </div>
        <div className="border-t border-slate-200"><div className="mx-auto w-full max-w-[1500px] px-5 py-6 text-xs text-slate-500 sm:px-8 lg:px-14">© {new Date().getFullYear()} Agilizaiapp. Todos os direitos reservados.</div></div>
      </footer>
    </div>
  );
}
