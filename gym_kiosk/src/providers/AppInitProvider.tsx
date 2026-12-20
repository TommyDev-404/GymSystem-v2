import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { initializeApp } from "@/services/appInitialization";

type AppBootstrapContextValue = {
  isInitialized: boolean;
  isInitializing: boolean;
  initializationError: Error | null;
  retryInitialization: () => void;
};

const AppBootstrapContext =
  createContext<AppBootstrapContextValue | null>(null);

type AppBootstrapProviderProps = {
  children: ReactNode;
};

export function AppInitProvider({
  children,
}: AppBootstrapProviderProps) {
  const [isInitialized, setIsInitialized] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [initializationError, setInitializationError] =
    useState<Error | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  const retryInitialization = useCallback(() => {
    setRetryKey((current) => current + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      setIsInitializing(true);
      setInitializationError(null);

      try {
        await initializeApp();

        if (!cancelled) {
          setIsInitialized(true);
        }
      } catch (error) {
        if (!cancelled) {
          setIsInitialized(false);
          setInitializationError(
            error instanceof Error
              ? error
              : new Error("App initialization failed."),
          );
        }
      } finally {
        if (!cancelled) {
          setIsInitializing(false);
        }
      }
    }

    void bootstrap();

    return () => {
      cancelled = true;
    };
  }, [retryKey]);

  return (
    <AppBootstrapContext.Provider
      value={{
        isInitialized,
        isInitializing,
        initializationError,
        retryInitialization,
      }}
    >
      {children}
    </AppBootstrapContext.Provider>
  );
}

export function useAppBootstrap(): AppBootstrapContextValue {
  const context = useContext(AppBootstrapContext);

  if (!context) {
    throw new Error(
      "useAppBootstrap must be used inside AppBootstrapProvider.",
    );
  }

  return context;
}
