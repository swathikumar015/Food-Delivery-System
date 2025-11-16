import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiAdminLogin } from '@/lib/api';

interface AdminUser { id: string; name: string; email: string }

interface AdminContextType {
  admin: AdminUser | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [admin, setAdmin] = useState<AdminUser | null>(null);

  useEffect(() => {
    const s = localStorage.getItem('admin');
    if (s) setAdmin(JSON.parse(s));
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const data = await apiAdminLogin(email, password);
      const a: AdminUser = { id: String(data.id), name: data.name, email: data.email };
      setAdmin(a);
      localStorage.setItem('admin', JSON.stringify(a));
      return true;
    } catch {
      return false;
    }
  };

  const logout = () => {
    setAdmin(null);
    localStorage.removeItem('admin');
  };

  return (
    <AdminContext.Provider value={{ admin, login, logout, isAuthenticated: !!admin }}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within an AdminProvider');
  return ctx;
};
