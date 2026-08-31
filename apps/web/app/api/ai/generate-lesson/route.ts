import { NextRequest, NextResponse } from 'next/server';
import { GenerateAIForLessonUseCase } from '@onebillionlearners/application';
import {
  FirestoreLessonRepository,
  FirestoreQuizRepository,
  GeminiProvider,
} from '@onebillionlearners/infrastructure';
import { AppError } from '@onebillionlearners/shared';
import type { UserRole } from '@onebillionlearners/domain';
import { getApp, getApps } from 'firebase/app';
import { getAuth, signInAnonymously } from 'firebase/auth';

const VALID_ROLES: UserRole[] = ['Student', 'Teacher', 'Parent', 'Admin'];

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON' }, { status: 400 });
  }

  const {
    lessonId,
    topic,
    level,
    language,
    caller,
  } = (body ?? {}) as Record<string, unknown>;

  if (typeof lessonId !== 'string' || lessonId.trim().length === 0) {
    return NextResponse.json({ error: '"lessonId" is required' }, { status: 400 });
  }
  if (typeof topic !== 'string' || topic.trim().length === 0) {
    return NextResponse.json({ error: '"topic" is required' }, { status: 400 });
  }
  if (typeof level !== 'string' || level.trim().length === 0) {
    return NextResponse.json({ error: '"level" is required' }, { status: 400 });
  }
  if (language !== undefined && typeof language !== 'string') {
    return NextResponse.json({ error: '"language" must be a string if provided' }, { status: 400 });
  }
  if (
    !caller ||
    typeof caller !== 'object' ||
    !('userId' in caller) ||
    !('role' in caller) ||
    typeof (caller as Record<string, unknown>).userId !== 'string' ||
    typeof (caller as Record<string, unknown>).role !== 'string' ||
    !VALID_ROLES.includes((caller as Record<string, unknown>).role as UserRole)
  ) {
    return NextResponse.json(
      { error: '"caller" with a valid { userId, role } is required' },
      { status: 400 }
    );
  }
  const callerRecord = caller as { userId: string; role: UserRole };
  const validatedCaller = { userId: callerRecord.userId, role: callerRecord.role };

  let geminiProvider: GeminiProvider;
  try {
    geminiProvider = new GeminiProvider();
  } catch (err) {
    console.error('GeminiProvider construction failed:', err);
    return NextResponse.json(
      { error: 'AI generation is not configured on this server' },
      { status: 503 }
    );
  }

  try {
    // Ensure a Firebase app instance exists before calling getAuth
    const firebaseApp = getApps().length > 0 ? getApp() : getApps()[0];
    if (firebaseApp) {
      const auth = getAuth(firebaseApp);
      if (!auth.currentUser) {
        await signInAnonymously(auth);
      }
    }
  } catch (authErr) {
    console.error('Server-side Firebase Auth failed:', authErr);
    // Non-fatal for development if rules allow, but logged for visibility
  }

  const lessonRepo = new FirestoreLessonRepository();
  const quizRepo = new FirestoreQuizRepository();
  const useCase = new GenerateAIForLessonUseCase(lessonRepo, geminiProvider, quizRepo);

  try {
    const result = await useCase.execute(
      validatedCaller,
      lessonId,
      topic,
      level,
      language ?? 'en'
    );
    return NextResponse.json({ result });
  } catch (err) {
    if (err instanceof AppError) {
      return NextResponse.json({ error: err.message }, { status: err.statusCode });
    }
    console.error('Unexpected error in /api/ai/generate-lesson:', err);
    return NextResponse.json({ error: 'AI generation failed' }, { status: 502 });
  }
}