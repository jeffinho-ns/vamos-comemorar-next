'use client';

import Link from 'next/link';
import { CatalogItem, formatCents } from '../lib/api';

type Story = {
  eyebrow: string;
  headline: string;
  intro: string;
  outcome: string;
  steps: { title: string; description: string }[];
  useCases: string[];
  setup: string[];
  limitation: string;
};

const STORIES: Record<string, Story> = {
  cardapio: {
    eyebrow: 'Cardápio digital',
    headline: 'Seu cardápio sempre atualizado, em um link fácil de compartilhar.',
    intro: 'Organize categorias, produtos, descrições, preços e imagens em uma experiência digital que o cliente acessa pelo celular.',
    outcome: 'Menos retrabalho com arquivos e alterações manuais. A equipe atualiza as informações no painel e o cliente consulta a versão publicada.',
    steps: [
      { title: 'Organize', description: 'Crie categorias e subcategorias para separar comidas, bebidas e outras opções.' },
      { title: 'Cadastre', description: 'Inclua nome, descrição, preço, foto, complementos e destaques dos itens.' },
      { title: 'Controle', description: 'Oculte itens indisponíveis ou programe pausas por dia e horário.' },
      { title: 'Compartilhe', description: 'Publique o endereço do cardápio da casa para o cliente consultar.' },
    ],
    useCases: ['Atualizar preço sem refazer um PDF', 'Sinalizar rapidamente um item esgotado', 'Destacar pratos e bebidas', 'Manter categorias organizadas em um único lugar'],
    setup: ['Cadastro do estabelecimento e endereço público', 'Categorias e itens do cardápio', 'Fotos e identidade visual (opcionais)'],
    limitation: 'A publicação depende da contratação, provisionamento e configuração do estabelecimento. Integrações de pedido e pagamento não estão incluídas nesta oferta.',
  },
  reservas: {
    eyebrow: 'Reservas de mesas',
    headline: 'Tenha a operação de reservas organizada em uma única agenda.',
    intro: 'Gerencie reservas, áreas, mesas, capacidade e horários. A equipe acompanha a ocupação e aplica as regras de atendimento da casa.',
    outcome: 'Mais visibilidade sobre a ocupação, menos conflito de horários e uma rotina centralizada para a equipe que recebe os clientes.',
    steps: [
      { title: 'Configure a casa', description: 'Cadastre áreas, mesas, capacidade e horários de funcionamento.' },
      { title: 'Defina as regras', description: 'Ajuste políticas de reserva, bloqueios e disponibilidade por período.' },
      { title: 'Acompanhe', description: 'Consulte a agenda e organize reservas, chegadas e lista de espera.' },
      { title: 'Atenda', description: 'Registre walk-ins e acompanhe a ocupação durante o serviço.' },
    ],
    useCases: ['Organizar reservas por área e horário', 'Bloquear mesas ou períodos específicos', 'Registrar clientes que chegam sem reserva', 'Gerenciar lista de espera e reservas de grupos'],
    setup: ['Áreas e mesas da casa', 'Horários e capacidade por período', 'Políticas e regras de atendimento'],
    limitation: 'O funcionamento público depende da configuração de áreas, mesas, horários e publicação. Regras específicas de estabelecimentos atuais não são copiadas para uma nova conta.',
  },
  eventos: {
    eyebrow: 'Eventos e listas',
    headline: 'Organize os eventos e acompanhe suas listas de convidados.',
    intro: 'Centralize informações do evento e a gestão da lista para que a equipe saiba quem está relacionado a cada ocasião.',
    outcome: 'Informações do evento e convidados ficam organizados em um fluxo operacional, em vez de espalhados em planilhas e conversas.',
    steps: [
      { title: 'Cadastre o evento', description: 'Organize os dados e a identificação de cada evento.' },
      { title: 'Monte a lista', description: 'Gerencie os convidados vinculados à ocasião.' },
      { title: 'Prepare a operação', description: 'Deixe a equipe consultar as informações necessárias para receber o público.' },
    ],
    useCases: ['Festas e eventos recorrentes', 'Listas de convidados', 'Organização da equipe de recepção'],
    setup: ['Dados e calendário dos eventos', 'Regras de acesso e equipe responsável'],
    limitation: 'Disponibilidade sob consulta. Bilheteria, venda de ingressos e checkout de ingressos não fazem parte deste módulo.',
  },
  checkin: {
    eyebrow: 'Check-in',
    headline: 'Agilize a conferência de presença na entrada.',
    intro: 'Apoie a equipe na validação de convidados e no controle de chegada usando os fluxos de check-in e QR Code.',
    outcome: 'A recepção consegue conferir presenças de forma mais organizada e acompanhar a entrada do público.',
    steps: [
      { title: 'Prepare a lista', description: 'O check-in utiliza uma lista de convidados ou operação compatível.' },
      { title: 'Localize o convite', description: 'A equipe consulta o convidado ou utiliza o fluxo de QR Code disponível.' },
      { title: 'Valide a chegada', description: 'Registre a presença e mantenha o controle da entrada.' },
    ],
    useCases: ['Recepção de eventos', 'Conferência de convidados', 'Controle de chegada'],
    setup: ['Módulo de eventos ou reservas compatível', 'Lista e equipe de recepção'],
    limitation: 'É um módulo dependente de Eventos ou Reservas. A disponibilidade é sob consulta.',
  },
  promoters: {
    eyebrow: 'Promoters',
    headline: 'Acompanhe a operação de promoters vinculada aos eventos.',
    intro: 'Organize os vínculos entre promoters e eventos e acompanhe a operação relacionada a cada divulgação.',
    outcome: 'A equipe mantém a operação de promoters associada ao evento correto e consulta as informações em um só fluxo.',
    steps: [
      { title: 'Cadastre o evento', description: 'O módulo utiliza um evento como base da operação.' },
      { title: 'Vincule promoters', description: 'Organize os responsáveis associados à ocasião.' },
      { title: 'Acompanhe', description: 'Consulte os vínculos e a operação relacionada ao evento.' },
    ],
    useCases: ['Eventos com diferentes promoters', 'Organização de responsáveis', 'Acompanhamento de listas associadas'],
    setup: ['Módulo Eventos', 'Cadastro e regras da operação'],
    limitation: 'Depende do módulo Eventos e está disponível sob consulta.',
  },
  cortesias: {
    eyebrow: 'Cortesias',
    headline: 'Organize regras de cortesia ligadas à operação de promoters.',
    intro: 'Estruture regras de cortesia relacionadas aos promoters e à operação do evento.',
    outcome: 'As regras ficam associadas à operação que as utiliza, com menos controles paralelos.',
    steps: [
      { title: 'Prepare a operação', description: 'Tenha Eventos e Promoters configurados.' },
      { title: 'Defina regras', description: 'Organize as condições de cortesia aplicáveis.' },
      { title: 'Acompanhe', description: 'Consulte as regras durante a operação.' },
    ],
    useCases: ['Regras de cortesia por operação', 'Apoio à organização de promoters'],
    setup: ['Eventos e Promoters contratados e configurados'],
    limitation: 'Add-on dependente de Promoters. Não está disponível para contratação independente.',
  },
  whatsapp: {
    eyebrow: 'Canal WhatsApp',
    headline: 'Centralize o atendimento da casa em um canal conectado.',
    intro: 'Organize as conversas recebidas pelo WhatsApp em uma caixa de entrada vinculada ao estabelecimento.',
    outcome: 'A equipe tem um ponto de acompanhamento para as conversas e o histórico do atendimento.',
    steps: [
      { title: 'Conecte o canal', description: 'Configure o número e a integração compatível com a operação.' },
      { title: 'Receba conversas', description: 'Acompanhe as mensagens no fluxo de atendimento.' },
      { title: 'Atenda em equipe', description: 'Organize a continuidade das conversas e o contexto do cliente.' },
    ],
    useCases: ['Atendimento e dúvidas de clientes', 'Conversas relacionadas a reservas', 'Acompanhamento de contatos da casa'],
    setup: ['Número e conta compatíveis', 'Configuração e validação do provedor', 'Aprovações externas quando exigidas'],
    limitation: 'Contratação assistida e sob consulta. Custos de mensagens, templates e provedores podem variar. A ativação depende de aprovações externas.',
  },
  sol: {
    eyebrow: 'Agente SOL',
    headline: 'Apoie o atendimento com respostas automatizadas e contexto da casa.',
    intro: 'A SOL atua no canal conectado, utilizando informações e orientações configuradas para responder aos clientes.',
    outcome: 'Ajuda a equipe a lidar com perguntas recorrentes e manter o atendimento disponível dentro das regras configuradas.',
    steps: [
      { title: 'Conecte o WhatsApp', description: 'A SOL depende de um canal WhatsApp ativo e configurado.' },
      { title: 'Prepare a base', description: 'Cadastre informações, regras e respostas relevantes da casa.' },
      { title: 'Acompanhe', description: 'Revise as conversas e ajuste a base conforme a operação evolui.' },
    ],
    useCases: ['Dúvidas frequentes', 'Informações sobre funcionamento e reservas', 'Apoio ao primeiro atendimento'],
    setup: ['Canal WhatsApp ativo', 'Base de conhecimento revisada', 'Regras de atendimento e supervisão'],
    limitation: 'Depende do Canal WhatsApp. Não substitui a supervisão da equipe e não está disponível para contratação independente.',
  },
  campanhas: {
    eyebrow: 'Campanhas WhatsApp',
    headline: 'Organize comunicações para os contatos da sua operação.',
    intro: 'Estruture campanhas a partir do canal WhatsApp, com modelos de mensagem e regras do provedor.',
    outcome: 'A equipe consegue planejar comunicações sem misturar o fluxo de campanha com o atendimento individual.',
    steps: [
      { title: 'Prepare os contatos', description: 'Utilize uma base com origem e permissão adequadas.' },
      { title: 'Configure o modelo', description: 'Use templates aprovados quando exigidos pelo canal.' },
      { title: 'Planeje o envio', description: 'Organize a comunicação conforme as regras da plataforma.' },
    ],
    useCases: ['Comunicados da casa', 'Campanhas para contatos com permissão', 'Mensagens com templates aprovados'],
    setup: ['Canal WhatsApp ativo', 'Opt-in e base regularizada', 'Templates aprovados pela Meta quando necessários'],
    limitation: 'Depende do Canal WhatsApp e das políticas da Meta. Custos variáveis e aprovação de templates são externos.',
  },
};

