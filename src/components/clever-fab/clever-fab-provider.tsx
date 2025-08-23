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
  initialize: (config?: Partial<CleverFABConfig>) => void;
  updateConfig: (config: Partial<CleverFABConfig>) => void;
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
    (configOverride?: Partial<CleverFABConfig>) => {
      storeInitialize(configOverride);
    },
    [storeInitialize]
  );

  useEffect(() => {
    // Only initialize if we have an API key
    if (config.geminiApiKey && config.geminiApiKey.trim() !== "") {
      initialize(config);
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
