'use client';

import Link from 'next/link';
import { useState } from 'react';

const LINKS = [
  { href: '/comercial#solucoes', label: 'Soluções' },
  { href: '/comercial/modulos', label: 'Módulos' },
  { href: '/comercial#como-funciona', label: 'Como funciona' },
  { href: '/comercial#precos', label: 'Preços' },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen bg-[#f7f4ef] text-slate-900 [&_a:focus-visible]:outline [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-2 [&_a:focus-visible]:outline-orange-700 [&_button:focus-visible]:outline [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-orange-700 [&_input:focus-visible]:outline [&_input:focus-visible]:outline-2 [&_input:focus-visible]:outline-offset-2 [&_input:focus-visible]:outline-orange-700 [&_select:focus-visible]:outline [&_select:focus-visible]:outline-2 [&_select:focus-visible]:outline-offset-2 [&_select:focus-visible]:outline-orange-700">
      <header className="sticky top-0 z-30 border-b border-orange-100 bg-white/75 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <Link href="/comercial" className="flex items-center gap-2 font-semibold tracking-tight">
            <span className="grid h-9 w-9 place-items-center rounded-2xl bg-orange-600 text-white">A</span>
            Agilizaiapp
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-slate-600 md:flex" aria-label="Comercial">
            {LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-orange-700">{link.label}</Link>
            ))}
          </nav>
          <div className="hidden items-center gap-3 md:flex">
            <Link href="/comercial/entrar" className="text-sm font-medium text-slate-700">Entrar</Link>
            <Link href="/comercial/contratar" className="rounded-full bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700">
              Começar agora
            </Link>
          </div>
          <button type="button" className="rounded-xl border border-slate-200 px-3 py-2 text-sm md:hidden" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
            Menu
          </button>
        </div>
        {open ? (
          <div className="space-y-3 border-t border-orange-100 px-5 py-4 md:hidden">
            {LINKS.map((link) => (
              <Link key={link.href} href={link.href} className="block" onClick={() => setOpen(false)}>{link.label}</Link>
            ))}
            <Link href="/comercial/entrar" className="block">Entrar</Link>
            <Link href="/comercial/contratar" className="inline-block rounded-full bg-orange-600 px-4 py-2 text-white">Começar agora</Link>
          </div>
        ) : null}
      </header>
      <main>{children}</main>
      <footer className="mt-20 border-t border-orange-100 bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-3">
          <div>
            <p className="font-semibold">Agilizaiapp</p>
            <p className="mt-2 text-sm text-slate-600">Soluções modulares para organizar a operação e melhorar a experiência dos seus clientes.</p>
          </div>
          <div className="text-sm text-slate-600">
            <p className="font-medium text-slate-900">Institucional</p>
            <p className="mt-2">Conheça os módulos e consulte nossa equipe sobre disponibilidade, implantação e condições comerciais.</p>
          </div>
          <div className="text-sm text-slate-600">
            <p className="font-medium text-slate-900">Já opera conosco</p>
            <Link href="/login" className="mt-2 inline-block text-orange-700 underline">Entrar no painel operacional</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
