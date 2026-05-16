import AuthGuard from '@/src/components/AuthGuard';
import CreatorDashboard from '@/src/features/creator/dashboard/Dashboard';

export default function DashboardPage() {
  return (
    <AuthGuard role="creator">
      <CreatorDashboard />
    </AuthGuard>
  );
}