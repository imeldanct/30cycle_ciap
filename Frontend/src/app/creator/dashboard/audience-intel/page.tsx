import AuthGuard from '@/src/components/AuthGuard';
import AudienceIntelPage from '@/src/features/creator/dashboard/Audience';
export default function AudienceIntel() {
  return (
    <AuthGuard role="creator">
      <AudienceIntelPage />
    </AuthGuard>
  );
}