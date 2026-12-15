import React, { createContext, useContext, useMemo } from 'react';
import { UseCases, buildUseCases } from '../../application/container';

const UseCasesContext = createContext<UseCases | null>(null);

export function UseCasesProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const useCases = useMemo(buildUseCases, []);
  return <UseCasesContext.Provider value={useCases}>{children}</UseCasesContext.Provider>;
}

export function useUseCases(): UseCases {
  const useCases = useContext(UseCasesContext);
  if (!useCases) {
    throw new Error('useUseCases precisa estar dentro de UseCasesProvider.');
  }
  return useCases;
}
