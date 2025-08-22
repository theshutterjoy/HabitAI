
import { DashboardClient } from '@/components/dashboard/dashboard-client';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  // Temporarily disable auth check and create a mock user
  // This page will be converted to a client component to handle Firebase auth state
  return (
    <DashboardClient />
  );
}
