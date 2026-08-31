"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from '@onebillionlearners/domain';
import { 
  GetCurrentUserUseCase, 
  SignInUseCase, 
  SignOutUseCase, 
  SignUpUseCase 
} from '@onebillionlearners/application';
import { container } from '@onebillionlearners/application';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<User>;
  signUp: (email: string, password: string, displayName: string) => Promise<User>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const getCurrentUserUseCase = container.resolve<GetCurrentUserUseCase>('GetCurrentUserUseCase');
  const signInUseCase = container.resolve<SignInUseCase>('SignInUseCase');
  const signUpUseCase = container.resolve<SignUpUseCase>('SignUpUseCase');
  const signOutUseCase = container.resolve<SignOutUseCase>('SignOutUseCase');

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await getCurrentUserUseCase.execute();
        setUser(currentUser);
      } catch (error) {
        console.error('Failed to load user:', error);
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, [getCurrentUserUseCase]);

  const signIn = async (email: string, password: string) => {
    const user = await signInUseCase.execute(email, password);
    setUser(user);
    return user;
  };

  const signUp = async (email: string, password: string, displayName: string) => {
    // Public self-registration is always Student — SignUpUseCase does not
    // accept a role argument, so there is nothing here that could
    // escalate it even if a caller of this function tried to pass one.
    const user = await signUpUseCase.execute(email, password, displayName);
    setUser(user);
    return user;
  };

  const signOut = async () => {
    await signOutUseCase.execute();
    setUser(null);
  };

  const value = { user, loading, signIn, signUp, signOut };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};