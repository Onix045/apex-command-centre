import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { readStorage, writeStorage } from '../utils';
import type { User } from '../local-database';

export interface GlobalState {
  user: User | null;
  sidebarOpen: boolean;
}

const DEFAULT_STATE: GlobalState = {
  user: null,
  sidebarOpen: true,
};

const PERSISTED_KEYS: (keyof GlobalState)[] = ['user', 'sidebarOpen'];

interface GlobalStateContextValue {
  state: GlobalState;
  setState: <K extends keyof GlobalState>(key: K, value: GlobalState[K]) => void;
}

const GlobalStateContext = createContext<GlobalStateContextValue | null>(null);

export function GlobalStateProvider({ children }: { children: ReactNode }) {
  const [state, setStateObject] = useState<GlobalState>(() => {
    const restored = { ...DEFAULT_STATE };
    for (const key of PERSISTED_KEYS) {
      restored[key] = readStorage(key, DEFAULT_STATE[key]) as never;
    }
    return restored;
  });

  useEffect(() => {
    for (const key of PERSISTED_KEYS) writeStorage(key, state[key]);
  }, [state]);

  const value = useMemo<GlobalStateContextValue>(
    () => ({
      state,
      setState: (key, value) => setStateObject((prev) => ({ ...prev, [key]: value })),
    }),
    [state],
  );

  return <GlobalStateContext.Provider value={value}>{children}</GlobalStateContext.Provider>;
}

export function useGlobalState() {
  const ctx = useContext(GlobalStateContext);
  if (!ctx) throw new Error('useGlobalState must be used inside GlobalStateProvider');
  return ctx;
}
