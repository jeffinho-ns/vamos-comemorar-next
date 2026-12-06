import Link from 'next/link';

const STEPS = [
  ['Escolha seus módulos', 'A vitrine mostra só o que o catálogo autoriza. Internos não aparecem.'],
  ['Crie sua conta', 'E-mail, telefone e senha. A verificação desta fase é simulada.'],
  ['Configure seu estabelecimento', 'Dados preliminares da empresa. Nada operacional é criado.'],
  ['Contrate sua assinatura', 'A revisão gera uma cotação. Ainda não há pagamento.'],
  ['Comece a utilizar', 'O uso operacional só existe depois de uma contratação ativa, que esta fase não faz.'],
];

const SEGMENTS = ['Restaurantes', 'Bares', 'Casas noturnas', 'Hamburguerias', 'Cafeterias', 'Espaços de eventos'];

export default function ComercialHome() {
  return (
    <div>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-[1.2fr_0.8fr] md:py-24">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-orange-700">Self-service</p>
          <h1 className="mt-4 max-w-xl text-4xl font-semibold tracking-tight text-slate-950 md:text-6xl">
            Monte o sistema de gestão do seu estabelecimento.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">
            Escolha os módulos de que precisa. O preço vem do catálogo do servidor. Nesta fase a jornada termina em uma cotação, sem cobrança e sem liberar o painel operacional.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/comercial/contratar" className="rounded-full bg-orange-600 px-5 py-3 font-semibold text-white">Começar agora</Link>
            <Link href="/comercial/modulos" className="rounded-full border border-slate-300 bg-white px-5 py-3 font-semibold">Ver módulos</Link>
          </div>
        </div>
        <div className="rounded-[2rem] border border-white/70 bg-white/60 p-4 shadow-xl shadow-orange-100/80 backdrop-blur">
          <div className="rounded-[1.5rem] bg-slate-950 p-5 text-white">
            <p className="text-sm text-orange-200">Painel conceitual</p>
            <p className="mt-3 text-2xl font-semibold">Sua seleção</p>
            <div className="mt-6 space-y-3">
              <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                <span>Cardápio digital</span><span>referência</span>
              </div>
              <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                <span>Reservas</span><span>referência</span>
              </div>
            </div>
            <p className="mt-6 text-sm text-slate-300">Ilustração. Não é um painel de um cliente real.</p>
          </div>
        </div>
      </section>

      <section id="solucoes" className="mx-auto max-w-6xl px-5 py-8">
        <h2 className="text-3xl font-semibold">Soluções</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            ['Cardápio', 'Publicação do cardápio do estabelecimento, quando o módulo estiver contratado.'],
            ['Reservas', 'Agenda de mesas e áreas. O preço de referência está no catálogo de desenvolvimento.'],
            ['Sob consulta', 'Eventos, check-in, promoters e WhatsApp aparecem como consulta, sem preço publicado.'],
          ].map(([title, text]) => (
            <article key={title} className="rounded-3xl border border-orange-100 bg-white p-6 shadow-sm">
              <h3 className="text-xl font-semibold">{title}</h3>
              <p className="mt-3 text-slate-600">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12">
        <h2 className="text-3xl font-semibold">Para quais casas</h2>
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-3">
          {SEGMENTS.map((segment) => (
            <p key={segment} className="rounded-2xl bg-white px-4 py-5 text-center font-medium shadow-sm">{segment}</p>
          ))}
        </div>
      </section>

      <section id="como-funciona" className="mx-auto max-w-6xl px-5 py-8">
        <h2 className="text-3xl font-semibold">Como funciona</h2>
        <ol className="mt-8 space-y-4">
          {STEPS.map(([title, text], index) => (
            <li key={title} className="grid gap-3 rounded-3xl bg-white p-5 shadow-sm md:grid-cols-[4rem_1fr]">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-orange-100 font-semibold text-orange-800">{index + 1}</span>
              <div>
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="mt-1 text-slate-600">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-5 py-8 md:grid-cols-2">
        <article className="rounded-3xl bg-orange-600 p-8 text-white md:col-span-1">
          <h2 className="text-3xl font-semibold">O que você consegue fazer agora</h2>
          <p className="mt-4 text-orange-50">Montar a seleção, criar a conta comercial, verificar o e-mail no simulador e revisar a cotação.</p>
        </article>
        <article className="rounded-3xl border border-dashed border-orange-200 bg-white p-8">
          <h2 className="text-2xl font-semibold">O que ainda não está disponível</h2>
          <p className="mt-4 text-slate-600">Pagamento, nota fiscal, ativação de módulo, mesas, cardápio real, WhatsApp e o painel operacional.</p>
        </article>
      </section>

      <section id="precos" className="mx-auto max-w-6xl px-5 py-8">
        <h2 className="text-3xl font-semibold">Preços</h2>
        <p className="mt-3 max-w-2xl text-slate-600">
          As referências de desenvolvimento do cardápio e das reservas são R$ 150 e R$ 450 por mês. A tela de contratação usa o valor que o servidor devolver, não um número fixo da página. Nenhum outro módulo tem preço publicado.
        </p>
        <p className="mt-4 text-sm text-slate-500">A vitrine pública permanece vazia enquanto nenhum item estiver com disponibilidade pública.</p>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-8">
        <h2 className="text-3xl font-semibold">Perguntas frequentes</h2>
        <div className="mt-6 space-y-3">
          {[
            ['Isso cobra o meu cartão?', 'Não. Não há gateway nem cobrança nesta fase.'],
            ['Minha casa atual muda de lugar?', 'Não. O painel operacional dos clientes atuais continua no login de sempre.'],
            ['O e-mail de verificação é real?', 'Não. O adaptador é simulado e só funciona no ambiente local de demonstração.'],
          ].map(([question, answer]) => (
            <details key={question} className="rounded-2xl bg-white p-5">
              <summary className="cursor-pointer font-medium">{question}</summary>
              <p className="mt-2 text-slate-600">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 text-center">
        <h2 className="text-4xl font-semibold">Pronto para montar a sua seleção?</h2>
        <Link href="/comercial/contratar" className="mt-6 inline-block rounded-full bg-slate-950 px-6 py-3 font-semibold text-white">Começar agora</Link>
      </section>
    </div>
  );
}
