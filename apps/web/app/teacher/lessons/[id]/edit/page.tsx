'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@onebillionlearners/ui';
import { container } from '@onebillionlearners/application';
import { UpdateLessonUseCase } from '@onebillionlearners/application';
import { SubmitLessonForReviewUseCase } from '@onebillionlearners/application';
import { GetLessonForEditUseCase } from '@onebillionlearners/application';

export default function EditLessonPage() {
  const params = useParams();
  const lessonId = params.id as string;
  const { user } = useAuth();
  const router = useRouter();
  const [lesson, setLesson] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    const fetchLesson = async () => {
      try {
        const getLessonForEdit = container.resolve<GetLessonForEditUseCase>('GetLessonForEditUseCase');
        const caller = { userId: user.id, role: user.role };
        const found = await getLessonForEdit.execute(caller, lessonId);
        if (found) {
          setLesson(found);
          setTitle(found.title);
          setDescription(found.description);
          // Extract text content
          const textContent = found.content.find((c: any) => c.type === 'text');
          setContent(textContent ? textContent.data.text : '');
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchLesson();
  }, [lessonId, user]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const updateLesson = container.resolve<UpdateLessonUseCase>('UpdateLessonUseCase');
      const caller = user ? { userId: user.id, role: user.role } : null;
      await updateLesson.execute(caller, lessonId, {
        title,
        description,
        content: [{ type: 'text', data: { text: content } }],
      });
      alert('Lesson updated!');
    } catch (err) {
      setError('Failed to update lesson');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async () => {
    if (!confirm('Submit this lesson for review?')) return;
    setLoading(true);
    try {
      const submitReview = container.resolve<SubmitLessonForReviewUseCase>('SubmitLessonForReviewUseCase');
      const caller = user ? { userId: user.id, role: user.role } : null;
      // For demo, we assign a random reviewer (we should have a list)
      const reviewerId = 'reviewer1'; // placeholder
      await submitReview.execute(caller, lessonId, reviewerId);
      alert('Lesson submitted for review!');
      router.push('/teacher/dashboard');
    } catch (err) {
      setError('Failed to submit for review');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!lesson) return <div>Loading...</div>;

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Edit Lesson</h1>
        <form onSubmit={handleUpdate} className="space-y-4">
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
          <div>
            <label className="block text-sm font-medium">Content (text)</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={10}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
            />
          </div>
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={handleSubmitReview}
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
            >
              Submit for Review
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}