'use client';

import { useCallback, useEffect, useState } from 'react';
import { MdAdd, MdDelete, MdEdit, MdNightlightRound } from 'react-icons/md';
import { EstablishmentInfo } from '@/app/types/aiAssistant';
import { formatFaqTopicLabel } from '@/app/types/faqTopics';
import { FeedbackBanner, SectionHeader, getApiBaseUrl, getAuthHeaders } from './shared';
import InfoTestPanel from './InfoTestPanel';

const FAQ_FIELD = 'block w-full min-w-0 rounded-full border border-gray-300 bg-transparent px-4 py-3 text-sm text-gray-900 outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 dark:border-neutral-600 dark:text-neutral-100 dark:[color-scheme:dark]';
const CATEGORIES = [
  { value: 'geral', label: 'Geral' },
  { value: 'evento', label: 'Evento' },
  { value: 'reserva', label: 'Reserva' },
  { value: 'cardapio', label: 'Cardápio' },
  { value: 'fila', label: 'Fila' },
];

const FILTERS = [{ value: 'todas', label: 'Todas' }, ...CATEGORIES];

const CATEGORY_BADGE: Record<string, string> = {
  geral: 'bg-gray-100 text-gray-600',
  evento: 'bg-fuchsia-100 text-fuchsia-700',
  reserva: 'bg-emerald-100 text-emerald-700',
  cardapio: 'bg-amber-100 text-amber-700',
  fila: 'bg-sky-100 text-sky-700',
};

type Validity = { validity_type: string; valid_from: string; valid_until: string; weekdays: number[]; priority: number; is_active: boolean; start_time: string; end_time: string };
type FormState = { id?: number; topic: string; answer: string; category: string } & Validity;
const DEFAULT_VALIDITY: Validity = { validity_type: 'permanent', valid_from: '', valid_until: '', weekdays: [], priority: 0, is_active: true, start_time: '', end_time: '' };
const TYPES: Record<string,string> = {legacy:'Legado', permanent:'Permanente', period:'Período', specific:'Data específica', recurring:'Recorrente'};
const DAYS = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
function readValidity(info: EstablishmentInfo): Validity {
 const v = info as EstablishmentInfo & Partial<Validity>;
 return {...DEFAULT_VALIDITY, validity_type:v.validity_type || 'legacy', valid_from:String(v.valid_from || '').slice(0,10), valid_until:String(v.valid_until || '').slice(0,10), weekdays:v.weekdays || [], priority:v.priority || 0, is_active:v.is_active !== false, start_time:String(v.start_time || '').slice(0,5), end_time:String(v.end_time || '').slice(0,5)};
}

const EMPTY_FORM: FormState = { topic: '', answer: '', category: 'geral', ...DEFAULT_VALIDITY };

