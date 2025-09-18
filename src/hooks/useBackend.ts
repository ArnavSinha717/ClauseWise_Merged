import { useState, useEffect, useCallback } from 'react';
import { BackendStatus } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const useBackend = () => {
  const [status, setStatus] = useState<BackendStatus>({
    connected: false,
    lastChecked: new Date()
  });
  const [isChecking, setIsChecking] = useState(false);

  const checkHealth = useCallback(async () => {
    setIsChecking(true);
    try {
      const response = await fetch(`${API_BASE_URL}/health`, { 
        method: 'GET',
        timeout: 10000 
      } as RequestInit);
      const connected = response.ok;
      setStatus({
        connected,
        lastChecked: new Date()
      });
      return connected;
    } catch (error) {
      setStatus({
        connected: false,
        lastChecked: new Date()
      });
      return false;
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
    const interval = setInterval(checkHealth, 30000); // Check every 30 seconds
    return () => clearInterval(interval);
  }, [checkHealth]);

  return { status, isChecking, checkHealth };
};