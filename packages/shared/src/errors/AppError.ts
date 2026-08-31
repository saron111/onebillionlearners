export class AppError extends Error {
  public readonly statusCode: number;
  public readonly isOperational: boolean;

  constructor(message: string, statusCode: number, isOperational = true) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }
}

export class NotFoundError extends AppError {
  constructor(resource: string, id: string) {
    super(`${resource} with id ${id} not found`, 404);
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super(message, 400);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = 'Unauthorized') {
    super(message, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = 'Forbidden') {
    super(message, 403);
  }
}

/**
 * Controlled offline-read failure: the lesson was not reachable live AND
 * was not present in the local cache. Distinct from NotFoundError (which
 * means "this lesson doesn't exist") — this means "we don't currently know,
 * because we're offline and have never successfully cached it." The UI
 * should render a clear "not available offline" state for this, not a
 * generic error page.
 */
export class LessonUnavailableOfflineError extends AppError {
  constructor(lessonId: string) {
    super(`Lesson ${lessonId} is not available offline (not yet cached on this device)`, 503);
  }
}