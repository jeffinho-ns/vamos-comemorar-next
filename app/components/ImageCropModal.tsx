"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import Cropper from "react-easy-crop";
import { motion } from "framer-motion";
import { assertCroppedBlobWithinLimit } from "@/app/utils/establishmentMedia";
import {
  MdClose,
  MdCheck,
  MdZoomIn,
  MdZoomOut,
  MdRotateRight,
  MdFilter,
  MdAspectRatio,
} from "react-icons/md";

interface ImageCropModalProps {
  isOpen: boolean;
  imageSrc: string;
  onClose: () => void;
  onCropComplete: (croppedImageBlob: Blob) => void | Promise<void>;
  aspectRatio?: number; // Se não fornecido, será quadrado (1:1)
  /** Abre já em "imagem inteira" (capa). O quadrado continua disponível no modal. */
  defaultFullImage?: boolean;
  minZoom?: number;
  maxZoom?: number;
}

interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

function computeCropArea(
  imgWidth: number,
  imgHeight: number,
  aspectRatio: number,
  fullImage: boolean,
): CropArea {
  if (fullImage) {
    return { x: 0, y: 0, width: imgWidth, height: imgHeight };
  }

  if (aspectRatio === 1) {
    const size = Math.min(imgWidth, imgHeight);
    return {
      x: (imgWidth - size) / 2,
      y: (imgHeight - size) / 2,
      width: size,
      height: size,
    };
  }

  const imgAspect = imgWidth / imgHeight;
  if (imgAspect > aspectRatio) {
    const cropHeight = imgHeight;
    const cropWidth = imgHeight * aspectRatio;
    return {
      x: (imgWidth - cropWidth) / 2,
      y: 0,
      width: cropWidth,
      height: cropHeight,
    };
  }

  const cropWidth = imgWidth;
  const cropHeight = imgWidth / aspectRatio;
  return {
    x: 0,
    y: (imgHeight - cropHeight) / 2,
    width: cropWidth,
    height: cropHeight,
  };
}

