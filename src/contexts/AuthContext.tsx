'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthService } from '@/lib/auth';
import { LoginCredentials } from '@/types/salary';

interface AuthContextType {
  isAuthenticated: boolean;
  userInfo: { nickname: string; store_id: number; role: string } | null;
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userInfo, setUserInfo] = useState<{ nickname: string; store_id: number; role: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already authenticated on mount
    const authenticated = AuthService.isAuthenticated();
    const info = AuthService.getUserInfo();
    
    setIsAuthenticated(authenticated);
    setUserInfo(info);
    setLoading(false);
  }, []);

  const login = async (credentials: LoginCredentials) => {
    try {
      const authResponse = await AuthService.login(credentials);
      setIsAuthenticated(true);
      setUserInfo({
        nickname: authResponse.nickname,
        store_id: authResponse.store_id,
        role: authResponse.role,
      });
    } catch (error) {
      throw error; // Re-throw to handle in component
    }
  };

  const logout = () => {
    AuthService.logout();
    setIsAuthenticated(false);
    setUserInfo(null);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, userInfo, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
