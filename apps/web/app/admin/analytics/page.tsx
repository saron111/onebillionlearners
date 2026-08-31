'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@onebillionlearners/ui';
import { useRouter } from 'next/navigation';
import { container } from '@onebillionlearners/application';
import { GetAnalyticsUseCase } from '@onebillionlearners/application';

interface AnalyticsData {
  totalUsers: number;
  totalLessons: number;
  totalCompletions: number;
  averageScore: number;
  completionRate: number;
  lessonCompletionBreakdown: { lessonId: string; completions: number }[];
}

export default function AnalyticsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!loading && (!user || user.role !== 'Admin')) {
      router.push('/auth/login');
    }
    if (user && user.role === 'Admin') {
      const fetchStats = async () => {
        try {
          const useCase = container.resolve<GetAnalyticsUseCase>('GetAnalyticsUseCase');
          const caller = { userId: user.id, role: user.role };
          const data = await useCase.execute(caller);
          setStats(data);
        } catch (err) {
          console.error(err);
        } finally {
          setIsLoading(false);
        }
      };
      fetchStats();
    }
  }, [user, loading, router]);

  if (loading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div>Loading...</div>
      </div>
    );
  }

  if (!user || user.role !== 'Admin') {
    return null;
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Analytics Dashboard</h1>
        {stats ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            <div className="bg-white p-4 rounded shadow">
              <h2 className="text-lg font-semibold">Total Users</h2>
              <p className="text-3xl">{stats.totalUsers}</p>
            </div>
            <div className="bg-white p-4 rounded shadow">
              <h2 className="text-lg font-semibold">Total Lessons</h2>
              <p className="text-3xl">{stats.totalLessons}</p>
            </div>
            <div className="bg-white p-4 rounded shadow">
              <h2 className="text-lg font-semibold">Completions</h2>
              <p className="text-3xl">{stats.totalCompletions}</p>
            </div>
            <div className="bg-white p-4 rounded shadow">
              <h2 className="text-lg font-semibold">Average Score</h2>
              <p className="text-3xl">{stats.averageScore}%</p>
            </div>
            <div className="bg-white p-4 rounded shadow">
              <h2 className="text-lg font-semibold">Completion Rate</h2>
              <p className="text-3xl">{stats.completionRate}%</p>
            </div>
          </div>
        ) : (
          <p>No data yet.</p>
        )}
      </div>
    </div>
  );
}