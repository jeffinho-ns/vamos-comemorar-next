'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ChevronDown, Headset, Menu, UserRound, X } from 'lucide-react';
import { NAV_MODULES } from './navModules';
import { ShellFooter } from './ShellFooter';
import { AnnouncementBar } from './shell/AnnouncementBar';
import { AskBar } from './shell/AskBar';

const LINKS = [
  { href: '/comercial#planos', label: 'Planos' },
  { href: '/comercial#solucoes', label: 'Como funciona' },
  { href: '/comercial#faq', label: 'Perguntas frequentes' },
];

const DARK_HERO_ROUTES = ['/comercial', '/comercial/modulos'];

function ModulesMenu() {
  return (
    <div className="group relative">
      <Link href="/comercial/modulos" className="flex items-center gap-1 py-2">
        Módulos <ChevronDown className="h-4 w-4 transition group-hover:rotate-180" />
      </Link>
      <div className="invisible absolute left-0 top-full w-[560px] translate-y-2 pt-3 opacity-0 transition duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
        <div className="grid grid-cols-2 gap-1 rounded-2xl border border-slate-200 bg-white p-3 text-slate-900 shadow-2xl">
          {NAV_MODULES.map(({ key, name, text, icon: Icon }) => (
            <Link key={key} href={`/comercial/modulos/${key}`} className="flex items-start gap-3 rounded-xl p-3 transition hover:bg-orange-50">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-orange-100 text-orange-600"><Icon className="h-4 w-4" /></span>
              <span>
                <span className="block text-sm font-semibold">{name}</span>
                <span className="block text-xs font-normal text-slate-500">{text}</span>
              </span>
            </Link>
          ))}
          <Link href="/comercial/modulos" className="col-span-2 mt-1 rounded-xl bg-slate-50 p-3 text-center text-sm font-semibold transition hover:bg-slate-100">Ver todos os módulos →</Link>
        </div>
      </div>
    </div>
  );
}

function useDarkHeader() {
  const pathname = usePathname();
  const [atTop, setAtTop] = useState(true);
  useEffect(() => {
    const onScroll = () => setAtTop(window.scrollY < 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return atTop && DARK_HERO_ROUTES.includes(pathname || '');
}

export function Shell({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const dark = useDarkHeader() && !open;

  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased selection:bg-orange-100 selection:text-orange-950 [&_a:focus-visible]:outline [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-offset-4 [&_a:focus-visible]:outline-orange-600 [&_button:focus-visible]:outline [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-4 [&_button:focus-visible]:outline-orange-600">
      <header className="sticky top-0 z-40">
        <AnnouncementBar />
        <div className={`transition-colors duration-300 ${dark ? 'bg-[#120f1d] text-white' : 'bg-white text-slate-900 shadow-[0_4px_20px_-8px_rgba(15,23,42,.18)]'}`}>
          <div className="mx-auto flex h-[64px] max-w-[1440px] items-center justify-between px-5 sm:px-8">
            <div className="flex items-center gap-10">
              <Link href="/comercial" className="group flex items-center gap-2.5" aria-label="Agilizaiapp - início">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-orange-500 text-base font-black text-white transition group-hover:-rotate-6">A</span>
                <span className="text-lg font-bold tracking-tight">agilizai<span className="text-orange-500">app</span></span>
              </Link>
              <nav className="hidden items-center gap-7 text-sm font-medium lg:flex" aria-label="Navegação comercial">
                <ModulesMenu />
                {LINKS.map((link) => <Link key={link.href} href={link.href} className="py-2 transition hover:text-orange-500">{link.label}</Link>)}
              </nav>
            </div>
            <div className="hidden items-center gap-4 lg:flex">
              <Link href="/comercial/contratar" className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-sm font-semibold transition ${dark ? 'border-orange-400/70 hover:bg-white/10' : 'border-orange-400 hover:bg-orange-50'}`}>
                <span className="grid h-6 w-6 place-items-center rounded-md bg-orange-500 text-white"><Headset className="h-3.5 w-3.5" /></span>
                Fale com um especialista
              </Link>
              <Link href="/comercial/entrar" aria-label="Entrar" className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-slate-500/15"><UserRound className="h-5 w-5" /></Link>
            </div>
            <button type="button" className="rounded-lg p-2 lg:hidden" aria-label={open ? 'Fechar menu' : 'Abrir menu'} aria-expanded={open} aria-controls="commercial-mobile-nav" onClick={() => setOpen((value) => !value)}>
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
        {open ? (
          <nav id="commercial-mobile-nav" className="max-h-[calc(100vh-104px)] overflow-y-auto border-t border-slate-100 bg-white px-5 py-4 shadow-xl lg:hidden" aria-label="Navegação mobile">
            <p className="px-3 pb-1 pt-2 text-xs font-bold uppercase tracking-wider text-slate-400">Módulos</p>
            <div className="grid grid-cols-2 gap-1">
              {NAV_MODULES.map(({ key, name }) => <Link key={key} href={`/comercial/modulos/${key}`} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm text-slate-700 hover:bg-orange-50">{name}</Link>)}
            </div>
            <div className="mt-3 border-t border-slate-100 pt-3">
              {LINKS.map((link) => <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-orange-50">{link.label}</Link>)}
              <Link href="/comercial/entrar" onClick={() => setOpen(false)} className="block rounded-lg px-3 py-3 text-sm font-semibold">Entrar</Link>
              <Link href="/comercial/contratar" onClick={() => setOpen(false)} className="mt-2 block rounded-xl bg-orange-500 px-4 py-3 text-center text-sm font-bold text-white">Fale com um especialista</Link>
            </div>
          </nav>
        ) : null}
      </header>
      <main className="overflow-x-clip">{children}</main>
      <ShellFooter />
      <AskBar />
    </div>
  );
}
