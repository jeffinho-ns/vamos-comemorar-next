import Link from 'next/link';

const MODULES = [
  { key: 'cardapio', title: 'Cardápio digital', category: 'Experiência do cliente', price: 'R$ 150,00 / mês', badge: 'Contratação online', image: '/apresentacao/cardapio.webp', description: 'Categorias, itens, fotos, preços e disponibilidade em um cardápio que sua equipe atualiza em segundos — com versão mobile para QR Code na mesa.', result: 'Atualize pratos e preços sem refazer PDF.' },
  { key: 'reservas', title: 'Reservas de mesas', category: 'Operação', price: 'R$ 450,00 / mês', badge: 'Contratação online', image: '/apresentacao/reservas.webp', description: 'Agenda completa, áreas, mesas, controle de capacidade, bloqueios de horário, lista de espera e gestão de chegadas em tempo real.', result: 'Domine a ocupação do salão, VIP e camarotes.' },
  { key: 'eventos', title: 'Eventos e listas', category: 'Eventos', price: 'Sob consulta', badge: 'Sob consulta', image: '/apresentacao/eventos-lista.webp', description: 'Organize eventos recorrentes ou especiais e mantenha as listas de convidados vinculadas à ocasião.', result: 'Deixe a equipe alinhada antes da abertura.' },
  { key: 'checkin', title: 'Check-in', category: 'Recepção', price: 'Sob consulta', badge: 'Sob consulta', image: '/apresentacao/checkins.webp', description: 'Apoie a conferência de convidados na porta com leitura de QR Code e registro de presença em tempo real.', result: 'Agilize a entrada e reduza filas.' },
  { key: 'promoters', title: 'Promoters', category: 'Eventos', price: 'Sob consulta', badge: 'Sob consulta', image: '/apresentacao/promoters.webp', description: 'Organize responsáveis, listas individuais e cortesias vinculadas aos eventos da sua casa.', result: 'Centralize o acompanhamento de resultados.' },
  { key: 'whatsapp', title: 'Canal WhatsApp', category: 'Relacionamento', price: 'Sob consulta', badge: 'Sob consulta', image: '/apresentacao/whatsapp.webp', description: 'Acompanhe conversas em uma caixa de entrada profissional por estabelecimento com histórico centralizado.', result: 'Dê continuidade ao relacionamento.' },
  { key: 'sol', title: 'Agente SOL', category: 'Automação', price: 'Sob consulta', badge: 'Sob consulta', image: '/apresentacao/whatsapp.webp', description: 'Atendimento via WhatsApp com IA usando exclusivamente as regras e a base de conhecimento da sua casa.', result: 'Reduza tarefas repetitivas no atendimento.' },
  { key: 'campanhas', title: 'Campanhas WhatsApp', category: 'Relacionamento', price: 'Sob consulta', badge: 'Sob consulta', image: '/apresentacao/dashboard.webp', description: 'Planeje comunicações segmentadas para contatos que autorizaram o recebimento via WhatsApp.', result: 'Organize campanhas com responsabilidade.' },
];

const STEPS = [
  ['Conheça as soluções', 'Veja demonstrações ilustrativas e entenda como cada módulo se encaixa na rotina da sua casa.'],
  ['Monte sua operação', 'Escolha os módulos adequados e identifique as dependências entre eles.'],
  ['Configure seu estabelecimento', 'Defina os dados, horários, áreas, equipe e integrações necessárias.'],
  ['Valide a contratação', 'Confira escopo, disponibilidade, valores e condições antes da ativação.'],
];

const SEGMENTS = ['Restaurantes', 'Bares', 'Casas noturnas', 'Hamburguerias', 'Cafeterias', 'Espaços de eventos'];

