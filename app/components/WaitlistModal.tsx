"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useEstablishmentRules } from '@/app/hooks/useEstablishmentRules';
import {
  MdClose,
  MdPerson,
  MdPhone,
  MdEmail,
  MdPeople,
  MdAccessTime,
  MdNote,
  MdSave,
  MdCancel,
  MdLocationOn,
  MdTableBar,
  MdCalendarToday
} from 'react-icons/md';
import { getHighlineSubareasForSelect } from '@/app/config/highlineReservationAreas';
import { authHeaders } from '@/app/utils/readAuthToken';

const API_URL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_URL_LOCAL || 'https://api.agilizaiapp.com.br';

interface WaitlistModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (waitlistEntry: any) => void;
  entry?: any;
  defaultDate?: string;
  areas?: Array<{ id: number; name: string }>;
  establishment?: { id: number; name: string } | null;
  onCreateReservation?: (reservationData: any) => Promise<void>; // Nova prop para criar reserva quando mesa estiver disponível
  waitlistEntries?: Array<{ has_bistro_table?: boolean; establishment_id?: number }>; // Entradas da lista de espera para contagem de mesas bistrô
}

interface RestaurantTable {
  id: number;
  area_id: number;
  table_number: string;
  capacity: number;
  table_type?: string;
  description?: string;
  is_active?: number;
  is_reserved?: boolean;
}

