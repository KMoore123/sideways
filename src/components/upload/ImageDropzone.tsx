'use client';

import { useState, useCallback, useRef } from 'react';
import { getImageDimensions, analyzeAspectRatio, validateHorizontalImage, AspectRatioResult } from '@/lib/aspect-ratio';

interface ImageDropzoneProps {
  onImageSelect: (file: File, preview: string, aspectRatio: AspectRatioResult) => void;
  onError: (error: string) => void;
  currentPreview?: string | null;
}

export default function ImageDropzone({ onImageSelect, onError, currentPreview }: ImageDropzoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(async (file: File) => {
    // Validate file type
    if (!file.type.startsWith('image/')) {
      onError('Please select an image file (JPEG, PNG, WebP)');
      return;
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      onError('Image must be less than 10MB');
      return;
    }

    setIsProcessing(true);

    try {
      const dimensions = await getImageDimensions(file);
      const validation = validateHorizontalImage(dimensions);

      if (!validation.valid) {
        onError(validation.error!);
        setIsProcessing(false);
        return;
      }

      const aspectRatioResult = analyzeAspectRatio(dimensions);
      const preview = URL.createObjectURL(file);

      onImageSelect(file, preview, aspectRatioResult);
    } catch (err) {
      onError('Failed to process image. Please try another file.');
    } finally {
      setIsProcessing(false);
    }
  }, [onImageSelect, onError]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      processFile(file);
    }
  }, [processFile]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  }, [processFile]);

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  if (currentPreview) {
    return (
      <div className="relative w-full aspect-video bg-noir-200 overflow-hidden">
        <img
          src={currentPreview}
          alt="Preview"
          className="w-full h-full object-contain"
        />
        <button
          onClick={handleClick}
          className="absolute bottom-4 right-4 px-4 py-2 bg-noir/80 border border-silver/30 text-silver font-mono text-sm hover:border-gold hover:text-gold transition-all"
        >
          Change Image
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          className="hidden"
        />
      </div>
    );
  }

  return (
    <div
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`
        relative w-full aspect-video
        border-2 border-dashed
        flex flex-col items-center justify-center
        cursor-pointer transition-all duration-200
        ${isDragging
          ? 'border-gold bg-gold/5'
          : 'border-noir-400 hover:border-silver/50 bg-noir-200'
        }
        ${isProcessing ? 'opacity-50 pointer-events-none' : ''}
      `}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      {isProcessing ? (
        <div className="flex flex-col items-center gap-4">
          <svg
            className="animate-spin h-10 w-10 text-gold"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <p className="text-silver/60 font-mono text-sm">Processing image...</p>
        </div>
      ) : (
        <>
          {/* Horizontal frame icon */}
          <div className="mb-6">
            <svg
              className={`w-16 h-10 ${isDragging ? 'text-gold' : 'text-silver/40'}`}
              viewBox="0 0 64 40"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <rect x="2" y="2" width="60" height="36" rx="2" />
              <line x1="2" y1="10" x2="62" y2="10" strokeOpacity="0.3" />
              <line x1="2" y1="30" x2="62" y2="30" strokeOpacity="0.3" />
              <circle cx="32" cy="20" r="6" strokeOpacity="0.5" />
            </svg>
          </div>

          <p className={`font-mono text-sm mb-2 ${isDragging ? 'text-gold' : 'text-silver'}`}>
            {isDragging ? 'Drop your horizontal frame' : 'Drag & drop your horizontal frame'}
          </p>
          <p className="text-silver/40 font-mono text-xs">
            or click to browse
          </p>
          <p className="text-silver/30 font-mono text-xs mt-4">
            16:9 • 1.85:1 • 2.39:1 only
          </p>
        </>
      )}
    </div>
  );
}
