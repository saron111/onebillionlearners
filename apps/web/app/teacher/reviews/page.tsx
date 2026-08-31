'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@onebillionlearners/ui';
import { container } from '@onebillionlearners/application';
import { GetPendingReviewsUseCase } from '@onebillionlearners/application';
import { ApproveLessonReviewUseCase } from '@onebillionlearners/application';
import { RejectLessonReviewUseCase } from '@onebillionlearners/application';

export default function ReviewQueuePage() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const getPendingReviews = container.resolve<GetPendingReviewsUseCase>('GetPendingReviewsUseCase');
        const caller = user ? { userId: user.id, role: user.role } : null;
        const pending = await getPendingReviews.execute(caller);
        setReviews(pending);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, [user]);

  const handleApprove = async (reviewId: string) => {
    if (!confirm('Approve this lesson?')) return;
    try {
      const approve = container.resolve<ApproveLessonReviewUseCase>('ApproveLessonReviewUseCase');
      const caller = user ? { userId: user.id, role: user.role } : null;
      await approve.execute(caller, reviewId);
      setReviews(prev => prev.filter(r => r.id !== reviewId));
    } catch (err) {
      console.error(err);
    }
  };

  const handleReject = async (reviewId: string) => {
    const reason = prompt('Reason for rejection:');
    if (reason === null) return;
    try {
      const reject = container.resolve<RejectLessonReviewUseCase>('RejectLessonReviewUseCase');
      const caller = user ? { userId: user.id, role: user.role } : null;
      await reject.execute(caller, reviewId, reason);
      setReviews(prev => prev.filter(r => r.id !== reviewId));
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Review Queue</h1>
        {reviews.length === 0 ? (
          <p>No pending reviews.</p>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <div key={review.id} className="bg-white p-4 shadow rounded-lg">
                <p><strong>Lesson ID:</strong> {review.lessonId}</p>
                <p><strong>Reviewer:</strong> {review.reviewerId}</p>
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => handleApprove(review.id)}
                    className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleReject(review.id)}
                    className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}