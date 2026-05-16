import ForgotPasswordForm from '@/src/features/auth/ForgotPasswordForm';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Forgot Password | Influencite',
  description: 'Reset your Influencite account password',
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
