'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@onebillionlearners/ui';
import { container } from '@onebillionlearners/application';
import { GetQuizForLessonUseCase } from '@onebillionlearners/application';
import { SubmitQuizUseCase } from '@onebillionlearners/application';

export default function QuizPage() {
  const params = useParams();
  const lessonId = params.id as string;
  const { user } = useAuth();
  const router = useRouter();
  const [quiz, setQuiz] = useState<any>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const getQuiz = container.resolve<GetQuizForLessonUseCase>('GetQuizForLessonUseCase');
        const fetched = await getQuiz.execute(lessonId);
        setQuiz(fetched);
        if (fetched) {
          setAnswers(new Array(fetched.questions.length).fill(-1));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuiz();
  }, [lessonId]);

  const handleAnswerChange = (qIndex: number, optionIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[qIndex] = optionIndex;
    setAnswers(newAnswers);
  };

  const handleSubmit = async () => {
    if (!user || !quiz) return;
    try {
      const submitQuiz = container.resolve<SubmitQuizUseCase>('SubmitQuizUseCase');
      const caller = { userId: user.id, role: user.role };
      const resultData = await submitQuiz.execute(caller, quiz.id, user.id, answers);
      setResult(resultData);
      setSubmitted(true);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div>Loading quiz...</div>;
  if (!quiz) return <div>No quiz available for this lesson.</div>;
  if (submitted && result) {
    return (
      <div className="min-h-screen p-8">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-2xl font-bold mb-4">Quiz Results</h1>
          <div className="bg-white p-6 rounded shadow">
            <p className="text-lg">You scored <strong>{result.score}%</strong></p>
            <p>{result.correct} out of {result.total} correct.</p>
            <button
              onClick={() => router.push(`/student/lessons/${lessonId}`)}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Back to Lesson
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-bold mb-4">{quiz.title}</h1>
        <form onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
          {quiz.questions.map((q: any, qIndex: number) => (
            <div key={qIndex} className="mb-6 bg-white p-4 rounded shadow">
              <p className="font-semibold">{qIndex+1}. {q.question}</p>
              <div className="mt-2 space-y-1">
                {q.options.map((opt: string, optIndex: number) => (
                  <label key={optIndex} className="block">
                    <input
                      type="radio"
                      name={`q${qIndex}`}
                      value={optIndex}
                      checked={answers[qIndex] === optIndex}
                      onChange={() => handleAnswerChange(qIndex, optIndex)}
                      className="mr-2"
                    />
                    {opt}
                  </label>
                ))}
              </div>
            </div>
          ))}
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            disabled={answers.some(a => a === -1)}
          >
            Submit Quiz
          </button>
        </form>
      </div>
    </div>
  );
}