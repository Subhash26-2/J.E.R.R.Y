export interface NewsArticle {
  source: string;
  title: string;
  summary: string;
  link: string;
}

export interface LocationData {
  lat: number;
  lon: number;
  city: string;
  country: string;
  locationName: string;
  tempC: number;
  tempF: number;
  condition: string;
  windSpeed: number;
  localArticles?: NewsArticle[];
}

export type PersonaType = 'JARVIS' | 'TACTICAL' | 'SOCRATIC' | 'CYBERPUNK';

export interface MemorySlot {
  id: string;
  key: string;
  value: string;
  category: 'PREFERENCE' | 'DIRECTIVE' | 'PROFILE' | 'FACT';
  updatedAt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'jerry';
  text: string;
  timestamp: string;
  articles?: NewsArticle[];
  confidenceScore?: number;
  imageUrl?: string;
  reasoningSteps?: string[];
  persona?: PersonaType;
  actionTriggered?: {
    worldMonitor?: boolean;
    financeMonitor?: boolean;
    topicSearch?: string;
  };
}

export interface SystemInfo {
  status: string;
  system: string;
  nodeVersion: string;
  platform: string;
  uptime: number;
  arcReactor: {
    powerOutput: string;
    coreTemp: string;
    frequency: string;
    status: string;
  };
  mcpTools: Array<{
    name: string;
    description: string;
  }>;
}

export type MonitorType = 'none' | 'world' | 'finance' | 'memory';
export type ThemeType = 'cyan' | 'emerald' | 'crimson' | 'violet';
export type CoreState = 'STABLE' | 'OVERDRIVE' | 'STEALTH' | 'CHARGING';
