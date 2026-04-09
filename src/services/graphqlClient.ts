const GRAPHQL_ENDPOINT =
  import.meta.env.VITE_GRAPHQL_ENDPOINT || 'http://localhost:4000/graphql';

export interface GraphQLRequestOptions {
  query: string;
  variables?: Record<string, unknown>;
}

const AUTH_STORAGE_KEY = 'flowstate-auth';

const getStoredToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { token?: string | null };
    return parsed.token ?? null;
  } catch {
    return null;
  }
};

export async function graphQLRequest<T>({
  query,
  variables,
}: GraphQLRequestOptions): Promise<T> {
  const token = getStoredToken();
  const res = await fetch(GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ query, variables }),
  });

  const json = (await res.json()) as { data?: T; errors?: { message: string }[] };

  if (!res.ok || json.errors?.length) {
    const message = json.errors?.[0]?.message ?? 'GraphQL request failed';
    throw new Error(message);
  }

  if (!json.data) {
    throw new Error('Missing data in GraphQL response');
  }

  return json.data;
}

