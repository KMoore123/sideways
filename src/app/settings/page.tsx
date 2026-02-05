import { redirect } from 'next/navigation';
import { Header } from '@/components/layout';
import { createClient } from '@/lib/supabase/server';
import EditProfileForm from './EditProfileForm';

export const metadata = {
  title: 'Settings | SIDEWAYS',
  description: 'Edit your profile settings',
};

export default async function SettingsPage() {
  const supabase = await createClient();

  // Get current user
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Get profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  if (!profile) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-noir">
      <Header showNav={true} />

      <main className="container-cinematic py-8">
        <div className="max-w-xl mx-auto">
          <h1 className="text-2xl font-display font-bold text-silver tracking-wide mb-8">
            Edit Profile
          </h1>

          <EditProfileForm profile={profile} />
        </div>
      </main>
    </div>
  );
}