export default function ImageCropModal({
  isOpen,
  imageSrc,
  onClose,
  onCropComplete,
  aspectRatio = 1, // Quadrado por padrão
  defaultFullImage = false,
  minZoom = 1,
  maxZoom = 3,
}: ImageCropModalProps) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<CropArea | null>(
    null,
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filter, setFilter] = useState<string>("none");
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);
  const [saturation, setSaturation] = useState(100);
  const [outputWidth, setOutputWidth] = useState<number | null>(null);
  const [outputHeight, setOutputHeight] = useState<number | null>(null);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [processedImageSrc, setProcessedImageSrc] = useState<string>("");
  const [useFullImage, setUseFullImage] = useState(defaultFullImage);
  const [imageSize, setImageSize] = useState<{ width: number; height: number } | null>(
    null,
  );
  const containerRef = useRef<HTMLDivElement>(null);

  const activeAspect =
    useFullImage && imageSize && imageSize.width > 0 && imageSize.height > 0
      ? imageSize.width / imageSize.height
      : aspectRatio;

  // Converter blob URL para data URL se necessário
  useEffect(() => {
    if (isOpen && imageSrc) {
      console.log("🔄 Processando imagem:", {
        imageSrc,
        isBlob: imageSrc.startsWith("blob:"),
      });

      if (imageSrc.startsWith("blob:")) {
        // Converter blob URL para data URL
        fetch(imageSrc)
          .then((res) => res.blob())
          .then((blob) => {
            return new Promise<string>((resolve, reject) => {
              const reader = new FileReader();
              reader.onloadend = () => {
                const dataUrl = reader.result as string;
                console.log("✅ Blob convertido para data URL:", {
                  dataUrl: dataUrl.substring(0, 50) + "...",
                });
                resolve(dataUrl);
              };
              reader.onerror = reject;
              reader.readAsDataURL(blob);
            });
          })
          .then((dataUrl) => {
            setProcessedImageSrc(dataUrl);
            console.log("✅ ProcessedImageSrc definido");
          })
          .catch((error) => {
            console.error("❌ Erro ao converter blob para data URL:", error);
            // Fallback: usar blob URL diretamente
            setProcessedImageSrc(imageSrc);
          });
      } else {
        setProcessedImageSrc(imageSrc);
      }
    } else if (!isOpen) {
      setProcessedImageSrc("");
    }
  }, [isOpen, imageSrc]);

  // Resetar estado quando uma nova imagem é carregada
  useEffect(() => {
    if (isOpen && processedImageSrc) {
      console.log(
        "🔄 Iniciando carregamento da imagem no modal:",
        processedImageSrc,
      );
      setImageLoaded(false);
      setCrop({ x: 0, y: 0 });
      setZoom(1);
      setRotation(0);
      setCroppedAreaPixels(null);
      setOutputWidth(null);
      setOutputHeight(null);
      // Resetar filtros para valores padrão (sem alterações)
      setBrightness(100);
      setContrast(100);
      setSaturation(100);
      setFilter("none");

      // Verificar se a imagem carrega corretamente
      const img = new Image();
      // Só definir crossOrigin para URLs externas, não para data URLs ou blob URLs
      if (
        !processedImageSrc.startsWith("blob:") &&
        !processedImageSrc.startsWith("data:")
      ) {
        img.crossOrigin = "anonymous";
      }
      img.onload = () => {
        setImageSize({
          width: img.naturalWidth || img.width,
          height: img.naturalHeight || img.height,
        });
        console.log("✅ Imagem carregada com sucesso:", {
          src: processedImageSrc.substring(0, 50) + "...",
          width: img.width,
          height: img.height,
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          complete: img.complete,
          isBlob: processedImageSrc.startsWith("blob:"),
          isDataUrl: processedImageSrc.startsWith("data:"),
        });
        // Aguardar um frame para garantir que o DOM está pronto
        requestAnimationFrame(() => {
          setImageLoaded(true);
          console.log("✅ Estado imageLoaded definido como true");
        });
      };
      img.onerror = (error) => {
        console.error("❌ Erro ao carregar imagem no modal de crop:", {
          error,
          src: processedImageSrc.substring(0, 50) + "...",
          type: typeof processedImageSrc,
          isBlob: processedImageSrc.startsWith("blob:"),
          isDataUrl: processedImageSrc.startsWith("data:"),
        });
        setImageLoaded(false);
        alert("Erro ao carregar a imagem. Por favor, tente novamente.");
      };
      img.src = processedImageSrc;
    } else if (!isOpen) {
      // Resetar quando o modal fechar
      setImageLoaded(false);
      setCroppedAreaPixels(null);
      setImageSize(null);
      setUseFullImage(false);
    }
  }, [isOpen, processedImageSrc, aspectRatio]);

  useEffect(() => {
    if (!isOpen) return;
    setUseFullImage(Boolean(defaultFullImage));
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setOutputWidth(null);
    setOutputHeight(null);
    setCroppedAreaPixels(null);
  }, [isOpen, imageSrc, defaultFullImage]);

  // Calcular área de crop quando imagem estiver carregada
  useEffect(() => {
    if (isOpen && imageLoaded && processedImageSrc && !croppedAreaPixels) {
      console.log("🔄 Calculando área de crop inicial...");

      const img = new Image();
      img.onload = () => {
        const imgWidth = img.naturalWidth || img.width;
        const imgHeight = img.naturalHeight || img.height;

        const initialCrop = computeCropArea(
          imgWidth,
          imgHeight,
          aspectRatio,
          useFullImage,
        );

        console.log(
          "📐 Área de crop inicial calculada manualmente:",
          initialCrop,
        );

        // Validar antes de definir
        if (
          !isNaN(initialCrop.width) &&
          !isNaN(initialCrop.height) &&
          initialCrop.width > 0 &&
          initialCrop.height > 0
        ) {
          console.log("✅ Definindo croppedAreaPixels com valores válidos");
          setCroppedAreaPixels(initialCrop);
        } else {
          console.error(
            "❌ Valores de crop inválidos calculados:",
            initialCrop,
          );
        }
      };
      img.src = processedImageSrc;
    }
  }, [isOpen, imageLoaded, processedImageSrc, croppedAreaPixels, aspectRatio, useFullImage]);

  const onCropChange = useCallback((crop: { x: number; y: number }) => {
    setCrop(crop);
  }, []);

  const onZoomChange = useCallback((zoom: number) => {
    setZoom(zoom);
  }, []);

  const onRotationChange = useCallback((rotation: number) => {
    setRotation(rotation);
  }, []);

  const onCropCompleteCallback = useCallback(
    (croppedArea: CropArea, croppedAreaPixels: CropArea) => {
      console.log("📐 Área de crop atualizada pelo Cropper:", {
        croppedArea,
        croppedAreaPixels,
        width: croppedAreaPixels.width,
        height: croppedAreaPixels.height,
        x: croppedAreaPixels.x,
        y: croppedAreaPixels.y,
        isValid:
          !isNaN(croppedAreaPixels.width) &&
          !isNaN(croppedAreaPixels.height) &&
          croppedAreaPixels.width > 0 &&
          croppedAreaPixels.height > 0,
      });

      // Ignorar valores NaN ou inválidos do Cropper
      // O Cropper pode retornar NaN quando ainda está calculando ou quando o container não tem dimensões
      if (
        croppedAreaPixels &&
        !isNaN(croppedAreaPixels.width) &&
        !isNaN(croppedAreaPixels.height) &&
        !isNaN(croppedAreaPixels.x) &&
        !isNaN(croppedAreaPixels.y) &&
        croppedAreaPixels.width > 0 &&
        croppedAreaPixels.height > 0
      ) {
        setCroppedAreaPixels(croppedAreaPixels);
      } else {
        console.warn(
          "⚠️ croppedAreaPixels inválido recebido do Cropper (ignorando):",
          croppedAreaPixels,
        );
        // Não atualizar o estado com valores inválidos
        // O cálculo manual no useEffect já vai definir valores válidos
      }
    },
    [],
  );

  const createImage = (url: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
      const image = new Image();
      image.addEventListener("load", () => resolve(image));
      image.addEventListener("error", (error) => reject(error));
      image.src = url;
    });

  // Aplicar filtros na imagem usando canvas
  const applyFilters = useCallback(
    (
      imageData: ImageData,
      brightness: number,
      contrast: number,
      saturation: number,
      filter: string,
    ): ImageData => {
      const data = imageData.data;
      const brightnessFactor = brightness / 100;
      const contrastFactor = (contrast / 100) * 255;
      const saturationFactor = saturation / 100;

      for (let i = 0; i < data.length; i += 4) {
        let r = data[i];
        let g = data[i + 1];
        let b = data[i + 2];

        // Aplicar brilho
        r = Math.max(0, Math.min(255, r * brightnessFactor));
        g = Math.max(0, Math.min(255, g * brightnessFactor));
        b = Math.max(0, Math.min(255, b * brightnessFactor));

        // Aplicar contraste
        r = Math.max(
          0,
          Math.min(255, ((r - 128) * contrastFactor) / 128 + 128),
        );
        g = Math.max(
          0,
          Math.min(255, ((g - 128) * contrastFactor) / 128 + 128),
        );
        b = Math.max(
          0,
          Math.min(255, ((b - 128) * contrastFactor) / 128 + 128),
        );

        // Aplicar saturação
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        r = Math.max(0, Math.min(255, gray + (r - gray) * saturationFactor));
        g = Math.max(0, Math.min(255, gray + (g - gray) * saturationFactor));
        b = Math.max(0, Math.min(255, gray + (b - gray) * saturationFactor));

        // Aplicar filtros pré-definidos
        switch (filter) {
          case "grayscale":
            const grayValue = 0.299 * r + 0.587 * g + 0.114 * b;
            r = g = b = grayValue;
            break;
          case "sepia":
            r = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189);
            g = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168);
            b = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131);
            break;
          case "vintage":
            r = Math.min(255, r * 1.1);
            g = Math.min(255, g * 0.95);
            b = Math.min(255, b * 0.9);
            break;
          case "cool":
            r = Math.max(0, r * 0.9);
            g = Math.min(255, g * 1.05);
            b = Math.min(255, b * 1.1);
            break;
          case "warm":
            r = Math.min(255, r * 1.1);
            g = Math.min(255, g * 1.05);
            b = Math.max(0, b * 0.9);
            break;
        }

        data[i] = r;
        data[i + 1] = g;
        data[i + 2] = b;
      }

      return imageData;
    },
    [],
  );

  const getCroppedImg = async (
    imageSrc: string,
    pixelCrop: CropArea,
    rotation = 0,
    targetWidth?: number,
    targetHeight?: number,
  ): Promise<Blob> => {
    console.log("🎨 Iniciando getCroppedImg:", {
      imageSrc: imageSrc.substring(0, 50) + "...",
      pixelCrop,
      rotation,
      targetWidth,
      targetHeight,
    });

    let image: HTMLImageElement;
    try {
      image = await createImage(imageSrc);
      console.log("✅ Imagem criada:", {
        width: image.width,
        height: image.height,
        naturalWidth: image.naturalWidth,
        naturalHeight: image.naturalHeight,
      });
    } catch (error) {
      console.error("❌ Erro ao criar imagem:", error);
      throw new Error(
        `Erro ao carregar a imagem: ${error instanceof Error ? error.message : "Erro desconhecido"}`,
      );
    }

    // Usar dimensões naturais da imagem
    const imageWidth = image.naturalWidth || image.width;
    const imageHeight = image.naturalHeight || image.height;

    // Validar pixelCrop
    if (!pixelCrop || pixelCrop.width <= 0 || pixelCrop.height <= 0) {
      throw new Error("Área de crop inválida");
    }

    const finalWidth = targetWidth || Math.round(pixelCrop.width);
    const finalHeight = targetHeight || Math.round(pixelCrop.height);

    // Validar que o crop está dentro dos limites
    const cropX = Math.max(
      0,
      Math.min(pixelCrop.x, imageWidth - pixelCrop.width),
    );
    const cropY = Math.max(
      0,
      Math.min(pixelCrop.y, imageHeight - pixelCrop.height),
    );
    const cropWidth = Math.min(pixelCrop.width, imageWidth - cropX);
    const cropHeight = Math.min(pixelCrop.height, imageHeight - cropY);

    // Primeiro: fazer o crop da imagem original
    const croppedCanvas = document.createElement("canvas");
    croppedCanvas.width = cropWidth;
    croppedCanvas.height = cropHeight;
    const croppedCtx = croppedCanvas.getContext("2d");
    if (!croppedCtx) throw new Error("No 2d context");

    // Fazer o crop da área selecionada
    croppedCtx.drawImage(
      image,
      cropX,
      cropY,
      cropWidth,
      cropHeight,
      0,
      0,
      cropWidth,
      cropHeight,
    );

    // Obter dados da imagem recortada para aplicar filtros
    let imageData = croppedCtx.getImageData(0, 0, cropWidth, cropHeight);

    // Aplicar filtros APENAS se houver alterações dos valores padrão
    const hasBrightnessChange = brightness !== 100;
    const hasContrastChange = contrast !== 100;
    const hasSaturationChange = saturation !== 100;
    const hasFilterChange = filter !== "none";
    const hasAnyFilterChange =
      hasBrightnessChange ||
      hasContrastChange ||
      hasSaturationChange ||
      hasFilterChange;

    if (hasAnyFilterChange) {
      console.log("🎨 Aplicando filtros:", {
        brightness,
        contrast,
        saturation,
        filter,
      });
      // Aplicar filtros apenas se houver alterações
      imageData = applyFilters(
        imageData,
        brightness,
        contrast,
        saturation,
        filter,
      );
      // Aplicar filtros de volta no canvas
      croppedCtx.putImageData(imageData, 0, 0);
    } else {
      console.log(
        "✅ Nenhuma alteração de filtros detectada, mantendo imagem original",
      );
      // Não aplicar filtros, manter imagem original
    }

    // Segundo: rotacionar a imagem recortada se necessário
    if (rotation !== 0) {
      const maxSize = Math.max(cropWidth, cropHeight);
      const safeArea = 2 * ((maxSize / 2) * Math.sqrt(2));

      const rotatedCanvas = document.createElement("canvas");
      rotatedCanvas.width = safeArea;
      rotatedCanvas.height = safeArea;
      const rotatedCtx = rotatedCanvas.getContext("2d");
      if (!rotatedCtx) throw new Error("No 2d context");

      // Centralizar e rotacionar
      rotatedCtx.translate(safeArea / 2, safeArea / 2);
      rotatedCtx.rotate((rotation * Math.PI) / 180);
      rotatedCtx.translate(-cropWidth / 2, -cropHeight / 2);

      // Desenhar imagem recortada rotacionada
      rotatedCtx.drawImage(croppedCanvas, 0, 0);

      // Fazer crop do resultado rotacionado (remover áreas transparentes)
      const rotatedImageData = rotatedCtx.getImageData(
        0,
        0,
        safeArea,
        safeArea,
      );
      // Encontrar bounding box da imagem rotacionada
      let minX = safeArea,
        minY = safeArea,
        maxX = 0,
        maxY = 0;
      for (let y = 0; y < safeArea; y++) {
        for (let x = 0; x < safeArea; x++) {
          const idx = (y * safeArea + x) * 4;
          if (rotatedImageData.data[idx + 3] > 0) {
            // alpha > 0
            minX = Math.min(minX, x);
            minY = Math.min(minY, y);
            maxX = Math.max(maxX, x);
            maxY = Math.max(maxY, y);
          }
        }
      }

      // Canvas final
      const finalCanvas = document.createElement("canvas");
      finalCanvas.width = finalWidth;
      finalCanvas.height = finalHeight;
      const finalCtx = finalCanvas.getContext("2d");
      if (!finalCtx) throw new Error("No 2d context");

      // Fazer crop e redimensionar
      const rotatedWidth = maxX - minX + 1;
      const rotatedHeight = maxY - minY + 1;
      finalCtx.drawImage(
        rotatedCanvas,
        minX,
        minY,
        rotatedWidth,
        rotatedHeight,
        0,
        0,
        finalWidth,
        finalHeight,
      );

      // Converter para blob
      return new Promise((resolve, reject) => {
        finalCanvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Canvas is empty"));
              return;
            }
            console.log("✅ Imagem recortada e rotacionada criada:", {
              blobSize: blob.size,
              finalWidth,
              finalHeight,
            });
            resolve(blob);
          },
          "image/png",
        );
      });
    } else {
      // Sem rotação: apenas redimensionar se necessário
      const finalCanvas = document.createElement("canvas");
      finalCanvas.width = finalWidth;
      finalCanvas.height = finalHeight;
      const finalCtx = finalCanvas.getContext("2d");
      if (!finalCtx) throw new Error("No 2d context");

      finalCtx.drawImage(
        croppedCanvas,
        0,
        0,
        cropWidth,
        cropHeight,
        0,
        0,
        finalWidth,
        finalHeight,
      );

      // Converter para blob
      return new Promise((resolve, reject) => {
        finalCanvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Canvas is empty"));
              return;
            }
            console.log("✅ Imagem recortada criada:", {
              blobSize: blob.size,
              finalWidth,
              finalHeight,
            });
            resolve(blob);
          },
          "image/png",
        );
      });
    }
  };

  // Tamanhos pré-definidos
  const presetSizes = [
    { label: "Original", width: null, height: null },
    { label: "Pequeno (300x300)", width: 300, height: 300 },
    { label: "Médio (500x500)", width: 500, height: 500 },
    { label: "Grande (800x800)", width: 800, height: 800 },
    { label: "HD (1024x1024)", width: 1024, height: 1024 },
  ];

  const handleSave = async () => {
    console.log("💾 Iniciando salvamento da imagem...", {
      hasCroppedAreaPixels: !!croppedAreaPixels,
      croppedAreaPixels,
      imageSrc,
      rotation,
      outputWidth,
      outputHeight,
      imageLoaded,
    });

    if (!imageLoaded) {
      console.warn("⚠️ Imagem ainda não carregou");
      alert("Por favor, aguarde a imagem carregar completamente.");
      return;
    }

    if (!croppedAreaPixels) {
      console.warn(
        "⚠️ croppedAreaPixels não está definido, tentando calcular...",
      );

      // Tentar calcular novamente se não estiver definido
      if (imageSrc) {
        const img = new Image();
        img.onload = () => {
          const imgWidth = img.naturalWidth || img.width;
          const imgHeight = img.naturalHeight || img.height;

          const calculatedCrop = computeCropArea(
            imgWidth,
            imgHeight,
            aspectRatio,
            useFullImage,
          );

          console.log(
            "📐 Área de crop calculada no handleSave:",
            calculatedCrop,
          );
          setCroppedAreaPixels(calculatedCrop);

          // Tentar salvar novamente após definir croppedAreaPixels
          setTimeout(() => {
            handleSave();
          }, 100);
        };
        img.src = imageSrc;
        return;
      }

      alert(
        "Por favor, ajuste a imagem antes de salvar. Aguarde a imagem carregar completamente.",
      );
      return;
    }

    if (!imageSrc) {
      console.error("❌ imageSrc não está definido");
      alert("Erro: Nenhuma imagem foi fornecida.");
      return;
    }

    setIsProcessing(true);
    try {
      const finalWidth = outputWidth || croppedAreaPixels.width;
      const finalHeight = outputHeight || croppedAreaPixels.height;

      console.log("🔄 Processando imagem com dimensões:", {
        finalWidth,
        finalHeight,
        originalCrop: croppedAreaPixels,
      });

      const source = processedImageSrc || imageSrc;
      const croppedImage = await getCroppedImg(
        source,
        croppedAreaPixels,
        rotation,
        finalWidth,
        finalHeight,
      );

      console.log("✅ Imagem processada com sucesso:", {
        blobSize: croppedImage.size,
        blobType: croppedImage.type,
      });

      assertCroppedBlobWithinLimit(croppedImage);
      await onCropComplete(croppedImage);
      onClose();
    } catch (error) {
      console.error("❌ Erro ao processar imagem:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Erro desconhecido";
      console.error("Detalhes do erro:", {
        errorMessage,
        errorName: error instanceof Error ? error.name : "Unknown",
        stack: error instanceof Error ? error.stack : "No stack",
      });
      alert(`Erro ao processar a imagem: ${errorMessage}. Tente novamente.`);
    } finally {
      setIsProcessing(false);
    }
  };

  const resetFilters = () => {
    setBrightness(100);
    setContrast(100);
    setSaturation(100);
    setFilter("none");
  };

  const selectCropMode = (fullImage: boolean) => {
    setUseFullImage(fullImage);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setOutputWidth(null);
    setOutputHeight(null);
    setCroppedAreaPixels(null);
  };

  if (!isOpen) return null;
  if (typeof document === "undefined") return null;

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-75 z-[80] flex items-center justify-center p-4"
      onClick={() => {
        if (!isProcessing) onClose();
      }}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
        style={{ display: "flex", flexDirection: "column" }}
      >
        {/* HEADER FIXO COM BOTÃO SALVAR NO TOPO */}
        <div className="p-4 sm:p-6 border-b border-gray-200 flex items-center justify-between bg-white sticky top-0 z-50">
          <div className="flex flex-col">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 leading-tight">
              Recortar Imagem
            </h2>
            <span className="text-[10px] text-blue-600 font-bold uppercase">
              {useFullImage ? "Imagem inteira" : "Quadrado"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* BOTÃO SALVAR FLUTUANTE/FIXO NO TOPO */}
            <button
              onClick={handleSave}
              disabled={isProcessing || !imageLoaded}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50 shadow-lg transition-all active:scale-95"
            >
              {isProcessing ? (
                <span className="animate-spin">⏳</span>
              ) : (
                <MdCheck className="h-5 w-5" />
              )}
              <span>{isProcessing ? "Processando..." : "Salvar"}</span>
            </button>

            <button
              onClick={() => {
                if (!isProcessing) onClose();
              }}
              disabled={isProcessing}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors disabled:opacity-40"
            >
              <MdClose className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 bg-gray-50 px-4 py-3">
          <p className="text-sm text-gray-600">
            {useFullImage
              ? "A capa recebe a imagem completa."
              : "Recorte quadrado, útil para logo e miniatura."}
          </p>
          <div className="flex shrink-0 rounded-lg bg-white p-1 ring-1 ring-gray-200">
            <button
              type="button"
              onClick={() => selectCropMode(false)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                useFullImage
                  ? "text-gray-600 hover:bg-gray-100"
                  : "bg-blue-600 text-white"
              }`}
            >
              Quadrado
            </button>
            <button
              type="button"
              onClick={() => selectCropMode(true)}
              className={`rounded-md px-3 py-1.5 text-sm font-medium ${
                useFullImage
                  ? "bg-blue-600 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Imagem inteira
            </button>
          </div>
        </div>

        {/* Crop Area */}
        <div
          ref={containerRef}
          className="relative bg-gray-900"
          style={{
            width: "100%",
            height: "min(500px, 50vh)",
            minHeight: "240px",
            maxHeight: "50vh",
            overflow: "hidden",
            flexShrink: 0,
            position: "relative",
          }}
        >
          {!imageSrc ? (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <div className="text-white text-center">
                <p className="text-red-400">Erro: Nenhuma imagem fornecida</p>
              </div>
            </div>
          ) : !imageLoaded ? (
            <div className="absolute inset-0 flex items-center justify-center z-10">
              <div className="text-white text-center">
                <div className="animate-spin mb-4 text-4xl">⏳</div>
                <p>Carregando imagem...</p>
              </div>
            </div>
          ) : processedImageSrc && imageLoaded ? (
            <div
              style={{
                width: "100%",
                height: "100%",
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
              }}
            >
              {(() => {
                console.log("🎨 Renderizando Cropper:", {
                  processedImageSrc: processedImageSrc.substring(0, 50) + "...",
                  imageLoaded,
                  hasImage: !!processedImageSrc,
                  isBlob: processedImageSrc?.startsWith("blob:"),
                  isDataUrl: processedImageSrc?.startsWith("data:"),
                  crop,
                  zoom,
                  aspectRatio,
                });
                return (
                  <Cropper
                    key={`${useFullImage ? "full" : "square"}-${activeAspect.toFixed(4)}`}
                    image={processedImageSrc}
                    crop={crop}
                    zoom={zoom}
                    rotation={rotation}
                    aspect={activeAspect}
                    onCropChange={onCropChange}
                    onZoomChange={onZoomChange}
                    onRotationChange={onRotationChange}
                    onCropComplete={onCropCompleteCallback}
                    minZoom={minZoom}
                    maxZoom={maxZoom}
                    cropShape={aspectRatio === 1 ? "rect" : "rect"}
                    showGrid={true}
                    style={{
                      containerStyle: {
                        width: "100%",
                        height: "100%",
                        position: "relative",
                        backgroundColor: "#111827",
                      },
                      cropAreaStyle: {
                        border: "2px solid #fff",
                      },
                      mediaStyle: {
                        filter: `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%) ${
                          filter === "grayscale"
                            ? "grayscale(100%)"
                            : filter === "sepia"
                              ? "sepia(100%)"
                              : filter === "vintage"
                                ? "sepia(30%) contrast(110%) brightness(105%)"
                                : filter === "cool"
                                  ? "sepia(0%) hue-rotate(180deg)"
                                  : filter === "warm"
                                    ? "sepia(20%) hue-rotate(-20deg)"
                                    : ""
                        }`,
                      },
                    }}
                  />
                );
              })()}
            </div>
          ) : null}
        </div>

        {/* Controls */}
        <div
          className="p-6 border-t border-gray-200 space-y-4 overflow-y-auto flex-shrink-0"
          style={{ maxHeight: "40vh" }}
        >
          {/* Zoom Control */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Zoom
            </label>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setZoom(Math.max(minZoom, zoom - 0.1))}
                className="p-2 rounded-md bg-gray-100 hover:bg-gray-200"
              >
                <MdZoomOut className="h-5 w-5" />
              </button>
              <input
                type="range"
                min={minZoom}
                max={maxZoom}
                step={0.1}
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="flex-1"
              />
              <button
                type="button"
                onClick={() => setZoom(Math.min(maxZoom, zoom + 0.1))}
                className="p-2 rounded-md bg-gray-100 hover:bg-gray-200"
              >
                <MdZoomIn className="h-5 w-5" />
              </button>
              <span className="text-sm text-gray-600 w-16 text-right">
                {Math.round(zoom * 100)}%
              </span>
            </div>
          </div>

          {/* Rotation Control */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rotação
            </label>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setRotation((rotation - 90) % 360)}
                className="p-2 rounded-md bg-gray-100 hover:bg-gray-200"
              >
                <MdRotateRight className="h-5 w-5" />
              </button>
              <input
                type="range"
                min={0}
                max={360}
                step={1}
                value={rotation}
                onChange={(e) => setRotation(parseInt(e.target.value))}
                className="flex-1"
              />
              <span className="text-sm text-gray-600 w-16 text-right">
                {rotation}°
              </span>
            </div>
          </div>

          {/* Toggle Filters */}
          <div className="flex items-center justify-between pt-2 border-t border-gray-200">
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900"
            >
              <MdFilter className="h-5 w-5" />
              {showFilters ? "Ocultar" : "Mostrar"} Filtros e Ajustes
            </button>
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs text-gray-500 hover:text-gray-700"
            >
              Resetar
            </button>
          </div>

          {/* Filters Panel */}
          {showFilters && (
            <div className="space-y-4 pt-4 border-t border-gray-200">
              {/* Brightness Control */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Brilho: {brightness}%
                </label>
                <input
                  type="range"
                  min={0}
                  max={200}
                  step={1}
                  value={brightness}
                  onChange={(e) => setBrightness(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* Contrast Control */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Contraste: {contrast}%
                </label>
                <input
                  type="range"
                  min={0}
                  max={200}
                  step={1}
                  value={contrast}
                  onChange={(e) => setContrast(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* Saturation Control */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Saturação: {saturation}%
                </label>
                <input
                  type="range"
                  min={0}
                  max={200}
                  step={1}
                  value={saturation}
                  onChange={(e) => setSaturation(parseInt(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* Filter Presets */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Filtros
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { value: "none", label: "Nenhum" },
                    { value: "grayscale", label: "Preto e Branco" },
                    { value: "sepia", label: "Sépia" },
                    { value: "vintage", label: "Vintage" },
                    { value: "cool", label: "Frio" },
                    { value: "warm", label: "Quente" },
                  ].map((f) => (
                    <button
                      key={f.value}
                      type="button"
                      onClick={() => setFilter(f.value)}
                      className={`px-3 py-2 rounded-md text-xs font-medium transition-colors ${
                        filter === f.value
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Output Size */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  <MdAspectRatio className="inline h-4 w-4 mr-1" />
                  Tamanho de Saída
                </label>
                <select
                  value={
                    outputWidth && outputHeight
                      ? `${outputWidth}x${outputHeight}`
                      : "original"
                  }
                  onChange={(e) => {
                    if (e.target.value === "original") {
                      setOutputWidth(null);
                      setOutputHeight(null);
                    } else {
                      const [w, h] = e.target.value.split("x").map(Number);
                      setOutputWidth(w);
                      setOutputHeight(h);
                    }
                  }}
                  className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {(useFullImage
                    ? presetSizes.filter((size) => size.width == null)
                    : presetSizes
                  ).map((size) => (
                    <option
                      key={size.label}
                      value={
                        size.width && size.height
                          ? `${size.width}x${size.height}`
                          : "original"
                      }
                    >
                      {size.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={onClose}
              className="rounded-md bg-gray-100 px-4 py-2 text-gray-700 hover:bg-gray-200"
              disabled={isProcessing}
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isProcessing}
            >
              {isProcessing ? (
                <>
                  <span className="animate-spin">⏳</span>
                  Processando...
                </>
              ) : (
                <>
                  <MdCheck className="h-5 w-5" />
                  Salvar
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
