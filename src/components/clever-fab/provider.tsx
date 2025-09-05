import {
  createContext,
  useContext,
  useEffect,
  ReactNode,
  useCallback,
} from "react";
import { useCleverFABStore } from "@/store/clever-fab-store";
import { CleverFABConfig } from "@/types/clever-fab";

interface CleverFABContextType {
  initialize: (config?: Partial<CleverFABConfig>) => Promise<void>;
  updateConfig: (config: Partial<CleverFABConfig>) => Promise<void>;
}

const CleverFABContext = createContext<CleverFABContextType | undefined>(
  undefined
);

interface CleverFABProviderProperties {
  children: ReactNode;
  config?: Partial<CleverFABConfig>;
}

export function CleverFABProvider({
  children,
  config = {},
}: CleverFABProviderProperties) {
  const { initialize: storeInitialize, updateConfig } = useCleverFABStore();

  const initialize = useCallback(
    async (configOverride?: Partial<CleverFABConfig>) => {
      await storeInitialize(configOverride);
    },
    [storeInitialize]
  );

  useEffect(() => {
    // Only initialize if we have an API key
    if (config.apiKey && config.apiKey.trim() !== "") {
      initialize(config).catch(error => {
        console.error("Failed to initialize CleverFAB:", error);
      });
    }
  }, [config, initialize]);

  const contextValue: CleverFABContextType = {
    initialize,
    updateConfig,
  };

  return (
    <CleverFABContext.Provider value={contextValue}>
      {children}
    </CleverFABContext.Provider>
  );
}

export function useCleverFABContext() {
  const context = useContext(CleverFABContext);
  if (context === undefined) {
    throw new Error(
      "useCleverFABContext must be used within a CleverFABProvider"
    );
  }
  return context;
}
