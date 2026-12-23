import Link from 'next/link';
import { CommercialHeroCarousel } from './components/CommercialHeroCarousel';

const MODULES = [
  { key: 'reservas', name: 'Reservas de mesas', category: 'Operação', image: '/apresentacao/reservas.webp', intro: 'Controle a agenda e a ocupação da sua casa com regras claras para cada ambiente.', features: ['Agenda de reservas por data e horário', 'Cadastro e gestão de áreas e mesas', 'Capacidade por ambiente e período', 'Bloqueios de datas, horários e áreas', 'Lista de espera e controle de chegadas', 'Registro de clientes sem reserva (walk-in)', 'Organização de grupos e aniversários'], ideal: 'Bares, restaurantes, rooftops e casas com operação de reservas.', status: 'Sob consulta' },
  { key: 'cardapio', name: 'Cardápio digital', category: 'Experiência do cliente', image: '/apresentacao/cardapio.webp', intro: 'Apresente seu menu em uma experiência digital bonita, acessível e simples de atualizar.', features: ['Categorias e subcategorias', 'Cadastro de produtos, descrições e preços', 'Fotos e galeria de produtos', 'Controle para pausar itens esgotados', 'Organização de bebidas, pratos e cartas', 'Acesso por link e QR Code', 'Experiência adaptada para celular'], ideal: 'Restaurantes, bares, hamburguerias e operações de alimentação.', status: 'Sob consulta' },
  { key: 'eventos', name: 'Eventos e listas', category: 'Eventos', image: '/apresentacao/eventos-lista.webp', intro: 'Organize eventos especiais ou recorrentes e mantenha os convidados vinculados a cada ocasião.', features: ['Cadastro e organização de eventos', 'Listas de convidados por evento', 'Consulta de nomes e responsáveis', 'Informações centralizadas para a equipe', 'Preparação da operação de recepção'], ideal: 'Casas noturnas, bares com programação e espaços de eventos.', status: 'Sob consulta' },
  { key: 'checkin', name: 'Check-in e QR Code', category: 'Recepção', image: '/apresentacao/checkins.webp', intro: 'Dê mais agilidade à conferência de convidados e ao registro de presença na entrada.', features: ['Consulta de convidados', 'Leitura e validação de QR Code', 'Registro de presença', 'Acompanhamento de quem já entrou', 'Fluxo integrado a listas compatíveis'], ideal: 'Operações com lista de convidados, eventos e recepção.', status: 'Sob consulta', dependency: 'Depende de Eventos ou Reservas.' },
  { key: 'promoters', name: 'Promoters', category: 'Eventos', image: '/apresentacao/promoters.webp', intro: 'Centralize os responsáveis pela divulgação e as listas relacionadas aos eventos da casa.', features: ['Vínculo de promoters aos eventos', 'Organização de responsáveis', 'Acompanhamento de listas associadas', 'Visão operacional por evento', 'Organização de cortesias relacionadas'], ideal: 'Casas com promoters e divulgação de eventos.', status: 'Sob consulta', dependency: 'Depende do módulo Eventos.' },
  { key: 'whatsapp', name: 'Canal WhatsApp', category: 'Relacionamento', image: '/apresentacao/whatsapp.webp', intro: 'Centralize as conversas recebidas e organize a continuidade do atendimento da sua equipe.', features: ['Caixa de entrada por estabelecimento', 'Histórico e contexto das conversas', 'Organização do atendimento em equipe', 'Continuidade entre atendimento automatizado e humano', 'Configuração de canal e provedor compatíveis'], ideal: 'Negócios que recebem reservas e dúvidas pelo WhatsApp.', status: 'Sob consulta', dependency: 'Ativação assistida, sujeita a configuração e aprovações externas.' },
  { key: 'sol', name: 'Agente SOL com IA', category: 'Automação', image: '/apresentacao/whatsapp.webp', intro: 'Apoie o atendimento com respostas baseadas nas informações e regras configuradas para sua casa.', features: ['Base de conhecimento do estabelecimento', 'Respostas para dúvidas recorrentes', 'Orientações sobre funcionamento e reservas', 'Atendimento assistido no canal conectado', 'Ajustes de conteúdo e regras de atendimento'], ideal: 'Equipes que desejam automatizar parte das dúvidas recebidas.', status: 'Sob consulta', dependency: 'Depende de Canal WhatsApp e configuração da base de conhecimento.' },
  { key: 'campanhas', name: 'Campanhas WhatsApp', category: 'Relacionamento', image: '/apresentacao/dashboard.webp', intro: 'Planeje comunicações para clientes que autorizaram receber mensagens da sua empresa.', features: ['Organização de campanhas', 'Uso de modelos de mensagem', 'Planejamento de comunicações', 'Atenção a opt-in e regras do canal', 'Templates aprovados quando exigidos'], ideal: 'Estabelecimentos que trabalham relacionamento e comunicação recorrente.', status: 'Sob consulta', dependency: 'Depende de Canal WhatsApp, opt-in e políticas da Meta.' },
];

