import Link from 'next/link';

const MODULES = [
  { key: 'cardapio', title: 'Cardápio digital', category: 'Experiência do cliente', image: '/apresentacao/cardapio.webp', description: 'Categorias, itens, fotos, preços e disponibilidade em um cardápio que sua equipe atualiza em segundos — com versão mobile para QR Code na mesa.', result: 'Atualize pratos e preços sem refazer PDF.', number: '01' },
  { key: 'reservas', title: 'Reservas de mesas', category: 'Operação', image: '/apresentacao/reservas.webp', description: 'Agenda, áreas, mesas, controle de capacidade, bloqueios de horário, lista de espera e gestão de chegadas.', result: 'Tenha uma visão mais clara da ocupação.', number: '02' },
  { key: 'eventos', title: 'Eventos e listas', category: 'Eventos', image: '/apresentacao/eventos-lista.webp', description: 'Organize eventos recorrentes ou especiais e mantenha as listas de convidados vinculadas à ocasião.', result: 'Deixe a equipe alinhada antes da abertura.', number: '03' },
  { key: 'checkin', title: 'Check-in', category: 'Recepção', image: '/apresentacao/checkins.webp', description: 'Apoie a conferência de convidados na porta com leitura de QR Code e registro de presença.', result: 'Agilize a entrada e organize a recepção.', number: '04' },
  { key: 'promoters', title: 'Promoters', category: 'Eventos', image: '/apresentacao/promoters.webp', description: 'Organize responsáveis, listas individuais e cortesias vinculadas aos eventos da sua casa.', result: 'Centralize o acompanhamento da operação.', number: '05' },
  { key: 'whatsapp', title: 'Canal WhatsApp', category: 'Relacionamento', image: '/apresentacao/whatsapp.webp', description: 'Acompanhe conversas em uma caixa de entrada profissional por estabelecimento com histórico centralizado.', result: 'Dê continuidade ao relacionamento.', number: '06' },
  { key: 'sol', title: 'Agente SOL', category: 'Automação', image: '/apresentacao/whatsapp.webp', description: 'Atendimento via WhatsApp com IA usando as regras e a base de conhecimento configuradas para sua casa.', result: 'Apoie a equipe nas dúvidas recorrentes.', number: '07' },
  { key: 'campanhas', title: 'Campanhas WhatsApp', category: 'Relacionamento', image: '/apresentacao/dashboard.webp', description: 'Planeje comunicações para contatos que autorizaram o recebimento via WhatsApp.', result: 'Organize o relacionamento com seus clientes.', number: '08' },
];

const BENEFITS = [
  { icon: '◈', title: 'Tudo mais conectado', text: 'Organize processos importantes em ferramentas que conversam com a rotina do estabelecimento.' },
  { icon: '↗', title: 'Mais agilidade na equipe', text: 'Reduza tarefas repetitivas e facilite o acesso às informações do dia a dia.' },
  { icon: '◎', title: 'Visão da operação', text: 'Tenha mais clareza sobre reservas, atendimento, eventos e experiência do cliente.' },
  { icon: '＋', title: 'Uma estrutura modular', text: 'Conheça as soluções e avalie o que faz sentido para o momento da sua operação.' },
];

const STEPS = [
  ['Explore', 'Conheça as soluções e veja como cada módulo pode apoiar sua operação.'],
  ['Escolha', 'Converse com nossa equipe para definir escopo, disponibilidade e dependências.'],
  ['Configure', 'Prepare estabelecimento, horários, áreas, equipe e integrações necessárias.'],
  ['Evolua', 'Acompanhe a operação e avalie novas ferramentas conforme sua necessidade.'],
];

const SEGMENTS = ['Restaurantes', 'Bares', 'Casas noturnas', 'Hamburguerias', 'Cafeterias', 'Espaços de eventos'];

