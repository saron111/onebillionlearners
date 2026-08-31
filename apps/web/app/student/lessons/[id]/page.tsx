'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@onebillionlearners/ui';
import { container } from '@onebillionlearners/application';
import { GetLessonForStudentUseCase } from '@onebillionlearners/application';
import { GetQuizForLessonUseCase } from '@onebillionlearners/application';
import { BookmarkLessonUseCase } from '@onebillionlearners/application';
import { UnbookmarkLessonUseCase } from '@onebillionlearners/application';
import { GetBookmarksUseCase } from '@onebillionlearners/application';
import { LessonUnavailableOfflineError } from '@onebillionlearners/shared';
import Link from 'next/link';

export default function LessonViewer() {
  const params = useParams();
  const lessonId = params.id as string;
  const { user } = useAuth();
  const router = useRouter();
  const [lesson, setLesson] = useState<any>(null);
  const [quiz, setQuiz] = useState<any>(null);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [offlineUnavailable, setOfflineUnavailable] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const getLesson = container.resolve<GetLessonForStudentUseCase>('GetLessonForStudentUseCase');
        const fetched = await getLesson.execute(lessonId);
        setLesson(fetched);
      } catch (err) {
        console.error(err);
        // A controlled "not cached / can't reach the server" state should
        // keep the student on this page with a clear message, not silently
        // bounce them back to the dashboard like an unexpected error would.
        if (err instanceof LessonUnavailableOfflineError) {
          setOfflineUnavailable(true);
        } else {
          router.push('/student/dashboard');
        }
        setLoading(false);
        return;
      }

      // Quiz and bookmark status are not offline-cached (only the lesson
      // itself is, per GetLessonForStudentUseCase/ILessonCache). A failure
      // fetching either of these — e.g. because we're actually offline —
      // must not undo a lesson that already loaded successfully above; it
      // just means the quiz link / bookmark star won't show this time.
      try {
        const getQuiz = container.resolve<GetQuizForLessonUseCase>('GetQuizForLessonUseCase');
        const fetchedQuiz = await getQuiz.execute(lessonId);
        setQuiz(fetchedQuiz);
      } catch (err) {
        console.error('Quiz unavailable (possibly offline):', err);
      }

      if (user) {
        try {
          const getBookmarks = container.resolve<GetBookmarksUseCase>('GetBookmarksUseCase');
          const caller = { userId: user.id, role: user.role };
          const bookmarks = await getBookmarks.execute(caller, user.id);
          setIsBookmarked(bookmarks.some(b => b.lessonId === lessonId));
        } catch (err) {
          console.error('Bookmark status unavailable (possibly offline):', err);
        }
      }

      setLoading(false);
    };
    fetchData();
  }, [lessonId, user, router]);

  const handleBookmarkToggle = async () => {
    if (!user) return;
    const caller = { userId: user.id, role: user.role };
    try {
      if (isBookmarked) {
        const unbookmark = container.resolve<UnbookmarkLessonUseCase>('UnbookmarkLessonUseCase');
        await unbookmark.execute(caller, user.id, lessonId);
        setIsBookmarked(false);
      } else {
        const bookmark = container.resolve<BookmarkLessonUseCase>('BookmarkLessonUseCase');
        await bookmark.execute(caller, user.id, lessonId);
        setIsBookmarked(true);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div>Loading lesson...</div>;
  if (offlineUnavailable) {
    return (
      <div className="min-h-screen p-8 flex items-center justify-center">
        <div className="max-w-md text-center">
          <h1 className="text-xl font-bold mb-2">Lesson not available offline</h1>
          <p className="text-gray-600 mb-4">
            This lesson hasn't been opened on this device before, so it isn't cached for offline
            use. Connect to the internet once to load it, and it will be available offline after that.
          </p>
          <Link href="/student/dashboard" className="text-blue-600 underline">
            Back to dashboard
          </Link>
        </div>
      </div>
    );
  }
  if (!lesson) return <div>Lesson not found</div>;

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex justify-between items-start mb-6">
          <h1 className="text-2xl font-bold">{lesson.title}</h1>
          <button
            onClick={handleBookmarkToggle}
            className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
          >
            {isBookmarked ? '★ Bookmarked' : '☆ Bookmark'}
          </button>
        </div>
        <p className="text-gray-600 mb-4">{lesson.description}</p>
        <div className="bg-white p-6 rounded shadow">
          {lesson.content.map((block: any, index: number) => {
            if (block.type === 'text') {
              return <p key={index} className="mb-4">{block.data.text}</p>;
            }
            // Handle other types if needed
            return null;
          })}
        </div>
        {quiz && (
          <div className="mt-6">
            <Link href={`/student/lessons/${lessonId}/quiz`} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
              Take Quiz
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}