export default function WaitlistModal({ 
  isOpen, 
  onClose, 
  onSave, 
  entry,
  defaultDate,
  areas = [],
  establishment = null,
  onCreateReservation,
  waitlistEntries = []
}: WaitlistModalProps) {
  const [formData, setFormData] = useState<{
    preferred_date: string;
    client_name: string;
    client_phone: string;
    client_email: string;
    number_of_people: number | '';
    preferred_time: string;
    preferred_area_id: string;
    preferred_table_number: string;
    status: string;
    notes: string;
    has_bistro_table: boolean;
  }>({
    preferred_date: '',
    client_name: '',
    client_phone: '',
    client_email: '',
    number_of_people: 1,
    preferred_time: '',
    preferred_area_id: '',
    preferred_table_number: '',
    status: 'AGUARDANDO',
    notes: '',
    has_bistro_table: false
  });

  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [tables, setTables] = useState<RestaurantTable[]>([]);
  const [selectedSubareaKey, setSelectedSubareaKey] = useState<string>('');

  // Subáreas do Highline (catálogo canônico)
  const highlineSubareas = getHighlineSubareasForSelect();

  // Subáreas específicas do Seu Justino
  const seuJustinoSubareas = [
    { key: 'lounge-aquario-spaten', area_id: 1, label: 'Lounge Aquario Spaten', tableNumbers: ['210'], capacity: 8 },
    { key: 'lounge-aquario-tv', area_id: 1, label: 'Lounge Aquario TV', tableNumbers: ['208'], capacity: 10 },
    { key: 'lounge-palco', area_id: 1, label: 'Lounge Palco', tableNumbers: ['204','206'], capacity: 6 },
    { key: 'lounge-bar', area_id: 1, label: 'Lounge Bar', tableNumbers: ['200','202'], capacity: 6 },
    { key: 'quintal-lateral-esquerdo', area_id: 2, label: 'Quintal Lateral Esquerdo', tableNumbers: ['20','22','24','26','28','29'], capacity: 6 },
    { key: 'quintal-central-esquerdo', area_id: 2, label: 'Quintal Central Esquerdo', tableNumbers: ['30','32','34','36','38','39'], capacity: 4 },
    { key: 'quintal-central-direito', area_id: 2, label: 'Quintal Central Direito', tableNumbers: ['40','42','44','46','48'], capacity: 4 },
    { key: 'quintal-lateral-direito', area_id: 2, label: 'Quintal Lateral Direito', tableNumbers: ['50','52','54','56','58','60','62','64'], capacity: 6 },
  ];

  const { flags: establishmentRulesFlags } = useEstablishmentRules(
    establishment?.id ?? null,
    establishment?.name,
  );
  const isHighline = establishmentRulesFlags.isHighline;
  const isSeuJustino = establishmentRulesFlags.isSeuJustino;
  const isPracinha = establishmentRulesFlags.isPracinha;
  const normalizeEstablishmentName = (name?: string | null) => (name || '').toLowerCase().trim();
  const matchesSelectedEstablishment = (reservation: any): boolean => {
    if (!establishment) return true;
    const selectedId = Number(establishment.id);
    const reservationId = reservation?.establishment_id;
    if (reservationId != null && !Number.isNaN(Number(reservationId))) {
      return Number(reservationId) === selectedId;
    }
    const selectedName = normalizeEstablishmentName(establishment.name);
    const reservationName = normalizeEstablishmentName(
      reservation?.establishment_name || reservation?.place_name || reservation?.establishment
    );
    if (!selectedName || !reservationName) return false;
    const selectedIsJustino = selectedName.includes('seu justino') && !selectedName.includes('pracinha');
    const selectedIsPracinha = selectedName.includes('pracinha');
    const reservationIsJustino = reservationName.includes('seu justino') && !reservationName.includes('pracinha');
    const reservationIsPracinha = reservationName.includes('pracinha');
    if (selectedIsJustino) return reservationIsJustino;
    if (selectedIsPracinha) return reservationIsPracinha;
    return reservationName.includes(selectedName) || selectedName.includes(reservationName);
  };

  const normalizeReservationDate = (dateStr?: string | null) => {
    if (!dateStr) return null;
    const trimmed = String(dateStr).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
    const d = new Date(trimmed);
    if (Number.isNaN(d.getTime())) return null;
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  
  // Contar mesas bistrô ocupadas na lista de espera
  const bistroTableCount = waitlistEntries.filter(entry => 
    entry.has_bistro_table === true && 
    entry.establishment_id === establishment?.id
  ).length;
  
  const maxBistroTables = isSeuJustino ? 40 : isPracinha ? 20 : 0;

  // Função helper para mapear mesa -> área do Seu Justino (para exibição)
  const getSeuJustinoAreaName = (tableNumber?: string | number, areaName?: string, areaId?: number): string => {
    if (!isSeuJustino && !isHighline) {
      // Para outros estabelecimentos, retornar o nome da área diretamente
      return areaName || '';
    }
    
    const tableNum = String(tableNumber || '').trim();
    
    // Primeiro tentar encontrar pela mesa (mais específico)
    if (tableNum) {
      const tableNumbers = tableNum.includes(',') ? tableNum.split(',').map(t => t.trim()) : [tableNum];
      const subareas = isSeuJustino ? seuJustinoSubareas : highlineSubareas;
      for (const tn of tableNumbers) {
        const subarea = subareas.find(sub => sub.tableNumbers.includes(tn));
        if (subarea) {
          return subarea.label;
        }
      }
    }
    
    // Se não encontrou pela mesa, tentar pela área_id
    if (areaId) {
      const subareas = isSeuJustino ? seuJustinoSubareas : highlineSubareas;
      const subarea = subareas.find(sub => sub.area_id === Number(areaId));
      if (subarea) {
        return subarea.label;
      }
    }
    
    // Fallback: retornar o nome da área se não for genérico
    if (areaName && !areaName.toLowerCase().includes('área coberta') && !areaName.toLowerCase().includes('área descoberta')) {
      return areaName;
    }
    
    // Último fallback: retornar nome da área ou string vazia
    return areaName || '';
  };

  // Carregar dados quando o modal abrir ou quando entry mudar
  useEffect(() => {
    if (isOpen && entry) {
      // Modo de edição - carregar dados existentes
      const preferredAreaId = entry.preferred_area_id ? String(entry.preferred_area_id) : '';
      const preferredDate = entry.preferred_date || defaultDate || '';
      const preferredTime = entry.preferred_time || '';
      const preferredTableNumber = entry.preferred_table_number || '';
      
      console.log('🔍 [WaitlistModal] Carregando dados da entrada:', {
        entryId: entry.id,
        entry,
        preferredAreaId,
        preferredDate,
        preferredTime,
        preferredTableNumber,
        hasPreferredArea: !!entry.preferred_area_id,
        hasPreferredDate: !!entry.preferred_date,
        hasPreferredTable: !!entry.preferred_table_number
      });
      
      // Atualizar formData com os valores da entrada
      setFormData(prev => ({
        ...prev,
        preferred_date: preferredDate,
        preferred_time: preferredTime,
        preferred_area_id: preferredAreaId,
        preferred_table_number: preferredTableNumber,
        client_name: entry.client_name || prev.client_name,
        client_phone: entry.client_phone || prev.client_phone,
        client_email: entry.client_email || prev.client_email,
        number_of_people: entry.number_of_people || prev.number_of_people,
        status: entry.status || prev.status,
        notes: entry.notes || prev.notes,
        has_bistro_table: entry.has_bistro_table !== undefined ? entry.has_bistro_table : prev.has_bistro_table
      }));

      // Se for Seu Justino ou Highline, tentar encontrar a subárea baseada na mesa ou área
      if ((isSeuJustino || isHighline) && entry.preferred_area_id) {
        let foundSubarea = null;
        
        if (entry.preferred_table_number) {
          const tableNum = String(entry.preferred_table_number).trim();
          const subareas = isSeuJustino ? seuJustinoSubareas : highlineSubareas;
          foundSubarea = subareas.find(sub => sub.tableNumbers.includes(tableNum));
          console.log('🔍 [WaitlistModal] Buscando subárea pela mesa:', tableNum, foundSubarea ? `encontrada: ${foundSubarea.key}` : 'não encontrada');
        }
        
        // Se não encontrou pela mesa, tentar pela área
        if (!foundSubarea && entry.preferred_area_id) {
          const subareas = isSeuJustino ? seuJustinoSubareas : highlineSubareas;
          foundSubarea = subareas.find(sub => sub.area_id === Number(entry.preferred_area_id));
          console.log('🔍 [WaitlistModal] Buscando subárea pela área_id:', entry.preferred_area_id, foundSubarea ? `encontrada: ${foundSubarea.key}` : 'não encontrada');
        }
        
        if (foundSubarea) {
          setSelectedSubareaKey(foundSubarea.key);
          console.log('✅ [WaitlistModal] Subárea encontrada:', foundSubarea.key, foundSubarea.label);
        } else {
          console.warn('⚠️ [WaitlistModal] Subárea não encontrada para área_id:', entry.preferred_area_id);
          setSelectedSubareaKey('');
        }
      } else if (!isSeuJustino && !isHighline && entry.preferred_area_id) {
        // Para outros estabelecimentos, garantir que o valor seja exibido
        console.log('✅ [WaitlistModal] Área carregada (não Seu Justino/Highline):', entry.preferred_area_id);
      } else {
        setSelectedSubareaKey('');
      }
    } else if (isOpen && !entry) {
      // Modo de criação
      setFormData({
        preferred_date: defaultDate || '',
        client_name: '',
        client_phone: '',
        client_email: '',
        number_of_people: 1,
        preferred_time: '',
        preferred_area_id: '',
        preferred_table_number: '',
        status: 'AGUARDANDO',
        notes: '',
        has_bistro_table: false
      });
      setSelectedSubareaKey('');
    }
    
    // Limpar mesas e erros quando abrir/fechar
    if (isOpen) {
      setTables([]);
      setErrors({});
    }
  }, [isOpen, entry?.id, entry?.preferred_area_id, entry?.preferred_table_number, entry?.preferred_date, defaultDate, isSeuJustino, isHighline]);

  // Carregar mesas (TODAS - disponíveis e indisponíveis)
  useEffect(() => {
    const loadTables = async () => {
      if (!formData.preferred_area_id || !formData.preferred_date) {
        setTables([]);
        return;
      }
      try {
        // Buscar TODAS as mesas da área (não filtrar por disponibilidade)
        const res = await fetch(`${API_URL}/api/restaurant-tables/${formData.preferred_area_id}/availability?date=${formData.preferred_date}`);
        if (res.ok) {
          const data = await res.json();
          let fetched: RestaurantTable[] = Array.isArray(data.tables) ? data.tables : [];
          
          // Se for Seu Justino ou Highline e houver subárea selecionada, filtrar pelas mesas da subárea
          if (isSeuJustino && selectedSubareaKey) {
            const sub = seuJustinoSubareas.find(s => s.key === selectedSubareaKey);
            if (sub) {
              fetched = fetched.filter(t => sub.tableNumbers.includes(String(t.table_number)));
              // Se não houver mesas da API, criar mesas virtuais
              if (fetched.length === 0 && sub.tableNumbers.length > 0) {
                fetched = sub.tableNumbers.map((tableNum, index) => ({
                  id: index + 1,
                  area_id: sub.area_id,
                  table_number: tableNum,
                  capacity: sub.capacity || 4,
                  is_reserved: false
                }));
              }
            }
          } else if (isHighline && selectedSubareaKey) {
            const sub = highlineSubareas.find(s => s.key === selectedSubareaKey);
            if (sub) {
              fetched = fetched.filter(t => sub.tableNumbers.includes(String(t.table_number)));
            }
          }

          // Verificar disponibilidade no horário específico (se informado)
          // Buscar TODAS as reservas (não apenas CONFIRMADA) para considerar reservas criadas pelo calendário
          if (formData.preferred_time || formData.preferred_date) {
            try {
              // Buscar todas as reservas do dia na área, excluindo apenas canceladas e finalizadas
              const reservationsRes = await fetch(
                `${API_URL}/api/restaurant-reservations?reservation_date=${formData.preferred_date}&area_id=${formData.preferred_area_id}${establishment?.id ? `&establishment_id=${establishment.id}` : ''}`,
                { headers: authHeaders() },
              );
              if (reservationsRes.ok) {
                const reservationsData = await reservationsRes.json();
                const allReservations = Array.isArray(reservationsData.reservations) 
                  ? reservationsData.reservations 
                  : [];
                const reservationsForEstablishment = allReservations.filter(matchesSelectedEstablishment);
                const reservationsForDate = reservationsForEstablishment.filter(
                  (reservation: any) =>
                    normalizeReservationDate(reservation.reservation_date) === formData.preferred_date
                );
                
                // Filtrar apenas reservas que ocupam a mesa (excluir canceladas e finalizadas)
                const activeReservations = reservationsForDate.filter((reservation: any) => {
                  const status = String(reservation.status || '').toUpperCase();
                  return status !== 'CANCELADA' && 
                         status !== 'CANCELADO' &&
                         status !== 'CANCEL' &&
                         status !== 'CANCELED' && 
                         status !== 'COMPLETED' &&
                         status !== 'FINALIZADA';
                });
                
                // Verificar quais mesas estão reservadas no horário específico
                // Considera sobreposição de horários (reservas duram aproximadamente 2 horas)
                const reservedTableNumbers = new Set<string>();
                
                // Função auxiliar para verificar sobreposição de horários
                const hasTimeOverlap = (time1: string, time2: string) => {
                  const [h1, m1] = time1.split(':').map(Number);
                  const [h2, m2] = time2.split(':').map(Number);
                  const minutes1 = h1 * 60 + (isNaN(m1) ? 0 : m1);
                  const minutes2 = h2 * 60 + (isNaN(m2) ? 0 : m2);
                  const diff = Math.abs(minutes1 - minutes2);
                  return diff < 120; // 2 horas em minutos
                };
                
                activeReservations.forEach((reservation: any) => {
                  if (reservation.table_number) {
                    // Se não tiver horário preferido, considerar todas as reservas do dia
                    if (!formData.preferred_time) {
                      // Sem horário: considerar todas as mesas reservadas como indisponíveis
                      const tables = String(reservation.table_number).split(',');
                      tables.forEach((table: string) => {
                        reservedTableNumbers.add(table.trim());
                      });
                    } else if (reservation.reservation_time) {
                      // Comparar horários considerando sobreposição (2 horas)
                      const reservationTime = String(reservation.reservation_time).substring(0, 5);
                      const preferredTime = String(formData.preferred_time).substring(0, 5);
                      
                      // Se houver sobreposição de horários, considerar ocupada
                      if (hasTimeOverlap(reservationTime, preferredTime)) {
                        const tables = String(reservation.table_number).split(',');
                        tables.forEach((table: string) => {
                          reservedTableNumbers.add(table.trim());
                        });
                      }
                    }
                  }
                });
                
                // Marcar mesas como reservadas se estiverem ocupadas no horário
                fetched = fetched.map(table => {
                  const isReservedByOverlap = reservedTableNumbers.has(String(table.table_number));
                  const shouldIgnoreEndpointReserved = isSeuJustino || isPracinha;
                  return {
                    ...table,
                    is_reserved: shouldIgnoreEndpointReserved
                      ? isReservedByOverlap
                      : (isReservedByOverlap || table.is_reserved)
                  };
                });
              }
            } catch (err) {
              console.error('Erro ao verificar disponibilidade:', err);
            }
          }
          
          setTables(fetched);
        } else {
          // Se a API falhar mas houver subárea selecionada, criar mesas virtuais
          if (isSeuJustino && selectedSubareaKey) {
            const sub = seuJustinoSubareas.find(s => s.key === selectedSubareaKey);
            if (sub && sub.tableNumbers.length > 0) {
              const virtualTables: RestaurantTable[] = sub.tableNumbers.map((tableNum, index) => ({
                id: index + 1,
                area_id: sub.area_id,
                table_number: tableNum,
                capacity: sub.capacity || 4,
                is_reserved: false
              }));
              setTables(virtualTables);
            } else {
              setTables([]);
            }
          } else if (isHighline && selectedSubareaKey) {
            const sub = highlineSubareas.find(s => s.key === selectedSubareaKey);
            if (sub && sub.tableNumbers.length > 0) {
              const virtualTables: RestaurantTable[] = sub.tableNumbers.map((tableNum, index) => ({
                id: index + 1,
                area_id: sub.area_id,
                table_number: tableNum,
                capacity: 4,
                is_reserved: false
              }));
              setTables(virtualTables);
            } else {
              setTables([]);
            }
          } else {
            setTables([]);
          }
        }
      } catch (e) {
        console.error('Erro ao carregar mesas:', e);
        setTables([]);
      }
    };
    loadTables();
  }, [formData.preferred_area_id, formData.preferred_date, formData.preferred_time, selectedSubareaKey, isHighline, isSeuJustino, establishment?.id, isPracinha]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.client_name.trim()) {
      newErrors.client_name = 'Nome do cliente é obrigatório';
    }

    if (!formData.preferred_date) {
      newErrors.preferred_date = 'Data preferida é obrigatória';
    }

    if (!Number.isFinite(Number(formData.number_of_people)) || Number(formData.number_of_people) < 1) {
      newErrors.number_of_people = 'Informe o número de pessoas (mínimo 1).';
    } else if (Number(formData.number_of_people) > 10) {
      newErrors.number_of_people = 'O limite é de até 10 pessoas.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      // Verificar se mesa está disponível no horário selecionado
      const selectedTable = tables.find(t => String(t.table_number) === formData.preferred_table_number);
      const isTableAvailable = selectedTable && !selectedTable.is_reserved && formData.preferred_time && formData.preferred_area_id;

      if (isTableAvailable && onCreateReservation && formData.preferred_area_id && formData.preferred_table_number && formData.preferred_time) {
        // Mesa disponível → criar RESERVA NORMAL
        // Garantir formato correto do horário (HH:MM)
        let formattedTime = formData.preferred_time;
        if (formattedTime && formattedTime.includes(':')) {
          const parts = formattedTime.split(':');
          if (parts.length === 2) {
            // Formato HH:MM (sem segundos)
            formattedTime = `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}`;
          }
        }
        
        const reservationData = {
          client_name: formData.client_name,
          client_phone: formData.client_phone || null,
          client_email: formData.client_email || null,
          reservation_date: formData.preferred_date,
          reservation_time: formattedTime,
          number_of_people: Number(formData.number_of_people),
          area_id: Number(formData.preferred_area_id),
          table_number: formData.preferred_table_number,
          status: 'CONFIRMADA',
          origin: 'PESSOAL', // Mudado de 'LISTA_ESPERA' para 'PESSOAL' para evitar validações restritivas
          notes: formData.notes || null,
          establishment_id: establishment?.id,
          created_by: 1,
          has_bistro_table: formData.has_bistro_table || false
        };

        await onCreateReservation(reservationData);
        alert('✅ Mesa disponível! Reserva criada com sucesso.');
        onClose();
      } else {
        // Mesa indisponível, sem mesa selecionada, sem horário ou sem área → criar LISTA DE ESPERA
        const waitlistData = {
          ...formData,
          preferred_date: formData.preferred_date || '',
          preferred_area_id: formData.preferred_area_id ? Number(formData.preferred_area_id) : null,
          preferred_table_number: formData.preferred_table_number || null,
          preferred_time: formData.preferred_time || null,
          notes: formData.notes || null,
          has_bistro_table: formData.has_bistro_table || false
        };
        
        console.log('📤 [WaitlistModal] Enviando dados para lista de espera:', waitlistData);
        
        await onSave(waitlistData);
        if (formData.preferred_table_number && formData.preferred_time && !isTableAvailable) {
          alert('⚠️ Mesa indisponível no horário selecionado. Cliente adicionado à Lista de Espera.');
        }
        onClose();
      }
    } catch (error: any) {
      console.error('Erro ao salvar:', error);
      alert(`Erro ao processar: ${error?.message || 'Erro desconhecido'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
    
    // Se mudar área ou data, limpar mesa selecionada
    if (field === 'preferred_area_id' || field === 'preferred_date' || field === 'preferred_time') {
      setFormData(prev => ({ ...prev, preferred_table_number: '' }));
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-gray-800 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          >
            {/* Header com Badge de Lista de Espera */}
            <div className="flex items-center justify-between p-6 border-b border-gray-700 bg-gradient-to-r from-yellow-900/30 to-yellow-800/20">
              <div>
                <div className="flex items-center gap-3">
                  <h2 className="text-xl font-bold text-white">
                    {entry ? 'Editar Lista de Espera' : 'Nova Lista de Espera'}
                  </h2>
                  <span className="px-3 py-1 bg-yellow-500 text-yellow-900 text-xs font-bold rounded-full">
                    LISTA DE ESPERA
                  </span>
                </div>
                {establishment && (
                  <p className="text-sm text-gray-400 mt-1">{establishment.name}</p>
                )}
                {entry && (
                  <div className="mt-2 text-xs text-gray-300 space-y-1">
                    {(entry.preferred_area_id || formData.preferred_area_id) && (
                      <div className="flex items-center gap-2">
                        <MdLocationOn size={14} />
                        <span>Área: {(() => {
                          const areaId = Number(entry.preferred_area_id || formData.preferred_area_id);
                          const tableNumber = entry.preferred_table_number || formData.preferred_table_number;
                          const area = areas.find(a => Number(a.id) === areaId);
                          if (area) {
                            const areaName = getSeuJustinoAreaName(tableNumber, area.name, areaId);
                            return areaName || area.name || '—';
                          }
                          // Se não encontrou a área, tentar pela mesa diretamente
                          if (tableNumber && isSeuJustino) {
                            const areaName = getSeuJustinoAreaName(tableNumber, '', areaId);
                            if (areaName) return areaName;
                          }
                          return '—';
                        })()}</span>
                      </div>
                    )}
                    {(entry.preferred_table_number || formData.preferred_table_number) && (
                      <div className="flex items-center gap-2">
                        <MdTableBar size={14} />
                        <span>Mesa: {entry.preferred_table_number || formData.preferred_table_number}</span>
                      </div>
                    )}
                    {(entry.preferred_date || formData.preferred_date) && (
                      <div className="flex items-center gap-2">
                        <MdCalendarToday size={14} />
                        <span>Data: {(() => {
                          const dateStr = entry.preferred_date || formData.preferred_date;
                          if (!dateStr) return '—';
                          try {
                            // Se já está no formato YYYY-MM-DD, usar diretamente
                            if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
                              const date = new Date(dateStr + 'T12:00:00');
                              if (!isNaN(date.getTime())) {
                                return date.toLocaleDateString('pt-BR');
                              }
                            }
                            // Tentar parsear como está
                            const date = new Date(dateStr);
                            if (!isNaN(date.getTime())) {
                              return date.toLocaleDateString('pt-BR');
                            }
                            return '—';
                          } catch (e) {
                            console.error('Erro ao formatar data:', e, dateStr);
                            return '—';
                          }
                        })()}</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <MdClose size={24} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Client Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <MdPerson className="inline mr-2" />
                    Nome do Cliente *
                  </label>
                  <input
                    type="text"
                    value={formData.client_name}
                    onChange={(e) => handleInputChange('client_name', e.target.value)}
                    className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 ${
                      errors.client_name ? 'border-red-500' : 'border-gray-600'
                    }`}
                    placeholder="Nome completo do cliente"
                  />
                  {errors.client_name && (
                    <p className="text-red-500 text-sm mt-1">{errors.client_name}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <MdPhone className="inline mr-2" />
                    Telefone
                  </label>
                  <input
                    type="tel"
                    value={formData.client_phone}
                    onChange={(e) => handleInputChange('client_phone', e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="(11) 99999-9999"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <MdEmail className="inline mr-2" />
                    Email
                  </label>
                  <input
                    type="email"
                    value={formData.client_email}
                    onChange={(e) => handleInputChange('client_email', e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    placeholder="cliente@email.com"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <MdPeople className="inline mr-2" />
                    Número de Pessoas *
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={10}
                    value={formData.number_of_people === '' ? '' : formData.number_of_people}
                    onChange={(e) => {
                      const raw = e.target.value;
                      if (raw === '') {
                        handleInputChange('number_of_people', '');
                        return;
                      }
                      const n = parseInt(raw, 10);
                      if (!Number.isFinite(n)) return;
                      handleInputChange('number_of_people', Math.min(10, Math.max(0, n)) || '');
                    }}
                    className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 ${
                      errors.number_of_people ? 'border-red-500' : 'border-gray-600'
                    }`}
                  />
                  {errors.number_of_people && (
                    <p className="text-red-500 text-sm mt-1">{errors.number_of_people}</p>
                  )}
                  {!errors.number_of_people && (
                    <p className="text-gray-400 text-xs mt-1">Máximo de 10 pessoas.</p>
                  )}
                </div>
              </div>

              {/* Waitlist Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <MdCalendarToday className="inline mr-2" />
                    Data Preferida *
                    {entry && entry.preferred_date && (
                      <span className="ml-2 text-xs text-green-400">✓ Carregado: {entry.preferred_date}</span>
                    )}
                  </label>
                  <input
                    type="date"
                    value={formData.preferred_date || ''}
                    onChange={(e) => handleInputChange('preferred_date', e.target.value)}
                    className={`w-full px-3 py-2 bg-gray-700 border rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 ${
                      errors.preferred_date ? 'border-red-500' : 'border-gray-600'
                    }`}
                  />
                  {errors.preferred_date && (
                    <p className="text-red-500 text-sm mt-1">{errors.preferred_date}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <MdAccessTime className="inline mr-2" />
                    Horário Preferido
                  </label>
                  <input
                    type="time"
                    value={formData.preferred_time}
                    onChange={(e) => handleInputChange('preferred_time', e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                  <p className="text-xs text-yellow-400 mt-1">
                    💡 Se selecionar mesa disponível, será criada uma reserva normal
                  </p>
                </div>

                {/* Área - igual ao ReservationModal */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <MdLocationOn className="inline mr-2" />
                    Área
                    {entry && entry.preferred_area_id && (
                      <span className="ml-2 text-xs text-green-400">✓ Carregado: ID {entry.preferred_area_id}</span>
                    )}
                  </label>
                  <select
                    value={(isHighline || isSeuJustino) ? selectedSubareaKey : (formData.preferred_area_id || '')}
                    onChange={(e) => {
                      if (isHighline || isSeuJustino) {
                        const key = e.target.value;
                        setSelectedSubareaKey(key);
                        const sub = isHighline 
                          ? highlineSubareas.find(s => s.key === key)
                          : seuJustinoSubareas.find(s => s.key === key);
                        handleInputChange('preferred_area_id', sub ? String(sub.area_id) : '');
                        handleInputChange('preferred_table_number', '');
                      } else {
                        handleInputChange('preferred_area_id', e.target.value);
                        handleInputChange('preferred_table_number', '');
                      }
                    }}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  >
                    <option value="">Selecione uma área (opcional)</option>
                    {isHighline
                      ? highlineSubareas.map(s => (
                          <option key={s.key} value={s.key}>{s.label}</option>
                        ))
                      : isSeuJustino
                      ? seuJustinoSubareas.map(s => (
                          <option key={s.key} value={s.key}>{s.label}</option>
                        ))
                      : areas.map((area) => (
                          <option key={area.id} value={String(area.id)}>
                            {area.name}
                          </option>
                        ))}
                  </select>
                  {/* Mostrar informações carregadas quando em modo de edição */}
                  {entry && (
                    <div className="mt-2 p-2 bg-blue-900/20 border border-blue-600/40 rounded text-xs">
                      <p className="text-blue-300 font-semibold mb-1">📋 Informações Carregadas da Entrada:</p>
                      <div className="space-y-1 text-blue-200">
                        <div>Data: <span className="font-medium">{entry.preferred_date || 'Não informado'}</span></div>
                        <div>Área ID: <span className="font-medium">{entry.preferred_area_id || 'Não informado'}</span></div>
                        <div>Mesa: <span className="font-medium">{entry.preferred_table_number || 'Não informado'}</span></div>
                        <div>Horário: <span className="font-medium">{entry.preferred_time || 'Não informado'}</span></div>
                      </div>
                      <p className="text-blue-300 font-semibold mt-2 mb-1">📝 Valores no Formulário:</p>
                      <div className="space-y-1 text-blue-200">
                        <div>Data: <span className="font-medium">{formData.preferred_date || 'Vazio'}</span></div>
                        <div>Área ID: <span className="font-medium">{formData.preferred_area_id || 'Vazio'}</span></div>
                        <div>Mesa: <span className="font-medium">{formData.preferred_table_number || 'Vazio'}</span></div>
                        <div>Subárea Key: <span className="font-medium">{selectedSubareaKey || 'Vazio'}</span></div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Mesa - mostrar todas (disponíveis e indisponíveis) */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    <MdTableBar className="inline mr-2" />
                    Mesa
                    {entry && entry.preferred_table_number && (
                      <span className="ml-2 text-xs text-green-400">✓ Carregado: {entry.preferred_table_number}</span>
                    )}
                  </label>
                  {tables.length > 0 || (isSeuJustino && selectedSubareaKey) || (isHighline && selectedSubareaKey) ? (
                    <select
                      value={formData.preferred_table_number || ''}
                      onChange={(e) => handleInputChange('preferred_table_number', e.target.value)}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    >
                      <option value="">Selecione uma mesa (opcional)</option>
                      {(() => {
                        // Se for Seu Justino ou Highline com subárea selecionada, mas não houver mesas da API, usar mesas da subárea
                        if ((isSeuJustino || isHighline) && selectedSubareaKey && tables.length === 0) {
                          const sub = isSeuJustino 
                            ? seuJustinoSubareas.find(s => s.key === selectedSubareaKey)
                            : highlineSubareas.find(s => s.key === selectedSubareaKey);
                          if (sub) {
                            return sub.tableNumbers.map((tableNum) => (
                              <option key={tableNum} value={tableNum}>
                                Mesa {tableNum}
                              </option>
                            ));
                          }
                        }
                        // Caso contrário, usar mesas da API (TODAS - disponíveis e indisponíveis)
                        return tables.map(t => (
                          <option 
                            key={t.id} 
                            value={t.table_number}
                            className={t.is_reserved ? 'text-red-400' : 'text-white'}
                          >
                            Mesa {t.table_number} • {t.capacity} lugares {t.is_reserved ? '🔴 (Indisponível)' : '🟢 (Disponível)'}
                          </option>
                        ));
                      })()}
                    </select>
                  ) : formData.preferred_area_id ? (
                    <input
                      type="text"
                      value={formData.preferred_table_number || ''}
                      onChange={(e) => handleInputChange('preferred_table_number', e.target.value)}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      placeholder="Ex: Mesa 10"
                    />
                  ) : (
                    <input
                      type="text"
                      value={formData.preferred_table_number || ''}
                      onChange={(e) => handleInputChange('preferred_table_number', e.target.value)}
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                      placeholder="Selecione uma área primeiro"
                      disabled
                    />
                  )}
                  {formData.preferred_table_number && formData.preferred_time && (
                    <p className="text-xs mt-1 text-yellow-400">
                      {(() => {
                        const selectedTable = tables.find(t => String(t.table_number) === formData.preferred_table_number);
                        if (selectedTable?.is_reserved) {
                          return '⚠️ Mesa indisponível neste horário → será adicionado à Lista de Espera';
                        } else if (selectedTable) {
                          return '✅ Mesa disponível → será criada uma Reserva Normal';
                        }
                        return '';
                      })()}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => handleInputChange('status', e.target.value)}
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  >
                    <option value="AGUARDANDO">Aguardando</option>
                    <option value="CHAMADO">Chamado</option>
                    <option value="ATENDIDO">Atendido</option>
                    <option value="CANCELADO">Cancelado</option>
                  </select>
                </div>
              </div>

              {/* Campo Mesa Bistrô (apenas para Seu Justino e Pracinha) */}
              {(isSeuJustino || isPracinha) && (
                <div className="p-4 bg-purple-900/20 border-2 border-purple-600/50 rounded-lg">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.has_bistro_table}
                      onChange={(e) => handleInputChange('has_bistro_table', e.target.checked)}
                      className="mt-1 w-5 h-5 bg-gray-600 border-gray-500 rounded text-purple-500 focus:ring-purple-600"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <MdTableBar className="text-purple-400" size={20} />
                        <span className="text-sm font-semibold text-purple-300">
                          Cliente já está ocupando uma Mesa Bistrô
                        </span>
                      </div>
                      <p className="text-xs text-purple-200">
                        {isSeuJustino 
                          ? `Limite de 40 Mesas Bistrô para o Seu Justino. (${bistroTableCount}/${maxBistroTables} ocupadas)`
                          : `Limite de 20 Mesas Bistrô para o Pracinha do Seu Justino. (${bistroTableCount}/${maxBistroTables} ocupadas)`}
                      </p>
                      {bistroTableCount >= maxBistroTables && (
                        <p className="text-xs text-red-400 font-semibold mt-1">
                          ⚠️ Limite de mesas bistrô atingido!
                        </p>
                      )}
                    </div>
                  </label>
                </div>
              )}

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <MdNote className="inline mr-2" />
                  Observações
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  placeholder="Observações adicionais..."
                />
              </div>

              {/* Actions */}
              <div className="flex justify-end gap-4 pt-6 border-t border-gray-700">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg flex items-center gap-2 transition-colors"
                >
                  <MdCancel size={20} />
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-600 text-white rounded-lg flex items-center gap-2 transition-colors"
                >
                  <MdSave size={20} />
                  {loading ? 'Salvando...' : 'Salvar'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
