import { AuthLayout } from '@/components/layout';
import { LoginForm } from '@/components/auth';

export const metadata = {
  title: 'Sign In | SIDEWAYS',
  description: 'Sign in to your SIDEWAYS account',
};

export default function LoginPage() {
  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Sign in to continue your cinematic journey"
    >
      <LoginForm />
    </AuthLayout>
  );
}
