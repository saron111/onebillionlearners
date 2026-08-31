import { UserRole } from '@onebillionlearners/domain';
import { UnauthorizedError, ForbiddenError } from '@onebillionlearners/shared';

/**
 * Represents the authenticated caller of a use case.
 *
 * This must be derived from a verified identity (the signed-in session),
 * never fabricated from a caller-supplied string. A `userId` parameter
 * passed as ordinary data (e.g. "whose bookmark is this") is NOT proof of
 * identity and must never be used in place of an AuthContext.
 */
export interface AuthContext {
  userId: string;
  role: UserRole;
}

/** The caller may be absent entirely (no signed-in session). */
export type Caller = AuthContext | null | undefined;

/**
 * Throws UnauthorizedError if there is no authenticated caller.
 * Returns the narrowed, non-null AuthContext otherwise.
 */
export function requireAuthenticated(caller: Caller): AuthContext {
  if (!caller || !caller.userId || !caller.role) {
    throw new UnauthorizedError();
  }
  return caller;
}

/**
 * Throws UnauthorizedError if unauthenticated, or ForbiddenError if the
 * caller's role is not one of `allowedRoles`.
 */
export function requireRole(caller: Caller, allowedRoles: UserRole[]): AuthContext {
  const auth = requireAuthenticated(caller);
  if (!allowedRoles.includes(auth.role)) {
    throw new ForbiddenError(`This action requires one of the following roles: ${allowedRoles.join(', ')}`);
  }
  return auth;
}

/**
 * Throws unless the caller either IS the owner of the resource
 * (caller.userId === ownerId), or holds one of the explicitly allowed
 * override roles. Ownership is compared against the authenticated
 * identity, never against a second caller-supplied id.
 */
export function requireOwnerOrRole(caller: Caller, ownerId: string, allowedRoles: UserRole[] = []): AuthContext {
  const auth = requireAuthenticated(caller);
  if (auth.userId === ownerId) return auth;
  if (allowedRoles.includes(auth.role)) return auth;
  throw new ForbiddenError('You do not have permission to perform this action for this user');
}