const FAQ = [
  ['Posso contratar apenas um módulo?', 'A proposta do Agilizaiapp é modular. Você pode conversar com a equipe para entender a disponibilidade, os requisitos e a configuração do módulo que faz sentido para sua operação.'],
  ['Os módulos têm preço fixo?', 'A disponibilidade e as condições comerciais são confirmadas pela equipe. Não exibimos preços que ainda não estejam liberados oficialmente para contratação.'],
  ['Posso combinar módulos?', 'Sim, a arquitetura é modular e alguns recursos possuem dependências. Por exemplo, Check-in e Promoters dependem de módulos operacionais relacionados.'],
  ['O Agente SOL funciona sem WhatsApp?', 'Não. O Agente SOL depende de um Canal WhatsApp conectado e de uma base de conhecimento configurada para o estabelecimento.'],
  ['O sistema serve para mais de um tipo de estabelecimento?', 'As soluções foram pensadas para bares, restaurantes, rooftops, casas noturnas e espaços de eventos, respeitando a configuração de cada operação.'],
  ['Como começo?', 'Explore os módulos e fale com a equipe. Vamos entender sua operação, confirmar a disponibilidade e orientar a configuração necessária.'],
];

const CLIENTS = ['Seu Justino', 'Pracinha do Seu Justino', 'Reserva Rooftop', 'Highline', 'Oh Freguês'];

