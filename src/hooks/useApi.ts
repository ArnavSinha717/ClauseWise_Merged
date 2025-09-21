// src/hooks/useApi.ts
import { useCallback } from 'react';
import { ApiResponse, Language } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const BACKEND_SECRET = import.meta.env.VITE_BACKEND_SECRET;

export const useApi = () => {
  const makeRequest = useCallback(async <T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> => {
    try {
      const headers = new Headers(options.headers);
      
      // Add the secret header for all endpoints except '/health'
      if (endpoint !== '/health') {
        headers.set('x-backend-secret', BACKEND_SECRET as string);
      }
      
      // Set Content-Type for JSON bodies
      if (options.body && typeof options.body === 'string' && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers,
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
      
      // Explicitly add secret key header for the upload endpoint
      const headers = new Headers();
      headers.set('x-backend-secret', BACKEND_SECRET as string);

      const response = await fetch(`${API_BASE_URL}/upload-document`, {
        method: 'POST',
        headers,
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