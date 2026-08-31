'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@onebillionlearners/ui';
import { useRouter } from 'next/navigation';
import { container } from '@onebillionlearners/application';
import { GetStudentDashboardUseCase } from '@onebillionlearners/application';
import Link from 'next/link';

export default function StudentDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
    if (user) {
      const loadDashboard = async () => {
        try {
          const useCase = container.resolve<GetStudentDashboardUseCase>('GetStudentDashboardUseCase');
          const caller = { userId: user.id, role: user.role };
          const data = await useCase.execute(caller, user.id);
          setStats(data);
        } catch (err) {
          console.error(err);
        } finally {
          setIsLoading(false);
        }
      };
      loadDashboard();
    }
  }, [user, loading, router]);

  if (loading || isLoading) return <div>Loading...</div>;
  if (!user) return null;

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Your Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-4 rounded shadow">
            <h2 className="text-lg font-semibold">Lessons Completed</h2>
            <p className="text-3xl">{stats?.completedLessons || 0} / {stats?.totalLessons || 0}</p>
          </div>
          <div className="bg-white p-4 rounded shadow">
            <h2 className="text-lg font-semibold">Average Score</h2>
            <p className="text-3xl">{stats?.averageScore || 0}%</p>
          </div>
          <div className="bg-white p-4 rounded shadow">
            <h2 className="text-lg font-semibold">Bookmarks</h2>
            <p className="text-3xl">{stats?.bookmarksCount || 0}</p>
          </div>
        </div>
        <div>
          <h2 className="text-xl font-bold mb-4">Recent Progress</h2>
          {stats?.recentProgress?.length === 0 ? (
            <p>No progress yet. Start a lesson!</p>
          ) : (
            <ul className="space-y-2">
              {stats?.recentProgress.map((item: any) => (
                <li key={item.lessonId} className="bg-white p-3 rounded shadow">
                  <Link href={`/student/lessons/${item.lessonId}`} className="hover:underline">
                    {item.title}
                  </Link>
                  <span className="ml-4 text-sm text-gray-600">Score: {item.score}%</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}