export default function ComercialHome() {
  return (
    <div className="bg-white text-slate-900">
      <CommercialHeroCarousel />
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-[1500px] flex-col gap-5 px-5 py-8 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:px-14">
          <div className="max-w-xs"><p className="text-xs font-extrabold uppercase tracking-[.18em] text-orange-600">Na operação real</p><p className="mt-1 text-sm text-slate-500">Soluções utilizadas por estabelecimentos que confiam no Agilizaiapp.</p></div>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4 lg:gap-x-12">{CLIENTS.map((client) => <span key={client} className="text-base font-black tracking-tight text-slate-400 transition hover:text-slate-800 sm:text-lg">{client}</span>)}</div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1500px] px-5 py-20 sm:px-8 lg:px-14 lg:py-28">
        <div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr] lg:items-end">
          <div><p className="text-xs font-extrabold uppercase tracking-[.2em] text-orange-600">Uma plataforma. Várias possibilidades.</p><h2 className="mt-4 text-4xl font-extrabold leading-[1.08] tracking-[-.045em] text-slate-950 sm:text-5xl">Tudo o que sua operação precisa para funcionar melhor.</h2></div>
          <p className="max-w-2xl text-lg leading-8 text-slate-600 lg:justify-self-end">Do primeiro contato à experiência na mesa e na porta, conheça módulos que ajudam sua equipe a organizar processos, ganhar visibilidade e atender melhor.</p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[['01','Organização','Tenha processos e informações importantes em fluxos mais claros.'],['02','Agilidade','Facilite tarefas recorrentes e a rotina das equipes.'],['03','Experiência','Ofereça jornadas digitais mais simples para seus clientes.'],['04','Visibilidade','Acompanhe pontos importantes da operação em um só ambiente.']].map(([n,t,d]) => <article key={n} className="border-t-2 border-orange-500 bg-slate-50 p-7 transition duration-300 hover:-translate-y-1 hover:bg-orange-50"><span className="text-sm font-black text-orange-600">{n}</span><h3 className="mt-6 text-xl font-extrabold">{t}</h3><p className="mt-3 text-sm leading-7 text-slate-600">{d}</p></article>)}
        </div>
      </section>

      <section id="solucoes" className="bg-[#f5f7fa] py-20 lg:py-28">
        <div className="mx-auto w-full max-w-[1500px] px-5 sm:px-8 lg:px-14">
          <div className="mx-auto max-w-3xl text-center"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-orange-600">Conheça os módulos</p><h2 className="mt-4 text-4xl font-extrabold tracking-[-.04em] sm:text-5xl">Escolha as soluções certas para sua casa.</h2><p className="mt-5 text-lg leading-8 text-slate-600">Cada módulo tem um papel específico. Veja o que está incluído, como funciona e quais recursos podem apoiar seu dia a dia.</p></div>
          <div className="mt-14 grid items-stretch gap-6 md:grid-cols-2 xl:grid-cols-3">
            {MODULES.map((module, index) => <article key={module.key} className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_12px_40px_-30px_rgba(15,23,42,.35)] transition duration-300 hover:-translate-y-1.5 hover:border-orange-300 hover:shadow-[0_24px_65px_-30px_rgba(15,23,42,.35)]">
              <div className="relative overflow-hidden bg-slate-100"><img src={module.image} alt={`Interface do módulo ${module.name}`} className="aspect-[16/9] w-full object-cover object-top transition duration-700 group-hover:scale-[1.04]" /><span className="absolute left-4 top-4 rounded-md bg-white/95 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-700 shadow">{module.category}</span></div>
              <div className="flex flex-1 flex-col p-7">
                <div className="flex items-center justify-between gap-3"><span className="text-xs font-bold uppercase tracking-widest text-orange-600">Solução {String(index+1).padStart(2,'0')}</span><span className="rounded-full bg-amber-50 px-3 py-1 text-[10px] font-bold text-amber-800">{module.status}</span></div>
                <h3 className="mt-4 text-2xl font-extrabold tracking-tight">{module.name}</h3><p className="mt-3 min-h-[72px] text-sm leading-7 text-slate-600">{module.intro}</p>
                <div className="mt-6 border-t border-slate-100 pt-5"><p className="text-xs font-extrabold uppercase tracking-widest text-slate-500">O que este módulo oferece</p><ul className="mt-4 space-y-3">{module.features.map(feature => <li key={feature} className="flex gap-3 text-sm leading-6 text-slate-700"><span className="mt-0.5 font-black text-emerald-600">✓</span><span>{feature}</span></li>)}</ul></div>
                <div className="mt-6 rounded-xl bg-slate-50 p-4"><p className="text-[10px] font-extrabold uppercase tracking-widest text-slate-500">Ideal para</p><p className="mt-2 text-sm leading-6 text-slate-700">{module.ideal}</p>{'dependency' in module && module.dependency ? <p className="mt-2 text-xs leading-5 text-amber-800">{module.dependency}</p> : null}</div>
                <div className="mt-auto pt-6"><Link href={`/comercial/modulos/${module.key}`} className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 py-3.5 text-sm font-extrabold text-slate-900 transition hover:border-orange-500 hover:bg-orange-500 hover:text-white">Ver detalhes do módulo <span aria-hidden>→</span></Link></div>
              </div>
            </article>)}
          </div>
          <p className="mt-8 text-center text-xs leading-6 text-slate-500">Disponibilidade, dependências e condições comerciais são confirmadas pela equipe antes da contratação.</p>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-[1500px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:items-center lg:px-14 lg:py-28">
        <div><p className="text-xs font-extrabold uppercase tracking-[.2em] text-orange-600">Feito para sua rotina</p><h2 className="mt-4 text-4xl font-extrabold leading-tight tracking-[-.04em] sm:text-5xl">Tecnologia que acompanha o ritmo da sua casa.</h2><p className="mt-6 text-lg leading-8 text-slate-600">Cada estabelecimento tem sua dinâmica. Por isso, o Agilizaiapp combina módulos e configurações conforme os processos, as equipes e a experiência que você quer oferecer.</p><Link href="/comercial/modulos" className="mt-8 inline-flex items-center gap-3 rounded-xl bg-orange-500 px-7 py-4 text-sm font-extrabold text-white transition hover:-translate-y-1 hover:bg-orange-600">Explorar todas as soluções <span>→</span></Link></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="overflow-hidden rounded-2xl bg-slate-100 sm:col-span-2"><img src="/apresentacao/dashboard.webp" alt="Visão de gestão do Agilizaiapp" className="aspect-[16/8] w-full object-cover object-top" /></div>
          <div className="rounded-2xl bg-[#101827] p-7 text-white"><span className="text-3xl font-black text-orange-400">01</span><h3 className="mt-5 text-xl font-extrabold">Comece pelo essencial</h3><p className="mt-3 text-sm leading-7 text-slate-300">Identifique os processos que mais precisam de organização agora.</p></div>
          <div className="rounded-2xl bg-orange-50 p-7"><span className="text-3xl font-black text-orange-500">02</span><h3 className="mt-5 text-xl font-extrabold">Evolua no seu ritmo</h3><p className="mt-3 text-sm leading-7 text-slate-600">Conheça módulos complementares quando a operação estiver pronta.</p></div>
        </div>
      </section>

      <section id="faq" className="bg-[#101827] py-20 text-white lg:py-24">
        <div className="mx-auto grid w-full max-w-[1500px] gap-10 px-5 sm:px-8 lg:grid-cols-[.85fr_1.15fr] lg:px-14">
          <div><p className="text-xs font-extrabold uppercase tracking-[.2em] text-orange-300">Perguntas frequentes</p><h2 className="mt-4 text-4xl font-extrabold tracking-[-.04em] sm:text-5xl">Tudo mais claro antes de começar.</h2><p className="mt-5 max-w-md leading-7 text-slate-300">Entenda como funcionam os módulos, a contratação e as configurações necessárias.</p><Link href="/comercial/contratar" className="mt-8 inline-flex rounded-xl bg-orange-500 px-6 py-3.5 text-sm font-extrabold text-white transition hover:bg-orange-400">Fale com a equipe</Link></div>
          <div className="divide-y divide-white/15 border-y border-white/15">{FAQ.map(([q,a]) => <details key={q} className="group py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-base font-bold marker:hidden">{q}<span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/25 text-xl text-orange-300 transition group-open:rotate-45">+</span></summary><p className="max-w-2xl pt-4 pr-10 text-sm leading-7 text-slate-300">{a}</p></details>)}</div>
        </div>
      </section>
      <section id="precos" className="bg-orange-500 px-5 py-16 text-center text-white sm:px-8 lg:py-20"><p className="text-xs font-extrabold uppercase tracking-[.2em] text-orange-100">Pronto para organizar sua operação?</p><h2 className="mx-auto mt-4 max-w-4xl text-4xl font-extrabold tracking-[-.04em] sm:text-5xl">Vamos encontrar a combinação ideal para o seu negócio.</h2><p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-orange-50">Converse com nossa equipe, tire suas dúvidas e entenda a disponibilidade de cada solução.</p><Link href="/comercial/contratar" className="mt-8 inline-flex rounded-xl bg-white px-8 py-4 text-sm font-extrabold text-orange-700 shadow-xl transition hover:-translate-y-1 hover:bg-orange-50">Conversar com a equipe <span className="ml-3">→</span></Link></section>
    </div>
  );
}