function MenuPreview() {
  return (
    <div className="grid gap-4 md:grid-cols-[1.15fr_0.85fr]">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
        <div className="flex items-center justify-between bg-slate-950 px-4 py-3 text-white">
          <span className="text-sm font-semibold">Painel · Cardápio</span>
          <span className="rounded-full bg-emerald-400/15 px-2 py-1 text-xs text-emerald-200">Prévia ilustrativa</span>
        </div>
        <div className="grid grid-cols-[110px_1fr]">
          <aside className="space-y-2 bg-slate-50 p-3 text-xs text-slate-600">
            <p className="font-semibold text-slate-900">Categorias</p>
            {['Entradas', 'Principais', 'Bebidas', 'Sobremesas'].map((x, i) => <div key={x} className={i === 1 ? 'rounded-lg bg-orange-100 px-2 py-2 font-semibold text-orange-800' : 'px-2 py-2'}>{x}</div>)}
          </aside>
          <div className="space-y-3 p-3">
            <div className="flex items-center justify-between"><p className="font-semibold">Pratos principais</p><span className="text-xs text-slate-400">＋ Novo item</span></div>
            {[['Risoto da casa', 'Arroz cremoso, parmesão e ervas', 'R$ 48,00', 'Publicado'], ['Hambúrguer artesanal', 'Pão brioche, queijo e molho da casa', 'R$ 39,00', 'Publicado'], ['Prato do dia', 'Disponibilidade programada', 'R$ 42,00', 'Pausado']].map((row) => (
              <div key={row[0]} className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 p-3">
                <div className="min-w-0"><p className="truncate text-sm font-semibold">{row[0]}</p><p className="truncate text-xs text-slate-500">{row[1]}</p><p className="mt-1 text-xs font-medium">{row[2]}</p></div>
                <span className={row[3] === 'Pausado' ? 'shrink-0 rounded-full bg-amber-50 px-2 py-1 text-[10px] text-amber-800' : 'shrink-0 rounded-full bg-emerald-50 px-2 py-1 text-[10px] text-emerald-800'}>{row[3]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mx-auto w-full max-w-[260px] rounded-[2rem] border-[7px] border-slate-900 bg-white p-3 shadow-xl">
        <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-slate-300" />
        <div className="rounded-xl bg-orange-100 p-4"><p className="text-xs font-semibold uppercase tracking-widest text-orange-800">Cardápio digital</p><p className="mt-2 text-xl font-bold text-slate-900">Sua casa</p><p className="mt-1 text-xs text-slate-600">Escolha uma categoria e explore o menu.</p></div>
        <div className="mt-3 flex gap-2 overflow-hidden">{['Entradas', 'Pratos', 'Bebidas'].map((x, i) => <span key={x} className={i === 1 ? 'rounded-full bg-slate-900 px-3 py-1.5 text-[10px] text-white' : 'rounded-full bg-slate-100 px-3 py-1.5 text-[10px]'}>{x}</span>)}</div>
        <div className="mt-3 space-y-2">{[['Risoto da casa', 'R$ 48,00'], ['Hambúrguer', 'R$ 39,00']].map((x) => <div key={x[0]} className="rounded-xl border border-slate-100 p-3"><p className="text-xs font-semibold">{x[0]}</p><p className="mt-1 text-xs text-slate-500">{x[1]}</p></div>)}</div>
        <p className="mt-3 text-center text-[10px] text-slate-400">Exemplo visual, não é captura de cliente.</p>
      </div>
    </div>
  );
}

function ReservationsPreview() {
  const days = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];
  const slots = ['18:00', '19:00', '20:00', '21:00'];
  const values = [['3/8', '4/8', '2/8', '1/8', '6/8', '8/8', '5/8'], ['5/8', '6/8', '4/8', '3/8', '7/8', '8/8', '6/8'], ['2/8', '3/8', '3/8', '5/8', '6/8', '7/8', '4/8'], ['1/8', '2/8', '2/8', '3/8', '5/8', '7/8', '3/8']];
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950 px-4 py-3 text-white"><span className="text-sm font-semibold">Painel · Reservas</span><span className="rounded-full bg-emerald-400/15 px-2 py-1 text-xs text-emerald-200">Prévia ilustrativa</span></div>
      <div className="grid gap-3 p-4 md:grid-cols-[1fr_auto]">
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {[['Reservas hoje', '24'], ['Pessoas', '86'], ['Lista de espera', '5'], ['Mesas livres', '8']].map((x) => <div key={x[0]} className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] text-slate-500">{x[0]}</p><p className="mt-1 text-xl font-bold">{x[1]}</p></div>)}
        </div>
        <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /><span className="text-xs text-slate-500">Disponível</span><span className="h-2.5 w-2.5 rounded-full bg-orange-500" /><span className="text-xs text-slate-500">Ocupado</span></div>
      </div>
      <div className="overflow-x-auto px-4 pb-4">
        <div className="min-w-[580px]">
          <div className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] gap-1">{['HORÁRIO', ...days].map((x) => <div key={x} className="py-2 text-center text-[10px] font-semibold text-slate-500">{x}</div>)}
            {slots.map((slot, i) => <div key={slot} className="contents"><div className="flex items-center text-xs font-medium text-slate-500">{slot}</div>{values[i].map((value, j) => <div key={days[j]} className={Number(value.split('/')[0]) > 5 ? 'rounded-lg bg-orange-100 p-2 text-center text-xs font-semibold text-orange-800' : 'rounded-lg bg-emerald-50 p-2 text-center text-xs font-semibold text-emerald-800'}>{value}</div>)}</div>)}
          </div>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-slate-100 px-4 py-3 text-xs text-slate-500"><span className="rounded-lg bg-slate-100 px-2 py-1">Áreas</span><span className="rounded-lg bg-slate-100 px-2 py-1">Mesas</span><span className="rounded-lg bg-slate-100 px-2 py-1">Bloqueios</span><span className="rounded-lg bg-slate-100 px-2 py-1">Lista de espera</span><span className="rounded-lg bg-slate-100 px-2 py-1">Walk-ins</span></div>
    </div>
  );
}

function WhatsAppPreview() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
      <div className="flex items-center justify-between bg-slate-950 px-4 py-3 text-white"><span className="text-sm font-semibold">Atendimento · Caixa de entrada</span><span className="rounded-full bg-emerald-400/15 px-2 py-1 text-xs text-emerald-200">Prévia ilustrativa</span></div>
      <div className="grid min-h-[260px] md:grid-cols-[0.8fr_1.2fr]">
        <div className="border-r border-slate-100 p-3">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">Conversas recentes</p>
          {['Mariana · Reserva para sábado', 'Rafael · Horário de funcionamento', 'Camila · Cardápio'].map((x, i) => <div key={x} className={i === 0 ? 'rounded-xl bg-orange-50 p-3' : 'border-b border-slate-100 p-3'}><p className="text-xs font-semibold">{x}</p><p className="mt-1 text-[11px] text-slate-500">{i === 0 ? 'Preciso de uma mesa para 4…' : i === 1 ? 'Vocês abrem hoje?' : 'Pode enviar o link?'}</p></div>)}
        </div>
        <div className="flex flex-col justify-between bg-slate-50 p-4">
          <div><p className="text-sm font-semibold">Mariana</p><p className="text-[11px] text-slate-400">Conversa de demonstração</p><div className="mt-5 space-y-3"><p className="mr-8 rounded-2xl rounded-tl-sm bg-white p-3 text-xs text-slate-700 shadow-sm">Olá! Gostaria de reservar uma mesa para sábado.</p><p className="ml-8 rounded-2xl rounded-tr-sm bg-emerald-100 p-3 text-xs text-slate-700">Claro! Posso ajudar com a disponibilidade e os detalhes da sua reserva.</p></div></div>
          <div className="mt-5 rounded-xl border border-slate-200 bg-white px-3 py-3 text-xs text-slate-400">Escreva uma mensagem…</div>
        </div>
      </div>
    </div>
  );
}

