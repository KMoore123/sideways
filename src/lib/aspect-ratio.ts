import { AspectRatio } from '@/types';

export interface ImageDimensions {
  width: number;
  height: number;
  ratio: number;
}

export interface AspectRatioResult {
  isHorizontal: boolean;
  aspectRatio: AspectRatio | null;
  label: string;
  ratio: number;
}

// Aspect ratio definitions with tolerance
const ASPECT_RATIOS: { ratio: number; name: AspectRatio; label: string }[] = [
  { ratio: 16 / 9, name: '16:9', label: '16:9 (Widescreen)' },
  { ratio: 1.85, name: '1.85:1', label: '1.85:1 (Academy Flat)' },
  { ratio: 2.39, name: '2.39:1', label: '2.39:1 (Anamorphic)' },
];

const TOLERANCE = 0.1; // 10% tolerance for aspect ratio matching

export function getImageDimensions(file: File): Promise<ImageDimensions> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight,
        ratio: img.naturalWidth / img.naturalHeight,
      });
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Failed to load image'));
    };

    img.src = url;
  });
}

export function analyzeAspectRatio(dimensions: ImageDimensions): AspectRatioResult {
  const { ratio } = dimensions;

  // Must be horizontal (width > height)
  if (ratio <= 1) {
    return {
      isHorizontal: false,
      aspectRatio: null,
      label: 'Vertical or Square',
      ratio,
    };
  }

  // Find the closest matching aspect ratio
  for (const ar of ASPECT_RATIOS) {
    const diff = Math.abs(ratio - ar.ratio) / ar.ratio;
    if (diff <= TOLERANCE) {
      return {
        isHorizontal: true,
        aspectRatio: ar.name,
        label: ar.label,
        ratio,
      };
    }
  }

  // Horizontal but doesn't match standard ratios - default to closest
  let closest = ASPECT_RATIOS[0];
  let minDiff = Math.abs(ratio - closest.ratio);

  for (const ar of ASPECT_RATIOS) {
    const diff = Math.abs(ratio - ar.ratio);
    if (diff < minDiff) {
      minDiff = diff;
      closest = ar;
    }
  }

  return {
    isHorizontal: true,
    aspectRatio: closest.name,
    label: `${closest.label} (adjusted)`,
    ratio,
  };
}

export function validateHorizontalImage(dimensions: ImageDimensions): {
  valid: boolean;
  error?: string;
} {
  if (dimensions.ratio <= 1) {
    return {
      valid: false,
      error: 'SIDEWAYS only accepts horizontal images. Your image must be wider than it is tall.',
    };
  }

  if (dimensions.ratio < 1.3) {
    return {
      valid: false,
      error: 'Image is not horizontal enough. Please use a wider aspect ratio (16:9, 1.85:1, or 2.39:1).',
    };
  }

  return { valid: true };
}

export function getAspectRatioOptions(): { value: AspectRatio; label: string }[] {
  return ASPECT_RATIOS.map((ar) => ({
    value: ar.name,
    label: ar.label,
  }));
}
