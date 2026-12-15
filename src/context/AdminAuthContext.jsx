import { createContext, useContext, useEffect, useState } from 'react';
import { getStoredJSON, setStoredJSON } from '../utils/helpers';
import { useToast } from './ToastContext';

const AdminAuthContext = createContext(null);
const ADMIN_SESSION_KEY = 'nexora_admin_session_v1';

// Demo admin credentials (frontend-only demonstration — not secure production authorization)
export const DEMO_ADMIN_CREDENTIALS = {
  email: 'admin@nexora.demo',
  passcode: 'NexoraAdmin2026'
};

export function AdminAuthProvider({ children }) {
  const [adminUser, setAdminUser] = useState(() => getStoredJSON(ADMIN_SESSION_KEY, null));
  const { showToast } = useToast();

  useEffect(() => {
    setStoredJSON(ADMIN_SESSION_KEY, adminUser);
  }, [adminUser]);

  const loginAdmin = ({ email, passcode }) => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanPass = String(passcode || '').trim();

    if (
      cleanEmail !== DEMO_ADMIN_CREDENTIALS.email ||
      cleanPass !== DEMO_ADMIN_CREDENTIALS.passcode
    ) {
      return {
        ok: false,
        error: 'Invalid demo admin credentials. Use the provided demo admin email and passcode.'
      };
    }

    const session = {
      id: 'admin-nexora',
      name: 'Nexora Collective Manager',
      email: DEMO_ADMIN_CREDENTIALS.email,
      role: 'Demo Store Admin',
      signedInAt: new Date().toISOString()
    };

    setAdminUser(session);
    showToast('Signed in to Nexora Collective Admin Portal (Demo).', 'success');
    return { ok: true, admin: session };
  };

  const logoutAdmin = () => {
    setAdminUser(null);
    showToast('Signed out of Admin Portal.', 'info');
  };

  return (
    <AdminAuthContext.Provider
      value={{
        adminUser,
        isAdminAuthenticated: Boolean(adminUser),
        loginAdmin,
        logoutAdmin
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) throw new Error('useAdminAuth must be used within AdminAuthProvider');
  return ctx;
}
