import React, { createContext, useContext, useState, useEffect } from 'react';
import { AppContextType, Document, Language, AnalysisResult, ChatMessage } from '../types';
import { useApi } from '../hooks/useApi';

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [document, setDocument] = useState<Document | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [languages, setLanguages] = useState<Language[]>([]);
  const [analysisResults, setAnalysisResults] = useState<AnalysisResult>({});
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  const { getSupportedLanguages } = useApi();

  // Load supported languages on mount
  useEffect(() => {
    const loadLanguages = async () => {
      try {
        const langs = await getSupportedLanguages();
        setLanguages(langs);
      } catch (error) {
        console.error('Failed to load languages:', error);
      }
    };
    loadLanguages();
  }, [getSupportedLanguages]);

  const value: AppContextType = {
    document,
    setDocument,
    selectedLanguage,
    setSelectedLanguage,
    languages,
    analysisResults,
    setAnalysisResults,
    chatMessages,
    setChatMessages,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};