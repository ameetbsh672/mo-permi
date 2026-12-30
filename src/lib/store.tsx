import { createContext, use, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';

import { deviceLang, strings, type Strings } from './i18n';
import { emptyState, toKey, type State } from './quiz';
import { loadState, saveState } from './storage';

type Store = {
  state: State;
  t: Strings;
  saveFailed: boolean;
  update: (change: (s: State) => State) => void;
};
type Load = { status: 'loading' } | { status: 'failed' } | { status: 'ready' };

const StoreContext = createContext<Store | null>(null);

export function useStore() {
  const store = use(StoreContext);
  if (!store) throw new Error('useStore needs StoreProvider');
  return store;
}

export function StoreProvider({
  children,
  renderFailed,
}: {
  children: ReactNode;
  renderFailed: (actions: { t: Strings; retry: () => void; startOver: () => void }) => ReactNode;
}) {
  const [load, setLoad] = useState<Load>({ status: 'loading' });
  const [state, setState] = useState<State>(() => emptyState(deviceLang()));
  const [saveFailed, setSaveFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const queue = useRef(Promise.resolve());
  /** What the phone holds now. null means unknown, so the next save writes everything. */
  const saved = useRef<State | null>(null);

  useEffect(() => {
    let live = true;
    loadState().then(
      (found) => {
        if (!live) return;
        if (found) {
          saved.current = found;
          setState(found);
        }
        setLoad({ status: 'ready' });
      },
      () => live && setLoad({ status: 'failed' }),
    );
    return () => {
      live = false;
    };
  }, [attempt]);

  // Never save before a load has worked: a failed read must not overwrite good data.
  // Writes run one after another so an older one cannot land last.
  useEffect(() => {
    if (load.status !== 'ready') return;
    queue.current = queue.current
      .then(() => saveState(state, saved.current))
      .then(
        () => {
          saved.current = state;
          setSaveFailed(false);
        },
        () => setSaveFailed(true),
      );
  }, [state, load.status]);

  if (load.status === 'loading') return null;
  if (load.status === 'failed') {
    return renderFailed({
      t: strings[state.lang],
      retry: () => {
        setLoad({ status: 'loading' });
        setAttempt((n) => n + 1);
      },
      startOver: () => setLoad({ status: 'ready' }),
    });
  }
  return (
    <StoreContext value={{ state, t: strings[state.lang], saveFailed, update: setState }}>{children}</StoreContext>
  );
}

/** The time, refreshed every minute and whenever the app comes back. */
export function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    const timer = setInterval(refresh, 60_000);
    const sub = AppState.addEventListener('change', (s) => s === 'active' && refresh());
    return () => {
      clearInterval(timer);
      sub.remove();
    };
  }, []);
  return now;
}
export const useToday = () => toKey(new Date(useNow()));
