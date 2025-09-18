import { useCallback } from 'react';
import { ApiResponse, Language } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const useApi = () => {
  const makeRequest = useCallback(async <T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> => {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      if (response.ok) {
        const data = await response.json();
        return { success: true, data };
      } else {
        const errorData = await response.json().catch(() => ({}));
        return { 
          success: false, 
          error: errorData.detail || `HTTP ${response.status}` 
        };
      }
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Request failed' 
      };
    }
  }, []);

  const getSupportedLanguages = useCallback(async (): Promise<Language[]> => {
    const response = await makeRequest<Record<string, string>>('/supported-languages');
    if (response.success && response.data) {
      return Object.entries(response.data).map(([code, name]) => ({ code, name }));
    }
    // Fallback languages
    return [
      { code: 'en', name: 'English' },
      { code: 'hi', name: 'Hindi' },
      { code: 'bn', name: 'Bengali' },
      { code: 'te', name: 'Telugu' },
      { code: 'mr', name: 'Marathi' },
      { code: 'ta', name: 'Tamil' },
      { code: 'gu', name: 'Gujarati' }
    ];
  }, [makeRequest]);

  const uploadDocument = useCallback(async (file: File) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch(`${API_BASE_URL}/upload-document`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        return { success: true, data };
      } else {
        const errorData = await response.json().catch(() => ({}));
        return { 
          success: false, 
          error: errorData.detail || `HTTP ${response.status}` 
        };
      }
    } catch (error) {
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Upload failed' 
      };
    }
  }, []);

  const simplifyDocument = useCallback(async (documentId: string) => {
    return makeRequest('/simplify', {
      method: 'POST',
      body: JSON.stringify({ document_id: documentId }),
    });
  }, [makeRequest]);

  const assessRisk = useCallback(async (documentId: string) => {
    return makeRequest('/assess-risk', {
      method: 'POST',
      body: JSON.stringify({ document_id: documentId }),
    });
  }, [makeRequest]);

  const chatWithDocument = useCallback(async (
    documentId: string, 
    question: string, 
    language: string
  ) => {
    return makeRequest('/chat', {
      method: 'POST',
      body: JSON.stringify({ 
        document_id: documentId, 
        question, 
        language 
      }),
    });
  }, [makeRequest]);

  const translateText = useCallback(async (text: string, targetLanguage: string) => {
    return makeRequest('/translate', {
      method: 'POST',
      body: JSON.stringify({ text, target_language: targetLanguage }),
    });
  }, [makeRequest]);

  return {
    getSupportedLanguages,
    uploadDocument,
    simplifyDocument,
    assessRisk,
    chatWithDocument,
    translateText,
  };
};