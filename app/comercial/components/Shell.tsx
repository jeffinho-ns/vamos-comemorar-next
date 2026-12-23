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
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Link href="/comercial" className="group flex items-center gap-3" aria-label="Agilizaiapp - início">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-orange-500 to-orange-700 text-lg font-black text-white shadow-lg shadow-orange-500/25 transition duration-300 group-hover:-rotate-6 group-hover:scale-105">A</span>
            <span className="text-xl font-extrabold tracking-tight text-slate-950">agilizai<span className="text-orange-600">app</span></span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 lg:flex" aria-label="Navegação comercial">
            {LINKS.map((link) => <Link key={link.href} href={link.href} className="transition-colors hover:text-orange-600">{link.label}</Link>)}
          </nav>
          <div className="hidden items-center gap-5 lg:flex">
            <Link href="/comercial/entrar" className="text-sm font-semibold text-slate-700 transition hover:text-orange-600">Entrar</Link>
            <Link href="/comercial/contratar" className="group inline-flex items-center gap-2 rounded-full bg-orange-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-orange-600/20 transition duration-300 hover:-translate-y-0.5 hover:bg-orange-700 hover:shadow-xl hover:shadow-orange-600/25">Conhecer soluções <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span></Link>
          </div>
          <button type="button" className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm lg:hidden" aria-expanded={open} aria-controls="commercial-mobile-nav" onClick={() => setOpen((value) => !value)}>{open ? 'Fechar' : 'Menu'}</button>
        </div>
        {open ? <nav id="commercial-mobile-nav" className="space-y-1 border-t border-slate-100 bg-white px-5 py-4 shadow-xl lg:hidden" aria-label="Navegação mobile">
          {LINKS.map((link) => <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-3 text-sm font-semibold text-slate-700 transition hover:bg-orange-50 hover:text-orange-700">{link.label}</Link>)}
          <Link href="/comercial/entrar" onClick={() => setOpen(false)} className="block rounded-xl px-3 py-3 text-sm font-semibold text-slate-700">Entrar</Link>
          <Link href="/comercial/contratar" onClick={() => setOpen(false)} className="mt-2 block rounded-xl bg-orange-600 px-4 py-3 text-center text-sm font-bold text-white">Conhecer soluções</Link>
        </nav> : null}
      </header>
      <main>{children}</main>
      <footer className="mt-24 border-t border-slate-200 bg-slate-50">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
          <div>
            <Link href="/comercial" className="inline-flex items-center gap-2 text-xl font-extrabold tracking-tight">agilizai<span className="text-orange-600">app</span></Link>
            <p className="mt-4 max-w-sm text-sm leading-7 text-slate-600">Tecnologia para simplificar a operação, conectar equipes e melhorar a experiência dos clientes.</p>
          </div>
          <div><p className="text-sm font-bold text-slate-950">Explore</p><div className="mt-4 space-y-3 text-sm text-slate-600"><Link className="block transition hover:text-orange-600" href="/comercial/modulos">Todos os módulos</Link><Link className="block transition hover:text-orange-600" href="/comercial#como-funciona">Como funciona</Link><Link className="block transition hover:text-orange-600" href="/comercial/contratar">Fale com a equipe</Link></div></div>
          <div><p className="text-sm font-bold text-slate-950">Já é cliente?</p><p className="mt-4 text-sm leading-6 text-slate-600">Acesse seu ambiente de gestão e continue sua operação.</p><Link href="/login" className="mt-4 inline-flex text-sm font-bold text-orange-700 transition hover:text-orange-800">Entrar no painel operacional →</Link></div>
        </div>
        <div className="border-t border-slate-200"><div className="mx-auto max-w-7xl px-5 py-5 text-xs text-slate-500 lg:px-8">© {new Date().getFullYear()} Agilizaiapp. Todos os direitos reservados.</div></div>
      </footer>
    </div>
  );
}
