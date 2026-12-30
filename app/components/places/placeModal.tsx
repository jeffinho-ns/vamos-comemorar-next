'use client';

import React, { useState, useEffect } from "react";
import Modal from "../ui/Modal";
import Image from "next/image";
import { Place } from "../../admin/commodities/types";
import PlaceMediaPicker from "@/app/components/PlaceMediaPicker";
import { useEntitlements } from "@/app/context/EntitlementsContext";
import {
  decideEstablishmentMediaFlow,
  persistStoragePath,
  previewUrlFromStoragePath,
  shouldUseEstablishmentMediaCatalog,
  uploadEstablishmentAsset,
  uploadSharedImageViaApi,
  mediaAuthHeaders,
} from "@/app/utils/establishmentMedia";

interface PlaceModalProps {
  isOpen: boolean;
  onRequestClose: () => void;
  addPlace: (newPlace: Place) => void;
  place?: Place | null;
}

export default function PlaceModal({ isOpen, onRequestClose, addPlace, place }: PlaceModalProps) {
  const [step, setStep] = useState(1);
  const [name, setName] = useState(place?.name || "");
  const [email, setEmail] = useState(place?.email || "");
  const [phone, setPhone] = useState(place?.phone || "");
  const [address, setAddress] = useState(place?.address || "");
  const [number, setNumber] = useState(place?.number || "");
  const [neighborhood, setNeighborhood] = useState(place?.neighborhood || "");
  const [city, setCity] = useState(place?.city || "");
  const [state, setState] = useState(place?.state || "");
  const [zipcode, setZipcode] = useState(place?.zipcode || "");
  const [description, setDescription] = useState(place?.description || "");
  const [latitude, setLatitude] = useState(place?.latitude || "");
  const [longitude, setLongitude] = useState(place?.longitude || "");
  const [slug, setSlug] = useState(place?.slug || "");
  const [status, setStatus] = useState(place?.status || "active");
  const API_URL = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_URL_LOCAL;

  const commoditiesOptions = [
    { name: "Pet Friendly", icon: "🐶", description: "Aceita animais de estimação" },
    { name: "Área Aberta", icon: "🌳", description: "Possui área externa" },
    { name: "Acessível", icon: "♿", description: "Acessibilidade garantida" },
    { name: "Estacionamento", icon: "🚗", description: "Possui estacionamento" },
    { name: "+18", icon: "🍺", description: "Permitido apenas para maiores de 18 anos" },
    { name: "Mesas", icon: "🪑", description: "Possui mesas para os clientes" },
  ];

  const [commodities, setCommodities] = useState(commoditiesOptions.map(option => ({ ...option, enabled: false })));
  const [photos, setPhotos] = useState<(File | null)[]>(Array(10).fill(null));
  const [previewPhotos, setPreviewPhotos] = useState<string[]>(Array(10).fill(""));
  const [logo, setLogo] = useState<File | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(place?.logo || "");
  const [catalogLogoPath, setCatalogLogoPath] = useState<string | null>(null);
  const [catalogPhotoPaths, setCatalogPhotoPaths] = useState<(string | null)[]>(Array(10).fill(null));
  const [mediaField, setMediaField] = useState<"logo" | number | null>(null);
  const [submitError, setSubmitError] = useState("");
  const { entitlements } = useEntitlements();
  const mediaEnabled = shouldUseEstablishmentMediaCatalog();
  const placeId = Number(place?.id);
  const previewPlaceImage = (value: string | null | undefined): string => {
    const trimmed = String(value || "").trim();
    if (!trimmed) return "";
    if (trimmed.startsWith("blob:") || trimmed.startsWith("data:") || trimmed.startsWith("http")) return trimmed;
    if (trimmed.startsWith("media/establishments/") || trimmed.includes("/")) return previewUrlFromStoragePath(persistStoragePath(trimmed) || trimmed);
    if (trimmed.includes("/public/images/")) return previewUrlFromStoragePath(persistStoragePath(trimmed));
    return trimmed;
  };

  useEffect(() => {
    setSlug(name.toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]+/g, ""));
  }, [name]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setLogo(file);
      setLogoUrl(URL.createObjectURL(file));
    }
  };

  const handlePhotoChange = (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const updatedPhotos = [...photos];
      updatedPhotos[index] = file;
      setPhotos(updatedPhotos);

      const updatedPreviews = [...previewPhotos];
      updatedPreviews[index] = URL.createObjectURL(file);
      setPreviewPhotos(updatedPreviews);
    }
  };

  const handleSubmit = async () => {
    try {
      setSubmitError("");
      const hasNewMedia = Boolean(logo) || photos.some(Boolean) || Boolean(catalogLogoPath) || catalogPhotoPaths.some(Boolean);
      let catalogEstablishmentId: number | null = null;
      if (mediaEnabled && hasNewMedia && Number.isSafeInteger(placeId) && placeId > 0) {
        const decision = await decideEstablishmentMediaFlow({
          kind: "place",
          legacyId: placeId,
          module: "cardapio",
          organizationId: entitlements.organizationId,
        });
        if (decision.mode === "deny") throw new Error(decision.message);
        if (decision.mode === "scoped") catalogEstablishmentId = decision.establishmentId;
      }

      const uploadedLogoUrl = logo
        ? mediaEnabled && catalogEstablishmentId
          ? persistStoragePath((await uploadEstablishmentAsset({
              establishmentId: catalogEstablishmentId,
              module: "cardapio",
              blob: logo,
              filename: logo.name,
              organizationId: entitlements.organizationId,
            })).storage_path)
          : (await uploadSharedImageViaApi({
              file: logo,
              filename: logo.name,
              folder: "places/logo",
              organizationId: entitlements.organizationId,
              apiOrigin: API_URL || undefined,
              type: "place_logo",
            })).persistValue
        : catalogLogoPath;

      const existingLogoUrl =
        logoUrl && !logoUrl.startsWith("blob:") ? persistStoragePath(logoUrl) : null;

      const finalLogoUrl = persistStoragePath(uploadedLogoUrl || existingLogoUrl) || null;

      const uploadedPhotoUrls: string[] = [];
      for (let i = 0; i < photos.length; i++) {
        const photo = photos[i];
        if (photo) {
          const url = mediaEnabled && catalogEstablishmentId
            ? persistStoragePath((await uploadEstablishmentAsset({
                establishmentId: catalogEstablishmentId,
                module: "cardapio",
                blob: photo,
                filename: photo.name,
                organizationId: entitlements.organizationId,
              })).storage_path)
            : (await uploadSharedImageViaApi({
                file: photo,
                filename: photo.name,
                folder: "places/photos",
                organizationId: entitlements.organizationId,
                apiOrigin: API_URL || undefined,
                type: "place_photo",
              })).persistValue;
          uploadedPhotoUrls.push(url);
          continue;
        }
        if (catalogPhotoPaths[i]) uploadedPhotoUrls.push(persistStoragePath(catalogPhotoPaths[i]));
      }

      const payload: Record<string, any> = {
        ...(place?.id ? { id: place.id } : {}),
        name,
        email,
        phone,
        address,
        number,
        neighborhood,
        city,
        state,
        zipcode,
        description,
        latitude,
        longitude,
        slug,
        status,
        logo: finalLogoUrl,
        commodities: commodities.map((commodity) => ({
          name: commodity.name,
          enabled: commodity.enabled,
        })),
        photos: uploadedPhotoUrls,
      };

      const response = await fetch(`${API_URL}/api/places`, {
        method: place ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          ...mediaAuthHeaders(entitlements.organizationId),
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const createdPlace = await response.json();
        addPlace(createdPlace);
        onRequestClose();
      } else {
        console.error("Failed to submit place:", response.statusText);
      }
    } catch (error) {
      console.error("Error submitting place:", error);
      setSubmitError(error instanceof Error ? error.message : "Erro ao salvar o local.");
    }
};



  const handleCommodityChange = (index: number) => {
    const updatedCommodities = [...commodities];
    updatedCommodities[index].enabled = !updatedCommodities[index].enabled;
    setCommodities(updatedCommodities);
  };

  const renderStepOne = () => (
    <div>
      <div className="flex flex-col items-center mb-6">
        {previewPlaceImage(logoUrl) && (
          <Image src={previewPlaceImage(logoUrl)} alt="Pré-visualização da Logo" className="w-24 h-24 object-cover rounded-full mb-4 shadow-lg" width={64} height={64} />
        )}
        <label className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-md transition duration-300 hover:bg-blue-700">
          Selecione uma Logo
          <input type="file" className="hidden" accept="image/*" onChange={handleLogoChange} />
        </label>
        {mediaEnabled && (
          <button type="button" className="mt-2 text-sm text-blue-700 underline" onClick={() => setMediaField("logo")}>
            Escolher logo no acervo
          </button>
        )}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input type="text" placeholder="Nome" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-2 rounded-md border-gray-300 shadow-sm focus:outline-none focus:ring focus:ring-blue-500" required />
        <input type="text" placeholder="Slug" value={slug} readOnly className="w-full p-2 rounded-md border-gray-300 bg-gray-100 mt-2" />
        <input type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-2 rounded-md border-gray-300 shadow-sm focus:outline-none focus:ring focus:ring-blue-500" required />
        <input type="text" placeholder="Telefone" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full p-2 rounded-md border-gray-300 shadow-sm focus:outline-none focus:ring focus:ring-blue-500" />
        <input type="text" placeholder="Endereço" value={address} onChange={(e) => setAddress(e.target.value)} className="w-full p-2 rounded-md border-gray-300 shadow-sm focus:outline-none focus:ring focus:ring-blue-500" />
        <input type="text" placeholder="Número" value={number} onChange={(e) => setNumber(e.target.value)} className="w-full p-2 rounded-md border-gray-300 shadow-sm focus:outline-none focus:ring focus:ring-blue-500" />
        <input type="text" placeholder="Bairro" value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)} className="w-full p-2 rounded-md border-gray-300 shadow-sm focus:outline-none focus:ring focus:ring-blue-500" />
        <input type="text" placeholder="Cidade" value={city} onChange={(e) => setCity(e.target.value)} className="w-full p-2 rounded-md border-gray-300 shadow-sm focus:outline-none focus:ring focus:ring-blue-500" />
        <input type="text" placeholder="Estado" value={state} onChange={(e) => setState(e.target.value)} className="w-full p-2 rounded-md border-gray-300 shadow-sm focus:outline-none focus:ring focus:ring-blue-500" />
        <input type="text" placeholder="CEP" value={zipcode} onChange={(e) => setZipcode(e.target.value)} className="w-full p-2 rounded-md border-gray-300 shadow-sm focus:outline-none focus:ring focus:ring-blue-500" />
      </div>
    </div>
  );

  const renderStepTwo = () => (
    <div>
      <h3 className="text-xl font-semibold mb-4">Selecione as Commodities</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {commodities.map((commodity, index) => (
          <label key={index} className={`cursor-pointer flex items-center p-2 border rounded-md ${commodity.enabled ? "bg-blue-500 text-white" : "bg-gray-100"}`}>
            <input type="checkbox" checked={commodity.enabled} onChange={() => handleCommodityChange(index)} className="hidden" />
            <span className="mr-2">{commodity.icon}</span>
            {commodity.name}
          </label>
        ))}
      </div>
    </div>
  );

  const renderStepThree = () => (
    <div>
      <h3 className="text-xl font-semibold mb-4">Adicione Fotos</h3>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {photos.map((_, index) => (
          <div key={index} className="flex flex-col items-center">
            {previewPlaceImage(previewPhotos[index]) && (
              <Image src={previewPlaceImage(previewPhotos[index])} alt="Pré-visualização" className="w-24 h-24 object-cover mb-2 rounded-md shadow-md"  width={64} height={64} />
            )}
            <label className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-md transition duration-300 hover:bg-blue-700">
              Foto {index + 1}
              <input type="file" className="hidden" accept="image/*" onChange={(e) => handlePhotoChange(index, e)} />
            </label>
            {mediaEnabled && (
              <button type="button" className="mt-1 text-xs text-blue-700 underline" onClick={() => setMediaField(index)}>
                Acervo
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <Modal isOpen={isOpen} onRequestClose={onRequestClose} contentLabel="Add Place" ariaHideApp={false}>
      <h2 className="text-2xl font-bold mb-4">{place ? "Editar" : "Adicionar"} Local</h2>
      {submitError && <p role="alert" className="mb-3 text-sm text-red-700">{submitError}</p>}
      {mediaEnabled && mediaField !== null && (
        <div className="mb-4 rounded-lg border p-3">
          <div className="mb-2 flex items-center justify-between">
            <p className="font-semibold">Acervo do estabelecimento</p>
            <button type="button" onClick={() => setMediaField(null)}>Fechar</button>
          </div>
          <PlaceMediaPicker
            placeId={placeId}
            onSelect={(storagePath, previewUrl) => {
              const persisted = persistStoragePath(storagePath);
              const preview = previewUrl || previewUrlFromStoragePath(persisted);
              if (mediaField === "logo") {
                setLogo(null);
                setCatalogLogoPath(persisted);
                setLogoUrl(preview);
              } else {
                const nextPhotos = [...photos];
                nextPhotos[mediaField] = null;
                setPhotos(nextPhotos);
                const nextCatalog = [...catalogPhotoPaths];
                nextCatalog[mediaField] = persisted;
                setCatalogPhotoPaths(nextCatalog);
                const nextPreviews = [...previewPhotos];
                nextPreviews[mediaField] = preview;
                setPreviewPhotos(nextPreviews);
              }
              setMediaField(null);
            }}
          />
        </div>
      )}
      {step === 1 && renderStepOne()}
      {step === 2 && renderStepTwo()}
      {step === 3 && renderStepThree()}
      <div className="flex justify-between mt-4">
        <button onClick={() => setStep(step - 1)} className="bg-gray-300 px-4 py-2 rounded-md" disabled={step === 1}>
          Voltar
        </button>
        {step < 3 ? (
          <button onClick={() => setStep(step + 1)} className="bg-blue-600 text-white px-4 py-2 rounded-md">
            Próximo
          </button>
        ) : (
          <button onClick={handleSubmit} className="bg-blue-600 text-white px-4 py-2 rounded-md">
            Enviar
          </button>
        )}
      </div>
    </Modal>
  );
}
