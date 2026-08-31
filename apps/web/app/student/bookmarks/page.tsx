'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@onebillionlearners/ui';
import { useRouter } from 'next/navigation';
import { container } from '@onebillionlearners/application';
import { GetBookmarksUseCase } from '@onebillionlearners/application';
import { GetLessonForStudentUseCase } from '@onebillionlearners/application';
import Link from 'next/link';

export default function BookmarksPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [bookmarks, setBookmarks] = useState<any[]>([]);
  const [lessonTitles, setLessonTitles] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
    if (user) {
      const fetchBookmarks = async () => {
        try {
          const getBookmarks = container.resolve<GetBookmarksUseCase>('GetBookmarksUseCase');
          const caller = { userId: user.id, role: user.role };
          const bookmarksData = await getBookmarks.execute(caller, user.id);
          setBookmarks(bookmarksData);

          // Fetch lesson titles via the authorized use case (bounded to the
          // handful of bookmarked lessons, same pattern as
          // GetStudentDashboardUseCase's recent-lesson lookups). A bookmark
          // can point at a lesson that's since been unpublished/archived,
          // which GetLessonForStudentUseCase correctly rejects — that's not
          // an error for this page, just a title we can't show.
          const getLesson = container.resolve<GetLessonForStudentUseCase>('GetLessonForStudentUseCase');
          const titles: Record<string, string> = {};
          for (const b of bookmarksData) {
            try {
              const lesson = await getLesson.execute(b.lessonId);
              titles[b.lessonId] = lesson.title;
            } catch {
              // Lesson no longer available/published — leave untitled.
            }
          }
          setLessonTitles(titles);
        } catch (err) {
          console.error(err);
        } finally {
          setIsLoading(false);
        }
      };
      fetchBookmarks();
    }
  }, [user, loading, router]);

  if (loading || isLoading) return <div>Loading...</div>;
  if (!user) return null;

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Your Bookmarks</h1>
        {bookmarks.length === 0 ? (
          <p>No bookmarks yet. Start browsing lessons!</p>
        ) : (
          <ul className="space-y-2">
            {bookmarks.map((bookmark) => (
              <li key={bookmark.id} className="bg-white p-3 rounded shadow">
                <Link href={`/student/lessons/${bookmark.lessonId}`} className="hover:underline">
                  {lessonTitles[bookmark.lessonId] || 'Untitled lesson'}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}