function CheckinPreview() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
      <div className="flex items-center justify-between bg-slate-950 px-4 py-3 text-white"><span className="text-sm font-semibold">Recepção · Lista de convidados</span><span className="rounded-full bg-emerald-400/15 px-2 py-1 text-xs text-emerald-200">Prévia ilustrativa</span></div>
      <div className="grid grid-cols-3 gap-2 p-4">{[['Na lista','248'],['Presentes','126'],['Aguardando','122']].map(x=><div key={x[0]} className="rounded-xl bg-slate-50 p-3"><p className="text-[10px] text-slate-500">{x[0]}</p><p className="mt-1 text-2xl font-bold">{x[1]}</p></div>)}</div>
      <div className="space-y-2 px-4 pb-4">{[['Ana Costa','Convidado VIP','Validado'],['Pedro Lima','Lista geral','Aguardando'],['Julia Martins','Convidado VIP','Validado']].map((x,i)=><div key={x[0]} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 text-lg">▦</span><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{x[0]}</p><p className="text-xs text-slate-500">{x[1]}</p></div><span className={x[2]==='Validado'?'rounded-full bg-emerald-50 px-2 py-1 text-[10px] text-emerald-800':'rounded-full bg-amber-50 px-2 py-1 text-[10px] text-amber-800'}>{x[2]}</span></div>)}</div>
    </div>
  );
}

