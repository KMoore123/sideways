import { Header } from '@/components/layout';
import { UploadForm } from '@/components/upload';

export const metadata = {
  title: 'Upload | SIDEWAYS',
  description: 'Share your horizontal frames',
};

export default function UploadPage() {
  return (
    <div className="min-h-screen bg-noir">
      <Header showNav={true} />

      <main className="container-cinematic py-8">
        <div className="max-w-2xl mx-auto">
          {/* Page header */}
          <div className="mb-8">
            <h1 className="text-2xl font-display font-bold text-silver tracking-wide">
              Share a Frame
            </h1>
            <p className="mt-2 text-silver/60 font-mono text-sm">
              Horizontal frames only. Think in widescreen.
            </p>
          </div>

          {/* Upload form */}
          <UploadForm />
        </div>
      </main>
    </div>
  );
}
