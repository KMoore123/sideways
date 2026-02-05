import { AuthLayout } from '@/components/layout';
import { SignupForm } from '@/components/auth';

export const metadata = {
  title: 'Create Account | SIDEWAYS',
  description: 'Join SIDEWAYS - A platform for cinematographers',
};

export default function SignupPage() {
  return (
    <AuthLayout
      title="Join Sideways"
      subtitle="Create your account and start sharing horizontal frames"
    >
      <SignupForm />
    </AuthLayout>
  );
}