export default function ComercialHome() {
  return (
    <div className="bg-white">
      <section className="relative isolate overflow-hidden bg-[radial-gradient(ellipse_at_72%_18%,rgba(255,237,213,0.85),transparent_38%),linear-gradient(135deg,#fff7ed_0%,#ffffff_48%,#f8fafc_100%)]">
        <div className="pointer-events-none absolute -right-36 top-24 -z-10 h-[34rem] w-[34rem] rounded-full border border-orange-200/60" />
        <div className="pointer-events-none absolute -right-20 top-40 -z-10 h-[26rem] w-[26rem] rounded-full border border-orange-200/40" />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 md:pb-28 md:pt-24 lg:grid-cols-[0.92fr_1.08fr] lg:px-8">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-orange-800 shadow-sm shadow-orange-100/70 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-orange-500 shadow-[0_0_0_4px_rgba(249,115,22,0.12)]" /> Tecnologia para operações que não param
            </div>
            <h1 className="mt-7 max-w-2xl text-[2.7rem] font-extrabold leading-[1.04] tracking-[-0.055em] text-slate-950 sm:text-5xl lg:text-[4.35rem]">Sua operação merece <span className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 bg-clip-text text-transparent">ir mais longe.</span></h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-slate-600">Uma plataforma para organizar reservas, cardápio, eventos, recepção e relacionamento. Menos processos espalhados. Mais clareza para sua equipe.</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/comercial/modulos" className="group inline-flex items-center justify-center gap-3 rounded-full bg-orange-600 px-7 py-4 text-sm font-bold text-white shadow-xl shadow-orange-600/25 transition duration-300 hover:-translate-y-1 hover:bg-orange-700 hover:shadow-2xl hover:shadow-orange-600/30">Explore as soluções <span className="text-lg transition-transform group-hover:translate-x-1">→</span></Link>
              <Link href="/comercial/contratar" className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white/80 px-7 py-4 text-sm font-bold text-slate-800 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-orange-300 hover:bg-white">Fale com nossa equipe</Link>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-medium text-slate-500">
              <span className="inline-flex items-center gap-2"><span className="text-emerald-600">✓</span> Soluções modulares</span>
              <span className="inline-flex items-center gap-2"><span className="text-emerald-600">✓</span> Visão integrada</span>
              <span className="inline-flex items-center gap-2"><span className="text-emerald-600">✓</span> Conheça antes de contratar</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-2xl lg:pl-3">
            <div className="absolute -inset-5 rounded-[2.7rem] bg-gradient-to-br from-orange-200/60 via-white/20 to-slate-200/70 blur-2xl" />
            <div className="relative rounded-[2rem] border border-white/90 bg-white/75 p-2.5 shadow-[0_35px_100px_-35px_rgba(15,23,42,0.32)] backdrop-blur-xl sm:p-4">
              <div className="overflow-hidden rounded-[1.45rem] border border-slate-200/80 bg-white shadow-inner">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 sm:px-5">
                  <div className="flex items-center gap-2"><span className="flex gap-1"><i className="h-2.5 w-2.5 rounded-full bg-red-300" /><i className="h-2.5 w-2.5 rounded-full bg-amber-300" /><i className="h-2.5 w-2.5 rounded-full bg-emerald-300" /></span><span className="ml-2 text-xs font-semibold text-slate-500">Agilizaiapp · Visão da operação</span></div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">Demonstração visual</span>
                </div>
                <img src="/apresentacao/reservas.webp" alt="Interface do painel de gestão de reservas Agilizaiapp" className="aspect-[16/10] w-full bg-slate-100 object-cover object-top" />
                <div className="grid grid-cols-2 gap-3 bg-slate-50 p-3 sm:gap-4 sm:p-4">
                  <Link href="/comercial/modulos/cardapio" className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-lg">
                    <img src="/apresentacao/cardapio.webp" alt="" className="h-12 w-14 rounded-lg object-cover object-top" /><span className="min-w-0"><span className="block text-xs font-bold text-slate-900">Cardápio digital</span><span className="mt-1 block text-[10px] text-orange-700">Explorar módulo ↗</span></span>
                  </Link>
                  <Link href="/comercial/modulos/reservas" className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-lg">
                    <img src="/apresentacao/dashboard.webp" alt="" className="h-12 w-14 rounded-lg object-cover object-top" /><span className="min-w-0"><span className="block text-xs font-bold text-slate-900">Reservas de mesas</span><span className="mt-1 block text-[10px] text-orange-700">Explorar módulo ↗</span></span>
                  </Link>
                </div>
              </div>
            </div>
            <div className="absolute -left-5 top-[22%] hidden rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-xl shadow-slate-900/10 backdrop-blur sm:block"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Plataforma</p><p className="mt-1 text-sm font-extrabold text-slate-900">Modular e integrada</p></div>
            <div className="absolute -bottom-7 -right-3 hidden rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-xl shadow-slate-900/10 backdrop-blur sm:block"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Sua operação</p><p className="mt-1 text-sm font-extrabold text-orange-700">Em um só lugar</p></div>
          </div>
        </div>
        <div className="border-t border-orange-100/70 bg-white/70">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-10 gap-y-3 px-5 py-5 text-xs font-bold uppercase tracking-[0.13em] text-slate-400 lg:px-8"><span>Reservas</span><span className="text-orange-300">✳</span><span>Cardápio digital</span><span className="text-orange-300">✳</span><span>Eventos</span><span className="text-orange-300">✳</span><span>Check-in</span><span className="text-orange-300">✳</span><span>Relacionamento</span></div>
        </div>
      </section>

      <section id="solucoes" className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl"><p className="text-xs font-extrabold uppercase tracking-[0.2em] text-orange-700">Um ecossistema para sua casa</p><h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">Ferramentas que acompanham <span className="text-orange-600">o seu ritmo.</span></h2></div>
          <p className="max-w-md text-base leading-7 text-slate-600">Conheça as soluções do Agilizaiapp e descubra como cada uma pode simplificar uma parte importante da experiência.</p>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {MODULES.map((module, index) => <article key={module.key} className={`group relative flex min-h-full flex-col overflow-hidden rounded-[1.65rem] border border-slate-200/80 bg-white shadow-[0_8px_30px_-20px_rgba(15,23,42,0.25)] transition duration-500 hover:-translate-y-2 hover:border-orange-200 hover:shadow-[0_28px_60px_-28px_rgba(234,88,12,0.28)] ${index === 0 ? 'xl:col-span-2 xl:grid xl:grid-cols-[1.08fr_0.92fr]' : ''}`}>
            <Link href={`/comercial/modulos/${module.key}`} className={`relative block overflow-hidden bg-slate-100 ${index === 0 ? 'min-h-64 xl:h-full' : ''}`}>
              <img src={module.image} alt={`Tela do módulo ${module.title}`} className={`h-full w-full object-cover object-top transition duration-700 group-hover:scale-[1.045] ${index === 0 ? 'aspect-[16/10] xl:absolute xl:inset-0 xl:aspect-auto' : 'aspect-[16/10]'}`} />
              <span className="absolute left-4 top-4 rounded-full border border-white/80 bg-white/90 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-700 shadow-sm backdrop-blur">{module.category}</span>
              <span className="absolute bottom-4 right-4 grid h-10 w-10 place-items-center rounded-full bg-white text-lg text-slate-900 shadow-lg transition duration-300 group-hover:rotate-45 group-hover:bg-orange-600 group-hover:text-white">↗</span>
            </Link>
            <div className="flex flex-1 flex-col p-6 sm:p-7">
              <div className="flex items-center justify-between"><span className="text-xs font-bold tracking-[0.18em] text-orange-600">{module.number}</span><span className="h-px flex-1 mx-4 bg-slate-100" /><span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Conheça</span></div>
              <h3 className="mt-5 text-2xl font-extrabold tracking-tight text-slate-950">{module.title}</h3>
              <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">{module.description}</p>
              <p className="mt-5 rounded-xl bg-orange-50/80 px-4 py-3 text-xs font-semibold text-slate-700"><span className="mr-2 text-orange-600">✦</span>{module.result}</p>
              <Link href={`/comercial/modulos/${module.key}`} className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-orange-700 transition-all group-hover:gap-3">Conhecer módulo <span>→</span></Link>
            </div>
          </article>)}
        </div>
        <div className="mt-12 text-center"><Link href="/comercial/modulos" className="inline-flex items-center gap-3 rounded-full border border-slate-300 bg-white px-7 py-3.5 text-sm font-bold text-slate-800 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-orange-300 hover:text-orange-700 hover:shadow-lg">Ver todos os módulos <span>→</span></Link></div>
      </section>

      <section className="relative overflow-hidden border-y border-slate-100 bg-slate-50 py-24">
        <div className="pointer-events-none absolute -right-20 top-0 h-96 w-96 rounded-full bg-orange-100/60 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl gap-14 px-5 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div className="max-w-xl"><p className="text-xs font-extrabold uppercase tracking-[0.2em] text-orange-700">Mais clareza para decidir</p><h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">Sua equipe focada no que realmente importa.</h2><p className="mt-6 text-base leading-8 text-slate-600">Quando os processos estão organizados, fica mais fácil atender bem, acompanhar a rotina e tomar decisões com confiança.</p><Link href="/comercial/modulos" className="mt-8 inline-flex items-center gap-2 text-sm font-extrabold text-orange-700 hover:gap-3">Descubra o que sua operação precisa <span>→</span></Link></div>
          <div className="grid gap-4 sm:grid-cols-2">{BENEFITS.map((benefit, i) => <article key={benefit.title} className={`rounded-[1.5rem] border border-white bg-white p-7 shadow-[0_12px_40px_-28px_rgba(15,23,42,0.3)] transition duration-300 hover:-translate-y-1 hover:shadow-xl ${i === 1 || i === 2 ? 'sm:translate-y-7' : ''}`}><span className="grid h-12 w-12 place-items-center rounded-2xl bg-orange-50 text-2xl text-orange-600">{benefit.icon}</span><h3 className="mt-6 text-lg font-extrabold text-slate-950">{benefit.title}</h3><p className="mt-3 text-sm leading-7 text-slate-600">{benefit.text}</p></article>)}</div>
        </div>
      </section>

      <section id="como-funciona" className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="mx-auto max-w-2xl text-center"><p className="text-xs font-extrabold uppercase tracking-[0.2em] text-orange-700">Simples de entender</p><h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-5xl">Da descoberta à sua operação.</h2><p className="mt-5 leading-7 text-slate-600">Um caminho acompanhado para entender as soluções e preparar o que faz sentido para seu estabelecimento.</p></div>
        <div className="relative mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{STEPS.map(([title, text], i) => <article key={title} className="relative rounded-[1.5rem] border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl"><div className="flex items-center justify-between"><span className="text-4xl font-black tracking-tighter text-orange-100">0{i + 1}</span><span className="grid h-10 w-10 place-items-center rounded-full bg-orange-50 text-lg font-bold text-orange-700">{['⌕', '◇', '⚙', '↗'][i]}</span></div><h3 className="mt-7 text-lg font-extrabold text-slate-950">{title}</h3><p className="mt-3 text-sm leading-7 text-slate-600">{text}</p></article>)}</div>
      </section>

      <section className="border-y border-orange-100/70 bg-[linear-gradient(110deg,#fff7ed_0%,#fff_55%,#f8fafc_100%)] py-16">
        <div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between"><div><p className="text-xs font-extrabold uppercase tracking-[0.2em] text-orange-700">Feito para diferentes operações</p><h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">Tecnologia que entende o seu segmento.</h2></div><p className="max-w-md text-sm leading-7 text-slate-600">Uma estrutura flexível para negócios de alimentação, entretenimento e eventos.</p></div><div className="mt-8 flex flex-wrap gap-3">{SEGMENTS.map((segment) => <span key={segment} className="rounded-full border border-white bg-white/90 px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-orange-200 hover:text-orange-700">{segment}</span>)}</div></div>
      </section>

      <section id="precos" className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-slate-950 px-7 py-12 text-white shadow-2xl shadow-slate-900/15 sm:px-12 lg:px-16">
          <div className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full bg-orange-500/25 blur-3xl" /><div className="pointer-events-none absolute bottom-0 right-1/3 h-48 w-48 rounded-full bg-orange-600/10 blur-3xl" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_auto]"><div className="max-w-2xl"><p className="text-xs font-extrabold uppercase tracking-[0.2em] text-orange-300">Vamos conversar?</p><h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">A próxima evolução da sua operação começa com uma conversa.</h2><p className="mt-5 leading-8 text-slate-300">Entenda escopo, disponibilidade, configuração e condições de cada solução com nossa equipe. Sem surpresas: você conhece o caminho antes de avançar.</p></div><div className="flex flex-col gap-3 sm:flex-row lg:flex-col"><Link href="/comercial/modulos" className="inline-flex items-center justify-center rounded-full bg-orange-500 px-7 py-4 text-sm font-extrabold text-white shadow-lg shadow-orange-950/30 transition hover:-translate-y-1 hover:bg-orange-400">Explorar módulos →</Link><Link href="/comercial/contratar" className="inline-flex items-center justify-center rounded-full border border-white/25 px-7 py-4 text-sm font-bold text-white transition hover:border-white hover:bg-white/10">Iniciar seleção</Link></div></div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-5 pb-24">
        <div className="text-center"><p className="text-xs font-extrabold uppercase tracking-[0.2em] text-orange-700">Dúvidas frequentes</p><h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Tudo bem explicado, desde o início.</h2></div>
        <div className="mt-10 space-y-3">{[
          ['Posso conhecer cada módulo antes de contratar?', 'Sim. Abra a página de cada módulo para ver uma apresentação, o fluxo de uso, os benefícios, requisitos e limitações.'],
          ['Quais módulos posso contratar agora?', 'A disponibilidade para contratação é apresentada conforme o catálogo comercial e pode variar. Consulte a página de cada solução ou fale com nossa equipe.'],
          ['As telas mostradas são do sistema?', 'As imagens são materiais de apresentação das interfaces do Agilizaiapp. Consulte a demonstração de cada módulo para conhecer os fluxos disponíveis.'],
          ['Posso contratar apenas os módulos de que preciso?', 'A proposta é modular. Nossa equipe ajuda a confirmar a combinação, as dependências e as condições aplicáveis à sua operação.'],
          ['Eventos inclui venda de ingressos?', 'Não. O módulo apresentado cobre organização de eventos e listas; bilheteria e venda de ingressos não estão incluídas.'],
        ].map(([question, answer]) => <details key={question} className="group rounded-2xl border border-slate-200 bg-white p-5 transition open:border-orange-200 open:shadow-lg open:shadow-orange-900/5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-left text-sm font-extrabold text-slate-900 [&::-webkit-details-marker]:hidden">{question}<span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-orange-50 text-lg text-orange-700 transition group-open:rotate-45">+</span></summary><p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600">{answer}</p></details>)}</div>
      </section>
    </div>
  );
}
