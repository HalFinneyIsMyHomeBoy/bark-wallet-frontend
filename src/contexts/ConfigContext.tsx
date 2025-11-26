import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AppConfig {
  apiUrl: string;
}

interface ConfigContextType {
  config: AppConfig;
  updateConfig: (newConfig: Partial<AppConfig>) => void;
  resetConfig: () => void;
}

const defaultConfig: AppConfig = {
  apiUrl: import.meta.env.VITE_API_URL || '',
};

const ConfigContext = createContext<ConfigContextType | undefined>(undefined);

const CONFIG_STORAGE_KEY = 'bark-wallet-config';

export function ConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<AppConfig>(() => {
    // Load from localStorage or use defaults
    try {
      const stored = localStorage.getItem(CONFIG_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          apiUrl: parsed.apiUrl || defaultConfig.apiUrl,
        };
      }
    } catch (err) {
      console.error('Failed to load config from localStorage:', err);
    }
    return defaultConfig;
  });

  const updateConfig = (newConfig: Partial<AppConfig>) => {
    setConfig((prev) => {
      const updated = { ...prev, ...newConfig };
      // Save to localStorage
      try {
        localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(updated));
      } catch (err) {
        console.error('Failed to save config to localStorage:', err);
      }
      return updated;
    });
  };

  const resetConfig = () => {
    setConfig(defaultConfig);
    try {
      localStorage.removeItem(CONFIG_STORAGE_KEY);
    } catch (err) {
      console.error('Failed to remove config from localStorage:', err);
    }
  };

  return (
    <ConfigContext.Provider value={{ config, updateConfig, resetConfig }}>
      {children}
    </ConfigContext.Provider>
  );
}

export function useConfig() {
  const context = useContext(ConfigContext);
  if (context === undefined) {
    throw new Error('useConfig must be used within a ConfigProvider');
  }
  return context;
}

