import { useState, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { LOGIN, REGISTER } from '@/graphql/mutations';
import { graphQLRequest } from '@/services/graphqlClient';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
}

const AUTH_STORAGE_KEY = 'flowstate-auth';

const loadAuthState = (): AuthState => {
  if (typeof window === 'undefined') return { user: null, token: null };
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return { user: null, token: null };
    return JSON.parse(raw) as AuthState;
  } catch {
    return { user: null, token: null };
  }
};

const saveAuthState = (state: AuthState) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state));
};

export function useAuth() {
  const [state, setState] = useState<AuthState>(() => loadAuthState());

  const setAuth = useCallback((next: AuthState) => {
    setState(next);
    saveAuthState(next);
  }, []);

  const clearAuth = useCallback(() => {
    const empty: AuthState = { user: null, token: null };
    setState(empty);
    saveAuthState(empty);
  }, []);

  const loginMutation = useMutation({
    mutationFn: async (params: { email: string; password: string }) => {
      return graphQLRequest<{
        login: { token: string; user: AuthUser };
      }>({
        query: LOGIN,
        variables: params,
      });
    },
    onSuccess: data => {
      setAuth({ token: data.login.token, user: data.login.user });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (params: { email: string; name: string; password: string }) => {
      return graphQLRequest<{
        register: { token: string; user: AuthUser };
      }>({
        query: REGISTER,
        variables: params,
      });
    },
    onSuccess: data => {
      setAuth({ token: data.register.token, user: data.register.user });
    },
  });

  return {
    user: state.user,
    token: state.token,
    isAuthenticated: Boolean(state.token),
    login: loginMutation.mutateAsync,
    register: registerMutation.mutateAsync,
    logout: clearAuth,
    isLoading: loginMutation.isPending || registerMutation.isPending,
    error: loginMutation.error ?? registerMutation.error,
  };
}

