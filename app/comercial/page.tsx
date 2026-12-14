import Link from 'next/link';

const MODULES = [
  { key: 'cardapio', title: 'Cardápio digital', category: 'Experiência do cliente', description: 'Categorias, itens, fotos, preços e disponibilidade em um cardápio que sua equipe consegue atualizar.', result: 'Atualize o menu sem refazer arquivos.' },
  { key: 'reservas', title: 'Reservas de mesas', category: 'Operação', description: 'Agenda, áreas, mesas, capacidade, bloqueios, lista de espera e atendimento de quem chega.', result: 'Tenha mais controle sobre a ocupação.' },
  { key: 'eventos', title: 'Eventos e listas', category: 'Eventos', description: 'Organize eventos e mantenha os convidados vinculados à ocasião.', result: 'Deixe a equipe alinhada antes da abertura.' },
  { key: 'checkin', title: 'Check-in', category: 'Recepção', description: 'Apoie a conferência de convidados e o registro de presença.', result: 'Agilize a entrada do público.' },
  { key: 'promoters', title: 'Promoters', category: 'Eventos', description: 'Organize responsáveis e vínculos da operação de promoters por evento.', result: 'Centralize o acompanhamento.' },
  { key: 'whatsapp', title: 'Canal WhatsApp', category: 'Relacionamento', description: 'Acompanhe conversas e organize o atendimento do estabelecimento.', result: 'Dê continuidade ao relacionamento.' },
  { key: 'sol', title: 'Agente SOL', category: 'Automação', description: 'Apoie respostas a dúvidas recorrentes usando as informações configuradas da casa.', result: 'Reduza tarefas repetitivas no atendimento.' },
  { key: 'campanhas', title: 'Campanhas WhatsApp', category: 'Relacionamento', description: 'Planeje comunicações com contatos que autorizaram o recebimento.', result: 'Organize campanhas com responsabilidade.' },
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
            <p className="mt-4 text-xs text-slate-500">Demonstrações ilustrativas. Disponibilidade, escopo e condições são confirmados antes da contratação.</p>
          </div>
          <div className="rounded-[2rem] border border-white bg-white/80 p-4 shadow-2xl shadow-slate-200/80 backdrop-blur">
            <div className="overflow-hidden rounded-[1.5rem] bg-slate-950 p-5 text-white">
              <div className="flex items-center justify-between"><span className="text-sm font-semibold">Agilizaiapp · Visão da operação</span><span className="rounded-full bg-emerald-400/15 px-3 py-1 text-xs text-emerald-200">Exemplo visual</span></div>
              <div className="mt-6 grid grid-cols-2 gap-3">
                {[['Cardápio','Produtos e categorias'],['Reservas','Agenda e capacidade'],['Eventos','Listas e convidados'],['Relacionamento','WhatsApp e SOL']].map(([name,description])=><div key={name} className="rounded-2xl border border-white/10 bg-white/5 p-4"><p className="text-lg font-semibold">{name}</p><p className="mt-1 text-xs text-slate-300">{description}</p><div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10"><div className="h-full w-3/4 rounded-full bg-orange-400" /></div></div>)}
              </div>
              <p className="mt-5 text-xs text-slate-400">Composição ilustrativa dos módulos — não representa dados de um cliente.</p>
            </div>
          </div>
        </div>
      </section>

      <section id="solucoes" className="mx-auto max-w-6xl px-5 py-16">
        <div className="max-w-2xl"><p className="text-sm font-bold uppercase tracking-widest text-orange-700">Conheça as soluções</p><h2 className="mt-2 text-3xl font-semibold text-slate-950 md:text-4xl">Ferramentas para cada etapa da experiência</h2><p className="mt-4 leading-relaxed text-slate-600">Explore o que cada módulo faz, veja exemplos de telas e entenda como ele pode apoiar sua equipe. Os exemplos são demonstrativos e não exibem informações de estabelecimentos reais.</p></div>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((module) => (
            <article key={module.key} className="group flex flex-col rounded-3xl border border-orange-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-100/70">
              <p className="text-xs font-bold uppercase tracking-wider text-orange-700">{module.category}</p>
              <h3 className="mt-3 text-xl font-semibold text-slate-950">{module.title}</h3>
              <p className="mt-3 flex-1 leading-relaxed text-slate-600">{module.description}</p>
              <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm font-medium text-slate-700">{module.result}</p>
              <Link href={`/comercial/modulos/${module.key}`} className="mt-5 inline-flex items-center font-semibold text-orange-700 group-hover:underline">Ver demonstração e funcionamento →</Link>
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
            ['As telas mostradas são de clientes reais?', 'Não. As prévias são ilustrações demonstrativas criadas para explicar os fluxos, sem dados de clientes.'],
            ['Todos os módulos podem ser contratados imediatamente?', 'Não. Alguns módulos dependem de outros, de configuração assistida ou de aprovações externas. A disponibilidade é confirmada antes da contratação.'],
            ['A SOL funciona sem WhatsApp?', 'Não. A SOL depende de um canal WhatsApp conectado e de uma base de conhecimento configurada.'],
            ['Eventos inclui venda de ingressos?', 'Não. O módulo apresentado cobre organização de eventos e listas; bilheteria e venda de ingressos não estão incluídas.'],
          ].map(([question,answer])=><details key={question} className="rounded-2xl border border-slate-200 bg-white p-5"><summary className="cursor-pointer font-semibold">{question}</summary><p className="mt-3 leading-relaxed text-slate-600">{answer}</p></details>)}
        </div>
      </section>
    </div>
  );
}