export default function ComercialHome() {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-orange-100 bg-gradient-to-br from-[#fff7ed] via-white to-[#f1f5f9]">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:grid-cols-[1.05fr_0.95fr] md:py-24">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-orange-700">Tecnologia para bares e restaurantes</p>
            <h1 className="mt-4 max-w-2xl text-4xl font-semibold tracking-tight text-slate-950 md:text-6xl">Sua operação mais organizada. Sua equipe mais eficiente.</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">Conheça as ferramentas do Agilizaiapp para organizar cardápio, reservas, eventos, recepção e relacionamento com seus clientes — em módulos que acompanham a necessidade da sua casa.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/comercial/modulos" className="rounded-full bg-orange-600 px-6 py-3 font-semibold text-white shadow-lg shadow-orange-200 hover:bg-orange-700">Explorar módulos</Link>
              <Link href="/comercial/contratar" className="rounded-full border border-slate-300 bg-white px-6 py-3 font-semibold text-slate-800">Montar minha solução</Link>
            </div>
            <p className="mt-4 text-xs text-slate-500">Cardápio Digital (R$ 150/mês) e Reservas de Mesas (R$ 450/mês) já disponíveis para contratação online imediata.</p>
          </div>
          <div className="rounded-[2rem] border border-white bg-white/90 p-3 shadow-2xl shadow-slate-200/80 backdrop-blur">
            <div className="overflow-hidden rounded-[1.5rem] bg-slate-950 text-white">
              <div className="flex items-center justify-between px-5 py-3.5">
                <span className="text-sm font-semibold">Agilizaiapp · Sistema em produção</span>
                <span className="rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-medium text-emerald-200">Telas reais</span>
              </div>
              <div className="px-3 pb-3">
                <img
                  src="/apresentacao/reservas.webp"
                  alt="Painel real de gestão de reservas do Agilizaiapp"
                  className="aspect-[16/10] w-full rounded-xl object-cover object-top"
                />
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <Link href="/comercial/modulos/cardapio" className="group overflow-hidden rounded-xl border border-white/10 bg-white/5">
                    <img src="/apresentacao/cardapio.webp" alt="Tela real do Cardápio Digital" className="aspect-[16/10] w-full object-cover object-top transition group-hover:scale-105" />
                    <div className="p-2.5">
                      <p className="text-xs font-semibold text-white">Cardápio Digital</p>
                      <p className="text-[11px] text-orange-300">R$ 150/mês · Ver telas →</p>
                    </div>
                  </Link>
                  <Link href="/comercial/modulos/reservas" className="group overflow-hidden rounded-xl border border-white/10 bg-white/5">
                    <img src="/apresentacao/dashboard.webp" alt="Dashboard real do Agilizaiapp" className="aspect-[16/10] w-full object-cover object-top transition group-hover:scale-105" />
                    <div className="p-2.5">
                      <p className="text-xs font-semibold text-white">Reservas de Mesas</p>
                      <p className="text-[11px] text-orange-300">R$ 450/mês · Ver telas →</p>
                    </div>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="solucoes" className="mx-auto max-w-6xl px-5 py-16">
        <div className="max-w-2xl"><p className="text-sm font-bold uppercase tracking-widest text-orange-700">Conheça as soluções</p><h2 className="mt-2 text-3xl font-semibold text-slate-950 md:text-4xl">Veja o sistema por dentro antes de contratar</h2><p className="mt-4 leading-relaxed text-slate-600">Cada módulo tem telas reais, explicação completa do fluxo e contratação transparente. Comece pelo Cardápio Digital ou Reservas de Mesas com ativação imediata.</p></div>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((module) => (
            <article key={module.key} className="group flex flex-col overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-100/70">
              <Link href={`/comercial/modulos/${module.key}`} className="relative block overflow-hidden bg-slate-900">
                <img src={module.image} alt={`Tela real de ${module.title}`} className="aspect-[16/10] w-full object-cover object-top transition duration-300 group-hover:scale-105" />
                <span className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${module.badge === 'Contratação online' ? 'bg-emerald-600 text-white' : 'bg-white/95 text-slate-800'}`}>
                  {module.badge}
                </span>
              </Link>
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-orange-700">{module.category}</p>
                  <p className="text-sm font-bold text-slate-900">{module.price}</p>
                </div>
                <h3 className="mt-2 text-xl font-semibold text-slate-950">{module.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{module.description}</p>
                <p className="mt-4 rounded-xl bg-slate-50 p-3 text-xs font-medium text-slate-700">{module.result}</p>
                <Link href={`/comercial/modulos/${module.key}`} className="mt-5 inline-flex items-center text-sm font-semibold text-orange-700 group-hover:underline">Ver telas reais e como funciona →</Link>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-8 text-center"><Link href="/comercial/modulos" className="inline-flex rounded-full border border-slate-300 px-6 py-3 font-semibold text-slate-800 hover:border-orange-400">Ver todas as soluções</Link></div>
      </section>

      <section className="bg-slate-950 py-16 text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 md:grid-cols-2 md:items-center">
          <div><p className="text-sm font-bold uppercase tracking-widest text-orange-300">Mais clareza na rotina</p><h2 className="mt-3 text-3xl font-semibold md:text-4xl">Menos processos espalhados. Mais visão da operação.</h2><p className="mt-4 leading-relaxed text-slate-300">Cada casa tem um ritmo. Por isso, a proposta modular permite conhecer as ferramentas e montar uma solução alinhada ao que sua equipe realmente precisa.</p></div>
          <div className="grid gap-3 sm:grid-cols-2">{[['Centralização','Informações importantes em fluxos organizados.'],['Agilidade','Menos etapas manuais em tarefas recorrentes.'],['Visibilidade','Acompanhe o que acontece na operação.'],['Evolução','Comece pelo que faz sentido e amplie conforme a necessidade.']].map(([title,description])=><div key={title} className="rounded-2xl border border-white/10 bg-white/5 p-5"><h3 className="font-semibold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-slate-300">{description}</p></div>)}</div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-3xl font-semibold">Como funciona a jornada</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-4">{STEPS.map(([title,description],i)=><article key={title} className="rounded-3xl border border-slate-200 bg-white p-5"><span className="grid h-10 w-10 place-items-center rounded-xl bg-orange-100 font-bold text-orange-800">{i+1}</span><h3 className="mt-4 font-semibold">{title}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p></article>)}</div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-4">
        <h2 className="text-3xl font-semibold">Feito para diferentes operações</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">{SEGMENTS.map((segment)=><p key={segment} className="rounded-2xl bg-white px-4 py-5 text-center font-medium shadow-sm">{segment}</p>)}</div>
      </section>

      <section id="precos" className="mx-auto max-w-6xl px-5 py-16">
        <div className="rounded-3xl border border-orange-100 bg-orange-50 p-7 md:p-10"><h2 className="text-2xl font-semibold">Vamos entender o que sua casa precisa?</h2><p className="mt-3 max-w-2xl leading-relaxed text-slate-600">Os módulos têm escopos e dependências diferentes. Consulte a apresentação de cada solução e confirme disponibilidade, configuração, valores e condições com nossa equipe antes de contratar.</p><div className="mt-6 flex flex-wrap gap-3"><Link href="/comercial/modulos" className="rounded-full bg-orange-600 px-5 py-3 font-semibold text-white">Conhecer os módulos</Link><Link href="/comercial/contratar" className="rounded-full border border-slate-300 bg-white px-5 py-3 font-semibold">Iniciar seleção</Link></div></div>
      </section>

      <section className="mx-auto max-w-6xl px-5 pb-16">
        <h2 className="text-3xl font-semibold">Perguntas frequentes</h2>
        <div className="mt-6 space-y-3">
          {[
            ['Posso conhecer cada módulo antes de contratar?', 'Sim. Abra a página de cada módulo para ver uma prévia ilustrativa, o fluxo de uso, os benefícios esperados, os requisitos e as limitações.'],
            ['As telas mostradas são do sistema real?', 'Sim! As capturas exibem interfaces reais do Agilizaiapp para você conhecer exatamente como sua equipe vai operar antes de contratar.'],
            ['Quais módulos posso contratar online hoje?', 'Cardápio Digital (R$ 150/mês) e Reservas de Mesas (R$ 450/mês) já estão liberados para contratação online imediata com pagamento recorrente. Os demais módulos estão disponíveis sob consulta.'],
            ['A SOL funciona sem WhatsApp?', 'Não. A SOL depende de um canal WhatsApp conectado e de uma base de conhecimento configurada.'],
            ['Eventos inclui venda de ingressos?', 'Não. O módulo apresentado cobre organização de eventos e listas; bilheteria e venda de ingressos não estão incluídas.'],
          ].map(([question,answer])=><details key={question} className="rounded-2xl border border-slate-200 bg-white p-5"><summary className="cursor-pointer font-semibold">{question}</summary><p className="mt-3 leading-relaxed text-slate-600">{answer}</p></details>)}
        </div>
      </section>
    </div>
  );
}
