"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

type QuotaContextValue = {
  completed: boolean;
  closeQuota: () => void;
};

const QuotaContext = createContext<QuotaContextValue | null>(null);

export function QuotaProvider({ children }: { children: ReactNode }) {
  const [completed, setCompleted] = useState(false);

  const closeQuota = useCallback(() => {
    setCompleted(true);
  }, []);

  const value = useMemo(
    () => ({ completed, closeQuota }),
    [completed, closeQuota],
  );

  return (
    <QuotaContext.Provider value={value}>{children}</QuotaContext.Provider>
  );
}

export function useQuota(): QuotaContextValue {
  const value = useContext(QuotaContext);
  if (!value) {
    throw new Error("useQuota must be used within QuotaProvider");
  }
  return value;
}
