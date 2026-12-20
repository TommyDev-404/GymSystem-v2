import { useEffect, type ReactNode } from "react";
import { AppState } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import { useAppBootstrap } from "@/providers/AppInitProvider";
import { syncDataFromCloud } from "@/services/syncService";

type StampingSyncProviderProps = {
  children: ReactNode;
};

function StampingSyncRunner() {
  useEffect(() => {
    let isMounted = true;

    const sync = () => {
      if (!isMounted) {
        return;
      }

      void syncDataFromCloud().catch((error) => {
        console.warn("[Sync] Synchronization failed:", error);
      });
    };

    sync();

    const appStateSubscription = AppState.addEventListener(
      "change",
      (state) => {
        if (state === "active") {
          sync();
        }
      },
    );

    const unsubscribeNetwork = NetInfo.addEventListener((state) => {
      if (
        state.isConnected &&
        state.isInternetReachable !== false
      ) {
        sync();
      }
    });

    return () => {
      isMounted = false;
      appStateSubscription.remove();
      unsubscribeNetwork();
    };
  }, []);

  return null;
}

export function StampingSyncProvider({
  children,
}: StampingSyncProviderProps) {
  const { isInitialized } = useAppBootstrap();

  return (
    <>
      {isInitialized ? <StampingSyncRunner /> : null}
      {children}
    </>
  );
}
