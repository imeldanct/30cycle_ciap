import AuthGuard from '@/src/components/AuthGuard';
import GrowthPage from '@/src/features/creator/dashboard/Growth';
export default function CreatorGrowthPage() {
  return (
    <AuthGuard role="creator">
      <GrowthPage />
    </AuthGuard>
  );
}