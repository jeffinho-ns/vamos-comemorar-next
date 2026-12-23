'use client';

import { motion } from 'framer-motion';
import { CheckCheck } from 'lucide-react';
import { TypingBox } from './ReserveGroup';

const MESSAGES = [
  { brand: 'Oh Freguês', logo: '/comercial/logos/fregues.png', image: '/comercial/fotos/fregues.webp', title: 'Fim de tarde no terraço', text: 'Reservas abertas para sexta e sábado.' },
  { brand: 'Highline', logo: '/comercial/logos/highline.png', image: '/comercial/fotos/highline.webp', title: 'Sábado tem DJ na Balada', text: 'Coloque seu nome na lista VIP por aqui.' },
  { brand: 'Seu Justino', logo: '/comercial/logos/justino.png', image: '/comercial/fotos/aniversario.webp', title: 'Seu aniversário é aqui 🎉', text: 'Reserve a mesa do seu grupo com antecedência.' },
];

function Message({ item }: { item: (typeof MESSAGES)[number] }) {
  return (
    <div className="overflow-hidden rounded-2xl bg-[#efeae2] shadow-2xl">
      <div className="flex items-center gap-2 bg-[#075e54] px-3 py-2 text-white">
        <span className="grid h-6 w-6 place-items-center rounded-full bg-white/90 p-0.5 text-[8px] font-bold text-slate-800">
          <img src={item.logo} alt="" className="max-h-full" />
        </span>
        <span className="text-xs font-semibold">{item.brand}</span>
      </div>
      <div className="p-3">
        <div className="max-w-[88%] rounded-lg rounded-tl-none bg-white p-1.5 shadow-sm">
          <img src={item.image} alt="" loading="lazy" className="aspect-[16/8] w-full rounded-md object-cover" />
          <p className="px-1 pt-2 text-[13px] font-semibold text-slate-900">{item.title}</p>
          <p className="px-1 pb-1 text-xs text-slate-600">{item.text}</p>
          <p className="flex items-center justify-end gap-1 px-1 text-[10px] text-slate-400">19:02 <CheckCheck className="h-3 w-3 text-sky-500" /></p>
        </div>
      </div>
    </div>
  );
}

export function CampaignStack({ prompt }: { prompt: string }) {
  return (
    <div className="relative rounded-3xl bg-gradient-to-br from-orange-100 via-white to-slate-100 px-6 pb-20 pt-8 sm:px-10">
      <div className="relative mx-auto h-[330px] max-w-[380px]">
        {MESSAGES.map((item, index) => {
          const depth = MESSAGES.length - 1 - index;
          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.7, delay: index * 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0"
              style={{ top: index * 26, scale: 1 - depth * 0.07, zIndex: index, transformOrigin: 'top center' }}
            >
              <Message item={item} />
            </motion.div>
          );
        })}
      </div>
      <TypingBox text={prompt} className="absolute bottom-5 left-5 right-5 sm:left-10 sm:right-10" />
    </div>
  );
}