function validityStatus(info: EstablishmentInfo) {
 const v = readValidity(info);
 if (!v.is_active) return 'Inativa';
 if (v.validity_type === 'legacy') return 'Legado';
 const today = new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const part = (type:string) => today.find(p=>p.type===type)?.value || '';
 const iso = [part('year'),part('month'),part('day')].join('-');
 if (v.valid_from && iso < v.valid_from) return 'Futura';
 if (v.valid_until && iso > v.valid_until) return 'Expirada';
 return 'Vigente';
}
export default function InfoTab({
  establishmentId,
  establishmentName = '',
}: {
  establishmentId: number | null;
  establishmentName?: string;
}) {
  const [items, setItems] = useState<EstablishmentInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [filter, setFilter] = useState('todas');
  const [statusFilter, setStatusFilter] = useState('Todas');
  const [showForm, setShowForm] = useState(false);
  const [showTest, setShowTest] = useState(false);
  const [testFocus, setTestFocus] = useState('');
  const [form, setForm] = useState<FormState>(EMPTY_FORM);

  const baseUrl = () => `${getApiBaseUrl()}/api/admin/establishments/${establishmentId}/faqs`;

  const load = useCallback(async () => {
    if (establishmentId === null) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${getApiBaseUrl()}/api/admin/establishments/${establishmentId}/faqs?include_inactive=true`, {
        headers: getAuthHeaders(),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Falha ao carregar.');
      setItems(Array.isArray(json.data) ? json.data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar.');
    } finally {
      setLoading(false);
    }
  }, [establishmentId]);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setForm(EMPTY_FORM);
    setShowForm(true);
    setSuccess(null);
  };

  const openEdit = (info: EstablishmentInfo) => {
    setForm({ id: info.id, topic: info.topic, answer: info.answer, category: info.category || 'geral', ...readValidity(info) });
    setShowForm(true);
    setSuccess(null);
  };

  const handleSubmit = async () => {
    if (establishmentId === null) return;
    if (!form.topic.trim() || !form.answer.trim()) {
      setError('Informe um título e o conteúdo.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const isEdit = Boolean(form.id);
      const res = await fetch(isEdit ? `${baseUrl()}/${form.id}` : baseUrl(), {
        method: isEdit ? 'PUT' : 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ ...form, valid_from: form.valid_from || null, valid_until: form.valid_until || null, start_time: form.start_time || null, end_time: form.end_time || null }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Falha ao salvar.');
      setShowForm(false);
      setForm(EMPTY_FORM);
      setSuccess('Informação salva. Use Teste para ver se a IA leu.');
      setTestFocus(String(json?.data?.topic || form.topic));
      setShowTest(true);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id?: number) => {
    if (establishmentId === null || !id) return;
    if (!window.confirm('Remover esta informação?')) return;
    try {
      const res = await fetch(`${baseUrl()}/${id}`, { method: 'DELETE', headers: getAuthHeaders() });
      const json = await res.json();
      if (!res.ok || !json?.success) throw new Error(json?.message || 'Falha ao remover.');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao remover.');
    }
  };

  const visible = items.filter(i => (filter === 'todas' || (i.category || 'geral') === filter) && (statusFilter === 'Todas' || validityStatus(i) === statusFilter));

  return (
    <div className="space-y-5">
      <FeedbackBanner error={error} success={success} />
      <div className="flex items-start justify-between gap-3">
        <SectionHeader
          title="Informações adicionais"
          description="Fatos oficiais da casa (horários, entrada, aniversário, bolo, cardápio, endereço, áreas). Respostas curtas e diretas podem ser respondidas direto; informações por dia, condicionais ou detalhadas são usadas pela SOL como referência para formular uma resposta natural ao cliente."
        />
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
          >
            <MdAdd size={16} />
            Adicionar
          </button>
          <button
            type="button"
            onClick={() => {
              setShowTest((open) => !open);
              setTestFocus('');
            }}
            className={`inline-flex items-center rounded-lg border px-4 py-2 text-sm font-medium ${
              showTest
                ? 'border-violet-300 bg-violet-50 text-violet-800'
                : 'border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            Teste
          </button>
        </div>
      </div>

      {showTest && establishmentId !== null ? (
        <InfoTestPanel
          establishmentId={establishmentId}
          establishmentName={establishmentName}
          items={items}
          focusTopic={testFocus}
          onClose={() => setShowTest(false)}
          onEdit={(info) => {
            setShowTest(false);
            openEdit(info);
          }}
        />
      ) : null}

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            onClick={() => setFilter(f.value)}
            className={`rounded-full px-3 py-1.5 text-sm transition-colors ${
              filter === f.value
                ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2" aria-label="Filtrar por vigência">
        {['Todas','Vigente','Futura','Expirada','Inativa','Legado'].map(status => <button key={status} type="button" aria-pressed={statusFilter===status} onClick={()=>setStatusFilter(status)} className={`rounded-full border px-3 py-1.5 text-sm ${statusFilter===status?'border-amber-500 text-amber-700':'border-gray-300 text-gray-500'}`}>{status}</button>)}
      </div>
      {showForm && (
        <div className="space-y-5 rounded-xl border border-gray-200 bg-white p-4 text-gray-900 dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100 sm:p-6">
          <h3 className="border-b border-gray-200 pb-5 text-xl font-semibold dark:border-neutral-700">{form.id ? 'Editar informação' : 'Nova informação'}</h3>
          <label className="block space-y-2 text-sm font-medium"><span>Título da informação</span>
            <input type="text" value={form.topic} onChange={e=>setForm(p=>({...p,topic:e.target.value}))} placeholder="Programação musical" className={FAQ_FIELD}/>
          </label>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block space-y-2 text-sm font-medium"><span>Categoria</span>
              <select value={form.category} onChange={e=>setForm(p=>({...p,category:e.target.value}))} className={FAQ_FIELD}>{CATEGORIES.map(c=><option key={c.value} value={c.value}>{c.label}</option>)}</select>
            </label>
            <label className="block space-y-2 text-sm font-medium"><span>Tipo de vigência</span>
              <select className={FAQ_FIELD} value={form.validity_type} onChange={e=>setForm(p=>({...p,validity_type:e.target.value,valid_from:'',valid_until:'',weekdays:[]}))}>{Object.entries(TYPES).filter(([k])=>k!=='legacy'||form.validity_type==='legacy').map(([k,v])=><option key={k} value={k}>{v}</option>)}</select>
            </label>
            {['period','specific','recurring'].includes(form.validity_type)&&<label className="block space-y-2 text-sm font-medium"><span>{form.validity_type==='specific'?'Data específica':'Início da vigência'}</span><input type="date" className={FAQ_FIELD} value={form.valid_from} onChange={e=>setForm(p=>({...p,valid_from:e.target.value}))}/></label>}
            {['period','recurring'].includes(form.validity_type)&&<label className="block space-y-2 text-sm font-medium"><span>Fim da vigência</span><input type="date" className={FAQ_FIELD} value={form.valid_until} min={form.valid_from||undefined} onChange={e=>setForm(p=>({...p,valid_until:e.target.value}))}/></label>}
          </div>
          {['period','recurring'].includes(form.validity_type)&&<fieldset><legend className="text-sm font-medium">Dias aplicáveis</legend><div className="mt-3 grid grid-cols-7 gap-1 sm:gap-2">{DAYS.map((d,i)=><button type="button" key={d} aria-pressed={form.weekdays.includes(i)} className={`rounded-xl py-3 text-xs sm:text-sm ${form.weekdays.includes(i)?'bg-amber-600 text-white':'text-gray-600 hover:bg-gray-100 dark:text-neutral-300 dark:hover:bg-neutral-800'}`} onClick={()=>setForm(p=>({...p,weekdays:p.weekdays.includes(i)?p.weekdays.filter(x=>x!==i):[...p.weekdays,i]}))}>{d}</button>)}</div></fieldset>}
          <section className="space-y-4 rounded-2xl border border-gray-200 p-4 dark:border-neutral-700">
            <h4 className="text-base font-semibold">Horários aplicáveis</h4>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block space-y-2 text-sm font-medium"><span>Horário inicial</span><input type="time" className={FAQ_FIELD} value={form.start_time} onChange={e=>setForm(p=>({...p,start_time:e.target.value}))}/></label>
              <label className="block space-y-2 text-sm font-medium"><span>Horário final</span><input type="time" className={FAQ_FIELD} value={form.end_time} onChange={e=>setForm(p=>({...p,end_time:e.target.value}))}/></label>
            </div>
            {form.start_time && form.end_time && form.end_time < form.start_time && <p className="flex items-center gap-2 text-sm text-amber-700 dark:text-amber-400"><MdNightlightRound size={20}/>Termina no dia seguinte.</p>}
            <p className="text-sm text-gray-500 dark:text-neutral-400">Deixe ambos vazios para não restringir por horário.</p>
          </section>
          <label className="block space-y-2 text-sm font-medium"><span>Conteúdo da informação</span>
            <textarea value={form.answer} onChange={e=>setForm(p=>({...p,answer:e.target.value}))} rows={5} placeholder="Conteúdo que a IA pode usar para responder..." className={FAQ_FIELD.replace('rounded-full','rounded-xl')}/>
          </label>
          <fieldset><legend className="text-sm font-medium">Prioridade</legend><div className="mt-3 flex gap-6">{[0,1].map(p=><label key={p} className="flex items-center gap-2 text-sm"><input type="radio" name="faq-priority" className="h-5 w-5 accent-amber-600" checked={form.priority===p} onChange={()=>setForm(v=>({...v,priority:p}))}/>{p?'Alta':'Normal'}</label>)}</div></fieldset>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5 accent-amber-600" checked={form.is_active} onChange={e=>setForm(p=>({...p,is_active:e.target.checked}))}/> Informação ativa</label>
          <div className="border-t border-gray-200 dark:border-neutral-700"/>
          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setForm(EMPTY_FORM);
              }}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 dark:border-neutral-600 dark:text-neutral-200 dark:hover:bg-neutral-800"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={saving}
              className="rounded-lg bg-amber-600 px-5 py-2 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-50"
            >
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </div>
      )}

      {loading ? (
        <p className="text-sm text-gray-500">Carregando informações...</p>
      ) : visible.length === 0 ? (
        <p className="rounded-lg border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-400">
          Nenhuma informação nesta categoria. Clique em &quot;Adicionar&quot; para cadastrar.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((info) => (
            <div key={info.id} className="flex flex-col rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                    CATEGORY_BADGE[info.category || 'geral'] || CATEGORY_BADGE.geral
                  }`}
                >
                  {(info.category || 'geral').charAt(0).toUpperCase() + (info.category || 'geral').slice(1)}
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(info)}
                    className="rounded p-1 text-gray-400 hover:text-gray-700"
                    aria-label="Editar"
                  >
                    <MdEdit size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(info.id)}
                    className="rounded p-1 text-red-500 hover:text-red-600"
                    aria-label="Remover"
                  >
                    <MdDelete size={16} />
                  </button>
                </div>
              </div>
              <p className="text-sm font-semibold text-gray-900">{formatFaqTopicLabel(info.topic)}</p>
              <p className="mt-1 line-clamp-4 text-xs text-gray-500">{info.answer}</p>
              <p className="mt-2 text-xs text-gray-500">{TYPES[readValidity(info).validity_type]} · {validityStatus(info)} · {readValidity(info).priority?'Alta prioridade':'Prioridade normal'}</p>
              <p className="text-xs text-gray-500">{[readValidity(info).valid_from,readValidity(info).valid_until].filter(Boolean).join(' — ')} {readValidity(info).weekdays.map(d=>DAYS[d]).join(' · ')}</p>
              {readValidity(info).start_time && <p className="text-xs text-gray-500">{readValidity(info).start_time} — {readValidity(info).end_time}{readValidity(info).end_time < readValidity(info).start_time ? ' (dia seguinte)' : ''}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