function GenericPreview({ story }: { story: Story }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
      <div className="flex items-center justify-between bg-slate-950 px-4 py-3 text-white"><span className="text-sm font-semibold">Fluxo do módulo · {story.eyebrow}</span><span className="rounded-full bg-emerald-400/15 px-2 py-1 text-xs text-emerald-200">Visão ilustrativa</span></div>
      <div className="grid gap-3 p-4 sm:grid-cols-3">{story.steps.map((step, i) => <div key={step.title} className="rounded-xl border border-slate-100 bg-slate-50 p-4"><span className="grid h-8 w-8 place-items-center rounded-lg bg-orange-100 text-sm font-bold text-orange-800">{i + 1}</span><p className="mt-3 font-semibold">{step.title}</p><p className="mt-1 text-sm leading-relaxed text-slate-600">{step.description}</p></div>)}</div>
    </div>
  );
}

export function ModuleExperience({ item, demo }: { item: CatalogItem; demo: boolean }) {
  const story = STORIES[item.key] || {
    eyebrow: item.name,
    headline: item.summary,
    intro: item.summary,
    outcome: 'Consulte a equipe para entender o escopo, a configuração e a disponibilidade para a sua operação.',
    steps: item.features.map((feature, i) => ({ title: feature, description: item.benefits[i] || 'Etapa do fluxo operacional deste módulo.' })),
    useCases: item.benefits,
    setup: item.dependencies.map((edge) => `Módulo relacionado: ${edge.dependsOnKey}`),
    limitation: item.limitations,
  };
  const selectable = item.selectable;
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 md:py-16">
      <Link href="/comercial/modulos" className="text-sm font-semibold text-orange-700 hover:underline">← Voltar para módulos</Link>
      <section className="mt-6 grid items-center gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-orange-700">{story.eyebrow}</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-950 md:text-5xl">{story.headline}</h1>
          <p className="mt-5 text-lg leading-relaxed text-slate-600">{story.intro}</p>
          <p className="mt-5 rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-sm leading-relaxed text-emerald-950">{story.outcome}</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <p className="text-2xl font-bold">{item.price ? `${formatCents(item.price.unitCents)} / mês` : 'Sob consulta'}</p>
            {demo ? <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">Ambiente de demonstração</span> : null}
          </div>
          <p className="mt-2 text-sm text-slate-500">{item.limitations}</p>
          {selectable ? <Link href="/comercial/contratar" className="mt-6 inline-flex rounded-full bg-orange-600 px-6 py-3 font-semibold text-white hover:bg-orange-700">Adicionar à minha seleção</Link> : <p className="mt-6 inline-flex rounded-full bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-600">Disponibilidade sob consulta ou em preparação</p>}
        </div>
        <div className="rounded-[2rem] border border-orange-100 bg-gradient-to-br from-orange-50 via-white to-slate-100 p-4 md:p-6">
          {item.key === 'cardapio' ? <MenuPreview /> : item.key === 'reservas' ? <ReservationsPreview /> : item.key === 'whatsapp' || item.key === 'sol' || item.key === 'campanhas' ? <WhatsAppPreview /> : item.key === 'checkin' ? <CheckinPreview /> : <GenericPreview story={story} />}
          <p className="mt-3 text-center text-xs text-slate-500">Prévia ilustrativa para explicar o fluxo. Não representa dados nem captura de um cliente real.</p>
        </div>
      </section>

      <section className="mt-16">
        <div className="max-w-2xl"><p className="text-sm font-bold uppercase tracking-widest text-orange-700">Na prática</p><h2 className="mt-2 text-3xl font-semibold">Como funciona no dia a dia</h2><p className="mt-3 text-slate-600">Veja o caminho da configuração até o uso pela equipe.</p></div>
        <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-4">{story.steps.map((step, i) => <article key={step.title} className="rounded-2xl border border-slate-200 bg-white p-5"><span className="text-sm font-bold text-orange-700">0{i + 1}</span><h3 className="mt-3 text-lg font-semibold">{step.title}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{step.description}</p></article>)}</div>
      </section>

      <section className="mt-14 grid gap-8 md:grid-cols-2">
        <div><h2 className="text-2xl font-semibold">O que melhora na operação</h2><ul className="mt-4 space-y-3">{story.useCases.map((x) => <li key={x} className="flex gap-3 text-slate-700"><span className="mt-1 text-emerald-600">✓</span><span>{x}</span></li>)}</ul></div>
        <div><h2 className="text-2xl font-semibold">O que precisa para começar</h2><ul className="mt-4 space-y-3">{story.setup.map((x) => <li key={x} className="flex gap-3 text-slate-700"><span className="mt-1 text-orange-600">•</span><span>{x}</span></li>)}</ul></div>
      </section>

      <section className="mt-14 rounded-3xl border border-amber-200 bg-amber-50 p-6 md:p-8"><h2 className="text-xl font-semibold">Importante saber</h2><p className="mt-3 max-w-4xl leading-relaxed text-slate-700">{story.limitation}</p>{item.dependencies.length ? <div className="mt-4"><p className="text-sm font-semibold">Módulos relacionados</p><div className="mt-2 flex flex-wrap gap-2">{item.dependencies.map((edge) => <span key={edge.dependsOnKey} className="rounded-full bg-white px-3 py-1 text-sm text-slate-700">{edge.dependsOnKey} · {edge.kind === 'required' ? 'obrigatório' : edge.kind === 'optional' ? 'opcional' : edge.kind}</span>)}</div></div> : null}</section>

      <section className="mt-14 rounded-3xl bg-slate-950 p-7 text-white md:p-10"><div className="max-w-3xl"><p className="text-sm font-semibold uppercase tracking-widest text-orange-300">Agilizaiapp</p><h2 className="mt-3 text-3xl font-semibold">Tecnologia que acompanha o ritmo da sua operação.</h2><p className="mt-3 leading-relaxed text-slate-300">Conheça os módulos, entenda o que faz sentido para sua casa e monte uma operação conectada com as ferramentas certas.</p><Link href="/comercial/contratar" className="mt-6 inline-flex rounded-full bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-400">Ver minha seleção</Link></div></section>
    </div>
  );
}
