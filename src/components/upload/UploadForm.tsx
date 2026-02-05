'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createBrowserClient } from '@/lib/supabase';
import { Button, Input, TagInput, useToast } from '@/components/ui';
import ImageDropzone from './ImageDropzone';
import { AspectRatioResult } from '@/lib/aspect-ratio';
import { AspectRatio } from '@/types';

// Film simulation presets
const FILM_SIMULATIONS = [
  'None',
  'Kodak Portra 400',
  'Kodak Portra 800',
  'Kodak Ektar 100',
  'Fuji Pro 400H',
  'Fuji Velvia 50',
  'Fuji Provia 100F',
  'Cinestill 800T',
  'Ilford HP5',
  'Kodak Tri-X 400',
  'ARRI LogC',
  'RED IPP2',
];

export default function UploadForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [aspectRatio, setAspectRatio] = useState<AspectRatioResult | null>(null);
  const [caption, setCaption] = useState('');
  const [filmSimulation, setFilmSimulation] = useState('None');
  const [cameraInfo, setCameraInfo] = useState('');
  const [location, setLocation] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = (
    selectedFile: File,
    previewUrl: string,
    arResult: AspectRatioResult
  ) => {
    setFile(selectedFile);
    setPreview(previewUrl);
    setAspectRatio(arResult);
    setError(null);
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
    setFile(null);
    setPreview(null);
    setAspectRatio(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!file || !aspectRatio?.aspectRatio) {
      setError('Please select a horizontal image');
      return;
    }

    setIsUploading(true);
    setError(null);

    try {
      const supabase = createBrowserClient();

      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        throw new Error('You must be logged in to upload');
      }

      // Generate unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      // Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('posts')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) {
        throw new Error('Failed to upload image: ' + uploadError.message);
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('posts')
        .getPublicUrl(fileName);

      // Create post in database
      const { data: newPost, error: postError } = await supabase.from('posts').insert({
        user_id: user.id,
        image_url: publicUrl,
        aspect_ratio: aspectRatio.aspectRatio as AspectRatio,
        caption: caption || null,
        film_simulation: filmSimulation !== 'None' ? filmSimulation : null,
        camera_info: cameraInfo || null,
        location: location || null,
      }).select('id').single();

      if (postError) {
        throw new Error('Failed to create post: ' + postError.message);
      }

      // Save tags
      if (tags.length > 0 && newPost) {
        // Upsert tags into tags table
        for (const tagName of tags) {
          const { data: tag } = await supabase
            .from('tags')
            .upsert({ name: tagName }, { onConflict: 'name' })
            .select('id')
            .single();

          if (tag) {
            await supabase.from('post_tags').insert({
              post_id: newPost.id,
              tag_id: tag.id,
            });
          }
        }
      }

      showToast('Frame shared successfully!', 'success');

      // Redirect to feed
      router.push('/feed');
      router.refresh();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An error occurred';
      setError(message);
      showToast(message, 'error');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Error message */}
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 text-red-400 text-sm font-mono animate-fade-in">
          {error}
        </div>
      )}

      {/* Image dropzone */}
      <div>
        <label className="block text-silver text-sm font-mono mb-3">
          Frame <span className="text-gold">*</span>
        </label>
        <ImageDropzone
          onImageSelect={handleImageSelect}
          onError={handleError}
          currentPreview={preview}
        />
        {aspectRatio && (
          <p className="mt-2 text-sm text-gold font-mono">
            Detected: {aspectRatio.label}
          </p>
        )}
      </div>

      {/* Caption */}
      <div>
        <Input
          label="Caption"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="The story behind this frame..."
          maxLength={500}
        />
        <p className="mt-1 text-xs text-silver/40 font-mono text-right">
          {caption.length}/500
        </p>
      </div>

      {/* Film Simulation */}
      <div>
        <label className="block text-silver text-sm font-mono mb-2">
          Film Simulation
        </label>
        <select
          value={filmSimulation}
          onChange={(e) => setFilmSimulation(e.target.value)}
          className="
            w-full px-4 py-3
            bg-noir-200 border border-noir-400
            text-silver font-mono text-sm
            transition-all duration-200
            focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold/30
            cursor-pointer
          "
        >
          {FILM_SIMULATIONS.map((sim) => (
            <option key={sim} value={sim} className="bg-noir-200">
              {sim}
            </option>
          ))}
        </select>
      </div>

      {/* Camera Info */}
      <Input
        label="Camera / Lens"
        value={cameraInfo}
        onChange={(e) => setCameraInfo(e.target.value)}
        placeholder="ARRI Alexa Mini + Cooke S4/i 50mm"
      />

      {/* Location */}
      <Input
        label="Location"
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        placeholder="Los Angeles, CA"
      />

      {/* Tags */}
      <div>
        <label className="block text-silver text-sm font-mono mb-2">
          Tags
        </label>
        <TagInput
          tags={tags}
          onChange={setTags}
          maxTags={5}
          placeholder="cinematography, golden_hour, anamorphic..."
        />
      </div>

      {/* Submit */}
      <div className="flex gap-4 pt-4">
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.back()}
          disabled={isUploading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          isLoading={isUploading}
          disabled={!file || !aspectRatio?.aspectRatio}
          className="flex-1"
        >
          Share Frame
        </Button>
      </div>
    </form>
  );
}
