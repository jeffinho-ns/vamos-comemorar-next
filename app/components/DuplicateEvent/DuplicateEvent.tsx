'use client';

import React, { useState, useEffect, useCallback } from "react";
import { EventData } from "../../types/types";
import Image from "next/image";
import EventMediaPicker from "@/app/components/EventMediaPicker";
import Modal from "../ui/Modal";
import { MdSearch, MdUpload, MdDelete } from "react-icons/md";
import { useEntitlements } from "@/app/context/EntitlementsContext";
import { isEstablishmentMediaEnabled, uploadEventImageToCatalog, uploadSharedImageViaApi, mediaAuthHeaders, previewUrlFromStoragePath } from "@/app/utils/establishmentMedia";
import { resolvePublicImageUrl } from "@/app/utils/publicImageUrl";
import { readAuthToken } from "@/app/utils/readAuthToken";

// Adicione a URL base do seu servidor de imagens
const BASE_IMAGE_URL = 'https://grupoideiaum.com.br/cardapio-agilizaiapp/';

interface DuplicateEventProps {
  isOpen: boolean;
  onRequestClose: () => void;
  event: EventData;
  onEventDuplicated: () => void; // Callback quando evento for duplicado
}

const DuplicateEvent: React.FC<DuplicateEventProps> = ({ isOpen, onRequestClose, event, onEventDuplicated }) => {
  const { entitlements } = useEntitlements();
  const [casaDoEvento, setCasaDoEvento] = useState("");
  const [nomeDoEvento, setNomeDoEvento] = useState("");
  const [dataDoEvento, setDataDoEvento] = useState("");
  const [horaDoEvento, setHoraDoEvento] = useState("");
  const [localDoEvento, setLocalDoEvento] = useState("");
  const [categoria, setCategoria] = useState("");
  const [mesas, setMesas] = useState("");
  const [valorDaMesa, setValorDaMesa] = useState("");
  const [brinde, setBrinde] = useState("");
  const [numeroDeConvidados, setNumeroDeConvidados] = useState("");
  const [descricao, setDescricao] = useState("");
  const [valorDaEntrada, setValorDaEntrada] = useState("");
  const [observacao, setObservacao] = useState("");
  
  const [imagemDoEvento, setImagemDoEvento] = useState<File | null>(null);
  const [imagemDoCombo, setImagemDoCombo] = useState<File | null>(null);
  const [imagemEventoPreview, setImagemEventoPreview] = useState<string | null>(null);
  const [imagemComboPreview, setImagemComboPreview] = useState<string | null>(null);
  const [imagemEventoFilename, setImagemEventoFilename] = useState<string | null>(null);
  const [imagemComboFilename, setImagemComboFilename] = useState<string | null>(null);
  
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [tipoEvento, setTipoEvento] = useState<'unico' | 'semanal'>('unico');
  const [diaDaSemana, setDiaDaSemana] = useState('');

  // Estados para galeria de imagens
  const [showImageGalleryModal, setShowImageGalleryModal] = useState(false);
  const [imageGalleryField, setImageGalleryField] = useState<string>('');
  const [galleryImages, setGalleryImages] = useState<Array<{
    filename: string;
    url?: string | null;
    sourceType: string;
    imageType: string;
    usageCount: number;
  }>>([]);
  const [galleryLoading, setGalleryLoading] = useState(false);
  const [gallerySearchTerm, setGallerySearchTerm] = useState('');

  const API_URL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_URL_LOCAL;
  const API_BASE_URL = `${API_URL}/api/cardapio`;

  // Data original do evento para validação
  const [originalEventDate, setOriginalEventDate] = useState<string | null>(null);
  
  // Estado para atrações do evento original
  interface Atracao {
    nome_atracao: string;
    ambiente: string;
    horario_inicio: string;
    horario_termino: string;
  }
  const [atracoesOriginais, setAtracoesOriginais] = useState<Atracao[]>([]);

  // Função auxiliar para montar URL da imagem (para galeria)
  const getValidImageUrl = useCallback((filename: string): string => {
    if (!filename) return '';
    if (filename.startsWith('http://') || filename.startsWith('https://')) {
      return filename;
    }
    return resolvePublicImageUrl(filename, { placeholder: '', legacyBase: BASE_IMAGE_URL, apiBase: API_URL || undefined });
  }, [API_URL]);

  // Função auxiliar para montar a URL completa da imagem
  const getImageUrl = useCallback((imageValue: string | null | undefined, imageUrl?: string | null): string => {
    if (imageUrl && (imageUrl.startsWith('http://') || imageUrl.startsWith('https://'))) {
      return imageUrl;
    }
    
    if (!imageValue) {
      return "https://via.placeholder.com/150";
    }
    
    const trimmed = String(imageValue).trim();
    if (!trimmed || trimmed === 'null' || trimmed === 'undefined') {
      return "https://via.placeholder.com/150";
    }
    
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      return trimmed;
    }

    if (trimmed.startsWith('media/establishments/') || trimmed.includes('/')) {
      return resolvePublicImageUrl(trimmed, { legacyBase: BASE_IMAGE_URL, apiBase: API_URL || undefined });
    }
    
    return `${BASE_IMAGE_URL}${trimmed}`;
  }, [API_URL]);

  useEffect(() => {
    if (event) {
      const formattedDate = event.data_do_evento
        ? new Date(event.data_do_evento).toISOString().split("T")[0]
        : "";

      // Armazenar data original para validação
      setOriginalEventDate(formattedDate);

      setCasaDoEvento(event.casa_do_evento || "");
      setNomeDoEvento(event.nome_do_evento || "");
      // Para duplicação, não preencher a data inicialmente (usuário deve escolher)
      setDataDoEvento("");
      setHoraDoEvento(event.hora_do_evento || "");
      setLocalDoEvento(event.local_do_evento || "");
      setCategoria(event.categoria || "");
      
      setMesas(event.mesas !== null ? String(event.mesas) : "");
      setValorDaMesa(event.valor_da_mesa !== null ? String(event.valor_da_mesa) : "");
      setBrinde(event.brinde || "");
      setNumeroDeConvidados(event.numero_de_convidados !== null ? String(event.numero_de_convidados) : "");
      setDescricao(event.descricao || "");
      setValorDaEntrada(event.valor_da_entrada !== null ? String(event.valor_da_entrada) : "");
      setObservacao(event.observacao || "");

      setTipoEvento(event.tipo_evento || "unico");
      setDiaDaSemana(event.dia_da_semana !== null ? String(event.dia_da_semana) : "");
      
      setImagemEventoPreview(getImageUrl(event.imagem_do_evento, event.imagem_do_evento_url));
      setImagemComboPreview(getImageUrl(event.imagem_do_combo, event.imagem_do_combo_url));
      
      setImagemDoEvento(null);
      setImagemDoCombo(null);
      setImagemEventoFilename(null);
      setImagemComboFilename(null);
      
      // Buscar atrações do evento original
      if (event.id) {
        fetchAtracoes(event.id);
      }
    }
  }, [event, getImageUrl]);

  // Função para buscar atrações do evento original
  const fetchAtracoes = async (eventoId: number) => {
    try {
      // Buscar atrações através do endpoint de check-ins que retorna as atrações
      const response = await fetch(`${API_URL}/api/v1/eventos/${eventoId}/checkins`, {
        headers: mediaAuthHeaders(entitlements.organizationId),
      });
      
      if (response.ok) {
        const data = await response.json();
        const atracoes = data.dados?.atracoes || [];
        setAtracoesOriginais(atracoes);
        console.log('✅ Atrações do evento original carregadas:', atracoes.length);
      }
    } catch (error) {
      console.error('Erro ao buscar atrações do evento original:', error);
      setAtracoesOriginais([]);
    }
  };

  // Função para buscar imagens da galeria
  const fetchGalleryImages = useCallback(async (): Promise<Array<{
    filename: string;
    url?: string | null;
    thumbUrl?: string | null;
    mediumUrl?: string | null;
    fullUrl?: string | null;
    sourceType: string;
    imageType: string;
    usageCount: number;
  }>> => {
    if (!API_BASE_URL) return [];
    setGalleryLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/gallery/images`, {
        headers: mediaAuthHeaders(entitlements.organizationId),
        cache: 'no-store',
      });
      if (response.ok) {
        const data = await response.json();
        const images = data.images || [];
        setGalleryImages(images);
        return images;
      } else {
        const payload = await response.json().catch(() => null) as { error?: string; message?: string } | null;
        throw new Error(payload?.error || payload?.message || `Não foi possível listar a galeria (${response.status}).`);
      }
    } catch (error) {
      console.error('Erro ao buscar imagens da galeria:', error);
      setGalleryImages([]);
      setError(error instanceof Error ? error.message : 'Erro ao buscar imagens da galeria.');
      return [];
    } finally {
      setGalleryLoading(false);
    }
  }, [API_BASE_URL, entitlements.organizationId]);

  // Função para abrir galeria de imagens
  const openImageGallery = useCallback((field: string) => {
    setImageGalleryField(field);
    setShowImageGalleryModal(true);
    if (process.env.NEXT_PUBLIC_ESTABLISHMENT_MEDIA_ENABLED !== 'true') fetchGalleryImages();
  }, [fetchGalleryImages]);

  const pickPersistValue = useCallback((filename: string, fullUrl?: string | null) => {
    const f = String(filename || '').trim();
    if (f && !f.startsWith('http://') && !f.startsWith('https://')) return f;
    if (f) return f;
    return String(fullUrl || '').trim();
  }, []);

  // Função para selecionar imagem da galeria
  const handleSelectGalleryImage = useCallback((filename: string, fullUrl?: string | null, previewUrlOverride?: string | null) => {
    const persistedValue = pickPersistValue(filename, fullUrl);
    const previewUrl = getValidImageUrl(previewUrlOverride || fullUrl || persistedValue);
    
    if (imageGalleryField === 'imagem_do_evento') {
      setImagemDoEvento(null);
      setImagemEventoPreview(previewUrl);
      setImagemEventoFilename(persistedValue);
    } else if (imageGalleryField === 'imagem_do_combo') {
      setImagemDoCombo(null);
      setImagemComboPreview(previewUrl);
      setImagemComboFilename(persistedValue);
    }
    
    setShowImageGalleryModal(false);
    setImageGalleryField('');
    setGallerySearchTerm('');
  }, [imageGalleryField, getValidImageUrl, pickPersistValue]);

  // Função para deletar imagem da galeria
  const handleDeleteGalleryImage = useCallback(
    async (filename: string, e: React.MouseEvent) => {
      e.stopPropagation();
      
      if (!confirm(`Tem certeza que deseja deletar a imagem "${filename}"?`)) {
        return;
      }

      if (!API_BASE_URL) return;

      try {
        const response = await fetch(`${API_BASE_URL}/gallery/images/${encodeURIComponent(filename)}`, {
          method: 'DELETE',
          headers: mediaAuthHeaders(entitlements.organizationId),
        });

        if (response.ok) {
          fetchGalleryImages();
        } else {
          const errorData = await response.json().catch(() => ({}));
          alert(errorData.message || errorData.error || 'Erro ao deletar imagem.');
        }
      } catch (err) {
        console.error('Erro ao deletar imagem:', err);
        alert('Erro ao deletar imagem. Tente novamente.');
      }
    },
    [API_BASE_URL, fetchGalleryImages, entitlements.organizationId],
  );

  const uploadImage = async (file: File): Promise<{ url: string; previewUrl?: string } | null> => {
    try {
      if (isEstablishmentMediaEnabled()) {
        const placeId = Number(event?.id_place);
        if (!Number.isSafeInteger(placeId) || placeId <= 0) {
          throw new Error('Estabelecimento do evento inválido para o acervo.');
        }
        const uploaded = await uploadEventImageToCatalog({
          file,
          filename: file.name,
          placeId,
          source: 'place',
          organizationId: entitlements.organizationId,
        });
        return { url: uploaded.storagePath, previewUrl: uploaded.previewUrl };
      }
      const uploaded = await uploadSharedImageViaApi({
        file,
        filename: file.name,
        folder: 'events',
        organizationId: entitlements.organizationId,
        apiOrigin: API_URL,
        type: 'event',
      });
      await fetchGalleryImages();
      return { url: uploaded.persistValue, previewUrl: uploaded.previewUrl };
    } catch (error) {
      console.error("Erro ao enviar imagem:", error);
      setError(`Erro no upload da imagem: ${error instanceof Error ? error.message : 'Erro desconhecido.'}`);
      return null;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!event) return;
    setIsLoading(true);
    setError(null);

    const token = readAuthToken();
    if (!token) {
      setError("Token não encontrado. Faça login novamente.");
      setIsLoading(false);
      return;
    }

    // Validação: data deve ser diferente da original
    if (tipoEvento === 'unico' && dataDoEvento && originalEventDate && dataDoEvento === originalEventDate) {
      setError("A data do evento duplicado deve ser diferente da data do evento original.");
      setIsLoading(false);
      return;
    }

    // Validação: data é obrigatória para eventos únicos
    if (tipoEvento === 'unico' && !dataDoEvento) {
      setError("Data do evento é obrigatória para eventos únicos.");
      setIsLoading(false);
      return;
    }

    let finalImagemEventoFilename = event.imagem_do_evento;
    let finalImagemComboFilename = event.imagem_do_combo;

    // 1. Faz o upload da imagem do evento se um novo arquivo foi selecionado
    if (imagemDoEvento) {
      const uploadResult = await uploadImage(imagemDoEvento);
      if (!uploadResult) {
        setIsLoading(false);
        return;
      }
      finalImagemEventoFilename = uploadResult.url;
      setImagemEventoPreview(uploadResult.previewUrl || getValidImageUrl(uploadResult.url));
      setImagemEventoFilename(uploadResult.url);
    } else if (imagemEventoFilename) {
      finalImagemEventoFilename = imagemEventoFilename;
    }

    // 2. Faz o upload da imagem do combo se um novo arquivo foi selecionado
    if (imagemDoCombo) {
      const uploadResult = await uploadImage(imagemDoCombo);
      if (!uploadResult) {
        setIsLoading(false);
        return;
      }
      finalImagemComboFilename = uploadResult.url;
      setImagemComboPreview(uploadResult.previewUrl || getValidImageUrl(uploadResult.url));
      setImagemComboFilename(uploadResult.url);
    } else if (imagemComboFilename) {
      finalImagemComboFilename = imagemComboFilename;
    }

    // 3. Monta o objeto de dados para a requisição POST (criar novo evento)
    const eventData = {
      casa_do_evento: casaDoEvento,
      nome_do_evento: nomeDoEvento,
      hora_do_evento: horaDoEvento,
      local_do_evento: localDoEvento,
      categoria: categoria,
      mesas: mesas,
      valor_da_mesa: valorDaMesa,
      brinde: brinde,
      numero_de_convidados: numeroDeConvidados,
      descricao: descricao,
      valor_da_entrada: valorDaEntrada,
      observacao: observacao,
      tipo_evento: tipoEvento,
      data_do_evento: tipoEvento === 'unico' ? dataDoEvento : null,
      dia_da_semana: tipoEvento === 'semanal' ? diaDaSemana : null,
      imagem_do_evento: finalImagemEventoFilename,
      imagem_do_combo: finalImagemComboFilename,
      // IMPORTANTE: Incluir id_place do evento original para que as reservas sejam vinculadas corretamente
      id_place: event.id_place || event.establishment_id || null,
      // Incluir atrações do evento original para duplicação
      atracoes: atracoesOriginais.length > 0 ? atracoesOriginais.map(a => ({
        nome_atracao: a.nome_atracao,
        ambiente: a.ambiente,
        horario_inicio: a.horario_inicio,
        horario_termino: a.horario_termino
      })) : [],
    };

    // 4. Faz a requisição POST para criar o novo evento (duplicado)
    try {
      const response = await fetch(`${API_URL}/api/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...mediaAuthHeaders(entitlements.organizationId),
        },
        body: JSON.stringify(eventData),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        setError(`Erro ao duplicar o evento: ${errorData.message || 'Erro desconhecido.'}`);
        setIsLoading(false);
        return;
      }

      alert("Evento duplicado com sucesso!");
      onRequestClose();
      onEventDuplicated();
    } catch (err) {
      console.error("Erro ao duplicar evento:", err);
      setError("Ocorreu um erro ao duplicar o evento. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, setImage: React.Dispatch<React.SetStateAction<File | null>>, setPreview: React.Dispatch<React.SetStateAction<string | null>>, setFilename?: React.Dispatch<React.SetStateAction<string | null>>) => {
    const file = e.target.files ? e.target.files[0] : null;
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
      if (setFilename) {
        setFilename(null);
      }
    }
  };

  return (
    <Modal isOpen={isOpen} onRequestClose={onRequestClose} contentLabel="Duplicar Evento" className="fixed inset-0 flex items-center justify-center p-4" overlayClassName="fixed inset-0 bg-black bg-opacity-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold mb-4">Duplicar Evento</h2>
        {event && (
          <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-4">
            <input className="w-full p-2 border rounded" type="text" placeholder="Casa do evento" value={casaDoEvento} onChange={(e) => setCasaDoEvento(e.target.value)} required />
            <input className="w-full p-2 border rounded" type="text" placeholder="Nome do evento" value={nomeDoEvento} onChange={(e) => setNomeDoEvento(e.target.value)} required />

            <div className="col-span-2 border rounded p-3">
              <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Evento</label>
              <div className="flex items-center gap-x-6">
                <div className="flex items-center">
                  <input id="dup-tipo-unico" name="dup-tipo-evento" type="radio" value="unico" checked={tipoEvento === 'unico'} onChange={() => setTipoEvento('unico')} className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500" />
                  <label htmlFor="dup-tipo-unico" className="ml-2 block text-sm font-medium text-gray-900">Evento Único</label>
                </div>
                <div className="flex items-center">
                  <input id="dup-tipo-semanal" name="dup-tipo-evento" type="radio" value="semanal" checked={tipoEvento === 'semanal'} onChange={() => setTipoEvento('semanal')} className="h-4 w-4 border-gray-300 text-blue-600 focus:ring-blue-500" />
                  <label htmlFor="dup-tipo-semanal" className="ml-2 block text-sm font-medium text-gray-900">Evento Semanal</label>
                </div>
              </div>
            </div>

            {tipoEvento === 'unico' ? (
              <div>
                <input 
                  className="w-full p-2 border rounded" 
                  type="date" 
                  value={dataDoEvento} 
                  onChange={(e) => setDataDoEvento(e.target.value)} 
                  required 
                />
                {dataDoEvento && originalEventDate && dataDoEvento === originalEventDate && (
                  <p className="text-red-500 text-sm mt-1">⚠️ A data deve ser diferente da data do evento original ({originalEventDate})</p>
                )}
              </div>
            ) : (
              <select className="w-full p-2 border rounded" value={diaDaSemana} onChange={(e) => setDiaDaSemana(e.target.value)} required>
                <option value="" disabled>Selecione o dia da semana</option>
                <option value="0">Domingo</option>
                <option value="1">Segunda-feira</option>
                <option value="2">Terça-feira</option>
                <option value="3">Quarta-feira</option>
                <option value="4">Quinta-feira</option>
                <option value="5">Sexta-feira</option>
                <option value="6">Sábado</option>
              </select>
            )}

            <input className="w-full p-2 border rounded" type="time" placeholder="Hora do evento" value={horaDoEvento} onChange={(e) => setHoraDoEvento(e.target.value)} required />
            
            <input className="w-full p-2 border rounded" type="text" placeholder="Local do evento" value={localDoEvento} onChange={(e) => setLocalDoEvento(e.target.value)} required />
            <input className="w-full p-2 border rounded" type="text" placeholder="Categoria" value={categoria} onChange={(e) => setCategoria(e.target.value)} required />
            <input className="w-full p-2 border rounded" type="number" placeholder="Mesas" value={mesas} onChange={(e) => setMesas(e.target.value)} />
            <input className="w-full p-2 border rounded" type="number" placeholder="Valor da mesa" value={valorDaMesa} onChange={(e) => setValorDaMesa(e.target.value)} step="0.01" />
            <input className="w-full p-2 border rounded" type="text" placeholder="Brinde" value={brinde} onChange={(e) => setBrinde(e.target.value)} />
            <input className="w-full p-2 border rounded" type="number" placeholder="Número de convidados" value={numeroDeConvidados} onChange={(e) => setNumeroDeConvidados(e.target.value)} />
            <input className="w-full p-2 border rounded" type="number" placeholder="Valor da entrada" value={valorDaEntrada} onChange={(e) => setValorDaEntrada(e.target.value)} step="0.01" required />
            <textarea className="w-full p-2 border rounded col-span-2" placeholder="Descrição" value={descricao} onChange={(e) => setDescricao(e.target.value)} required />

            <div className="col-span-2 grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="flex flex-col items-center border-2 border-dashed border-gray-300 p-4 rounded-lg cursor-pointer hover:border-blue-400 transition">
                  <span className="text-sm font-semibold text-gray-500">Imagem do evento</span>
                  <input type="file" className="hidden" onChange={(e) => handleImageChange(e, setImagemDoEvento, setImagemEventoPreview, setImagemEventoFilename)} />
                  {imagemEventoPreview && (
                    <Image 
                      src={imagemEventoPreview} 
                      alt="Pré-visualização do evento" 
                      className="mt-2 h-24 w-auto rounded shadow" 
                      width={96} 
                      height={96}
                      unoptimized={true}
                    />
                  )}
                  {!imagemEventoPreview && <span className="text-xs text-gray-400">Selecione nova imagem</span>}
                </label>
                <button
                  type="button"
                  onClick={() => openImageGallery('imagem_do_evento')}
                  className="flex items-center justify-center gap-2 rounded-md bg-green-600 px-3 py-2 text-white text-sm hover:bg-green-700 transition-colors"
                >
                  <MdUpload className="h-4 w-4" />
                  Abrir Galeria
                </button>
              </div>

              <div className="flex flex-col gap-2">
                <label className="flex flex-col items-center border-2 border-dashed border-gray-300 p-4 rounded-lg cursor-pointer hover:border-blue-400 transition">
                  <span className="text-sm font-semibold text-gray-500">Imagem do combo</span>
                  <input type="file" className="hidden" onChange={(e) => handleImageChange(e, setImagemDoCombo, setImagemComboPreview, setImagemComboFilename)} />
                  {imagemComboPreview && (
                    <Image 
                      src={imagemComboPreview} 
                      alt="Pré-visualização do combo" 
                      className="mt-2 h-24 w-auto rounded shadow" 
                      width={96} 
                      height={96}
                      unoptimized={true}
                    />
                  )}
                  {!imagemComboPreview && <span className="text-xs text-gray-400">Selecione nova imagem</span>}
                </label>
                <button
                  type="button"
                  onClick={() => openImageGallery('imagem_do_combo')}
                  className="flex items-center justify-center gap-2 rounded-md bg-green-600 px-3 py-2 text-white text-sm hover:bg-green-700 transition-colors"
                >
                  <MdUpload className="h-4 w-4" />
                  Abrir Galeria
                </button>
              </div>
            </div>

            <textarea className="w-full p-2 border rounded col-span-2" placeholder="Observação" value={observacao} onChange={(e) => setObservacao(e.target.value)} />

            <button type="submit" disabled={isLoading || (tipoEvento === 'unico' && dataDoEvento === originalEventDate)} className="col-span-2 bg-green-500 text-white py-2 rounded hover:bg-green-600 transition disabled:bg-gray-400">
              {isLoading ? 'Duplicando...' : 'Duplicar Evento'}
            </button>
            {error && <p className="col-span-2 text-red-500 text-sm mt-2">{error}</p>}
          </form>
        )}
        <button onClick={onRequestClose} className="mt-4 w-full bg-gray-500 text-white py-2 rounded hover:bg-gray-600 transition">Fechar</button>
      </div>

      {/* Modal da Galeria de Imagens */}
      <Modal
        isOpen={showImageGalleryModal}
        onRequestClose={() => {
          setShowImageGalleryModal(false);
          setImageGalleryField('');
          setGallerySearchTerm('');
        }}
        contentLabel="Galeria de Imagens"
        className="fixed inset-0 flex items-center justify-center p-4 z-50"
        overlayClassName="fixed inset-0 bg-black bg-opacity-50"
      >
        <div className="bg-white rounded-lg shadow-lg w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          {process.env.NEXT_PUBLIC_ESTABLISHMENT_MEDIA_ENABLED === 'true' ? (
            <div className="p-6 overflow-y-auto">
              <h2 className="text-2xl font-bold mb-4">Galeria de Imagens</h2>
              <EventMediaPicker placeId={Number(event.id_place)} onSelect={(storagePath, previewUrl) => handleSelectGalleryImage(storagePath, previewUrl, previewUrl)} />
            </div>
          ) : (<>
          <div className="p-6 border-b">
            <h2 className="text-2xl font-bold mb-4">Galeria de Imagens</h2>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <MdSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  placeholder="Buscar imagens por nome..."
                  value={gallerySearchTerm}
                  onChange={(e) => setGallerySearchTerm(e.target.value)}
                  className="w-full rounded-md border border-gray-300 pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                onClick={async () => {
                  const input = document.createElement('input');
                  input.type = 'file';
                  input.accept = 'image/*';
                  input.onchange = async (e) => {
                    const files = (e.target as HTMLInputElement).files;
                    if (files && files[0]) {
                      const uploadResult = await uploadImage(files[0]);
                      if (uploadResult) {
                        handleSelectGalleryImage(uploadResult.url, uploadResult.url);
                      }
                    }
                  };
                  input.click();
                }}
                className="flex items-center justify-center gap-2 rounded-md bg-green-600 px-4 py-2 text-white hover:bg-green-700 transition-colors"
              >
                <MdUpload className="h-5 w-5" />
                <span>Upload</span>
              </button>
            </div>
            {!galleryLoading && galleryImages.length > 0 && (
              <div className="mt-3 text-sm text-gray-600">
                {galleryImages.filter(img => 
                  !gallerySearchTerm || 
                  img.filename.toLowerCase().includes(gallerySearchTerm.toLowerCase())
                ).length} imagem(s) encontrada(s)
              </div>
            )}
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            {galleryLoading ? (
              <div className="flex justify-center items-center py-12">
                <span className="text-gray-500">Carregando imagens...</span>
              </div>
            ) : galleryImages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-gray-500">
                <MdUpload className="h-12 w-12 mb-4 text-gray-300" />
                <p>Nenhuma imagem encontrada.</p>
                <p className="text-sm mt-1">Faça upload de uma imagem para começar.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {galleryImages
                  .filter(img => 
                    !gallerySearchTerm || 
                    img.filename.toLowerCase().includes(gallerySearchTerm.toLowerCase())
                  )
                  .map((image: any, index) => {
                    const imageUrl = image.thumbUrl || image.url || getValidImageUrl(image.filename);
                    return (
                      <div
                        key={`${image.filename}-${index}`}
                        className="relative group cursor-pointer rounded-lg border-2 border-gray-200 hover:border-blue-500 transition-all overflow-hidden shadow-md hover:shadow-lg"
                        onClick={() => handleSelectGalleryImage(image.filename, image.fullUrl || image.url || undefined, image.thumbUrl || image.url || undefined)}
                      >
                        <div className="aspect-square relative bg-gray-100">
                          <Image
                            src={imageUrl}
                            alt={image.filename}
                            fill
                            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 20vw"
                            className="object-cover transition-transform group-hover:scale-105"
                            unoptimized
                          />
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 group-hover:opacity-100 transition-opacity">
                          <div className="absolute inset-0 flex items-center justify-center gap-2">
                            <span className="text-white text-sm font-semibold bg-black/50 px-3 py-1 rounded-full">
                              Selecionar
                            </span>
                            <button
                              onClick={(e) => handleDeleteGalleryImage(image.filename, e)}
                              className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-full shadow-lg transition-transform hover:scale-110"
                              title="Deletar imagem"
                            >
                              <MdDelete className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent text-white text-xs p-2">
                          <p className="truncate font-medium">{image.filename}</p>
                          {image.sourceType && (
                            <p className="text-xs text-gray-300 mt-0.5">
                              {image.sourceType === 'menu_item' ? 'Item' : 'Bar'} • {image.usageCount}x usado
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
          </>)}
        </div>
      </Modal>
    </Modal>
  );
};

export default DuplicateEvent;

