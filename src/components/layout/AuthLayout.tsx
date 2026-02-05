import { Logo } from '@/components/ui';

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

export default function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="min-h-screen bg-noir flex flex-col items-center justify-center px-4 py-12">
      {/* Film grain overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-0">
        <div
          className="w-full h-full"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E")`,
          }}
        />
      </div>

      <div className="w-full max-w-md z-10 animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-12">
          <Logo size="lg" linkTo={undefined} />
          <p className="mt-4 text-silver/50 font-mono text-sm tracking-wide">
            HORIZONTAL FRAMES ONLY
          </p>
        </div>

        {/* Card */}
        <div className="bg-noir-100 border border-noir-400 p-8 sm:p-10">
          {/* Title */}
          <div className="mb-8">
            <h1 className="text-2xl font-display font-bold text-silver tracking-wide">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-2 text-silver/60 font-mono text-sm">
                {subtitle}
              </p>
            )}
          </div>

          {/* Form */}
          {children}
        </div>

        {/* Footer */}
        <p className="mt-8 text-center text-silver/30 font-mono text-xs">
          A platform for cinematographers who think in widescreen
        </p>
      </div>
    </div>
  );
}
