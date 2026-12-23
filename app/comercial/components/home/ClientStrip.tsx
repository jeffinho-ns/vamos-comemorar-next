import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CLIENT_LOGOS } from './content';
import { Reveal } from './Reveal';

export function ClientStrip() {
  return (
    <section className="bg-[#f2f3f6]" aria-label="Casas que usam o Agilizaiapp">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-center gap-x-14 gap-y-6 px-5 py-8 sm:px-8 lg:justify-between">
        {CLIENT_LOGOS.map((client) =>
          client.src ? (
            <img
              key={client.name}
              src={client.src}
              alt={client.name}
              loading="lazy"
              className={`${client.height} w-auto object-contain opacity-70 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0`}
            />
          ) : (
            <span key={client.name} className="text-center font-serif text-lg font-bold uppercase leading-none tracking-[.22em] text-slate-700 transition hover:text-slate-950">
              {client.name.split(' ')[0]}
              <span className="block pt-1 text-[10px] tracking-[.5em]">{client.name.split(' ').slice(1).join(' ')}</span>
            </span>
          ),
        )}
      </div>
    </section>
  );
}

const SHORTCUTS = [
  { eyebrow: 'Planos e módulos', title: 'Monte a operação da sua casa', text: 'Conheça os planos para reservar, atender e receber clientes em um só painel.', href: '/comercial#planos', image: '/apresentacao/cardapio.webp', dark: false },
  { eyebrow: 'Inteligência artificial', title: 'Coloque a SOL para atender', text: 'IA que responde, tira dúvidas e cria pré-reservas no WhatsApp da sua casa, 24 horas por dia.', href: '/comercial/modulos/sol', image: '/apresentacao/whatsapp.webp', dark: true },
];

export function ShortcutCards() {
  return (
    <section className="bg-[#f2f3f6]">
      <div className="mx-auto grid max-w-[1440px] gap-4 px-5 pb-6 sm:px-8 md:grid-cols-2">
        {SHORTCUTS.map((card, index) => (
          <Reveal key={card.title} delay={index * 0.06}>
            <Link href={card.href} className={`group flex h-full gap-5 rounded-2xl p-2 transition hover:-translate-y-0.5 hover:shadow-xl ${card.dark ? 'bg-[#141416] text-white' : 'bg-white text-slate-950'}`}>
              <div className="w-[38%] shrink-0 overflow-hidden rounded-xl">
                <img src={card.image} alt="" loading="lazy" className="h-full min-h-[150px] w-full object-cover object-left-top transition duration-700 group-hover:scale-105" />
              </div>
              <div className="flex flex-1 flex-col py-3 pr-3">
                <div className="flex items-start justify-between">
                  <p className={`font-mono text-xs uppercase tracking-wider ${card.dark ? 'text-white/80' : 'text-slate-600'}`}>{card.eyebrow}</p>
                  <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
                </div>
                <h3 className="mt-auto text-xl font-medium tracking-[-.02em]">{card.title}</h3>
                <p className={`mt-1.5 text-sm leading-6 ${card.dark ? 'text-white/75' : 'text-slate-600'}`}>{card.text}</p>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
