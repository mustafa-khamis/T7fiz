import { useCallback, useState } from 'react';
import { useAuth } from '../features/auth/AuthProvider.jsx';

/**
 * Runs API writes and tracks which one is in flight (`busy` = its key) and the
 * last error. `run(key, api => …)` resolves to the result (or `true` for empty
 * answers), or `null` when it failed — the error is then in `error`.
 *
 * `run(key, fn, { then })`: `then(result)` runs after a success while the button
 * is still busy — typically reloading the page data or navigating — so the
 * spinner stays until the person actually sees the outcome.
 */
export function useMutation() {
  const { api } = useAuth();
  const [state, setState] = useState({ busy: null, error: null });
  const run = useCallback(
    async (key, fn, { then } = {}) => {
      setState({ busy: key, error: null });
      try {
        const result = (await fn(api)) ?? true;
        if (then) await Promise.resolve(then(result)).catch(() => {});
        setState({ busy: null, error: null });
        return result;
      } catch (error) {
        setState({ busy: null, error });
        return null;
      }
    },
    [api],
  );
  const clearError = useCallback(() => setState((current) => ({ ...current, error: null })), []);
  return { ...state, run, clearError };
}
