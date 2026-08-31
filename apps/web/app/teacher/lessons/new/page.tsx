'use client';

import { useState } from 'react';
import { useAuth } from '@onebillionlearners/ui';
import { useRouter } from 'next/navigation';
import { container } from '@onebillionlearners/application';
import { CreateLessonUseCase } from '@onebillionlearners/application';
import type { UserRole } from '@onebillionlearners/domain';

export default function NewLessonPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [topic, setTopic] = useState('');
  const [useAI, setUseAI] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Guard: Ensure user is authenticated before proceeding
    if (!user) {
      setError('You must be signed in to create a lesson.');
      return;
    }

    setSubmitting(true);

    try {
      const createLesson = container.resolve<CreateLessonUseCase>('CreateLessonUseCase');
      
      // Resolve user ID robustly across different auth shapes
      const userId = user.id || (user as any).uid || (user as any).firebaseUser?.uid;
      
      // Normalize role capitalization and cast explicitly to UserRole
      const rawRole = user.role || (user as any).userRole || 'Teacher';
      const normalizedRole = (
        typeof rawRole === 'string' && rawRole.length > 0
          ? rawRole.charAt(0).toUpperCase() + rawRole.slice(1)
          : 'Teacher'
      ) as UserRole;

      const caller = { userId, role: normalizedRole };
      console.log('Executing CreateLessonUseCase with caller:', caller);

      // 1. Create the lesson as a draft (no AI content)
      const lesson = await createLesson.execute(
        caller,
        title,
        description,
        'pack1', // placeholder – replace with real pack selection later
        0,
        userId,
        false // generateContent = false – we call AI separately
      );

      // 2. If AI is enabled, call the server route
      if (useAI) {
        const response = await fetch('/api/ai/generate-lesson', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            lessonId: lesson.id,
            topic: topic.trim(),
            level: 'beginner',
            language: 'en',
            caller: {
              userId: caller.userId,
              role: caller.role,
            },
          }),
        });

        if (!response.ok) {
          const errorBody = await response.json().catch(() => ({}));
          throw new Error(
            typeof errorBody?.error === 'string'
              ? errorBody.error
              : 'AI generation failed'
          );
        }
      }

      router.push(`/teacher/lessons/${lesson.id}/edit`);
    } catch (err: any) {
      setError(err.message || 'Failed to create lesson');
      console.error('Lesson creation error details:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Create New Lesson</h1>
        
        {authLoading ? (
          <p>Loading session...</p>
        ) : !user ? (
          <div className="p-4 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded-md">
            Please sign in with a Teacher or Admin account to create lessons.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium">Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-medium">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>
            <div className="flex items-center">
              <input
                type="checkbox"
                id="useAI"
                checked={useAI}
                onChange={(e) => setUseAI(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor="useAI">Generate content with AI</label>
            </div>
            {useAI && (
              <div>
                <label className="block text-sm font-medium">Topic for AI generation</label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  required={useAI}
                  placeholder="e.g., Plant biology and light energy conversion"
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
                />
              </div>
            )}
            {error && <p className="text-red-500 text-sm">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {submitting ? 'Creating...' : 'Create Lesson'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}