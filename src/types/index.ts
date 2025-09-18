export interface Document {
  id: string;
  name: string;
  uploadedAt: Date;
  status: 'processing' | 'ready' | 'error';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: string[];
}

export interface Language {
  code: string;
  name: string;
}

export interface BackendStatus {
  connected: boolean;
  lastChecked: Date;
}

export interface AnalysisResult {
  simplified?: string;
  riskAssessment?: string;
  translated?: string;
}

export interface VoiceState {
  isRecording: boolean;
  isSupported: boolean;
  transcript: string;
  error?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface AppContextType {
  document: Document | null;
  setDocument: (doc: Document | null) => void;
  selectedLanguage: string;
  setSelectedLanguage: (lang: string) => void;
  languages: Language[];
  analysisResults: AnalysisResult;
  setAnalysisResults: (results: AnalysisResult) => void;
  chatMessages: ChatMessage[];
  setChatMessages: (messages: ChatMessage[]) => void;
}