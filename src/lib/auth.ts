// src/lib/auth.ts
import { User } from '@/types';

// Mock authentication - in a real app, this would use JWT tokens, sessions, etc.
let currentUser: User | null = null;

export const auth = {
  login: (email: string, password: string): Promise<{ success: boolean; user?: User; error?: string }> => {
    return new Promise((resolve) => {
      // Mock login logic - in real app, this would validate against database
      setTimeout(() => {
        // Demo credentials
        const demoUsers: { [key: string]: User } = {
          'admin@techcorp.com': {
            id: 'user1',
            email: 'admin@techcorp.com',
            name: 'Admin User',
            role: 'admin',
            createdAt: new Date().toISOString()
          },
          'hr@techcorp.com': {
            id: 'hr1',
            email: 'hr@techcorp.com',
            name: 'HR Manager',
            role: 'hr',
            createdAt: new Date().toISOString()
          },
          'john.doe@techcorp.com': {
            id: 'emp1',
            email: 'john.doe@techcorp.com',
            name: 'John Doe',
            role: 'employee',
            createdAt: new Date().toISOString()
          }
        };

        const user = demoUsers[email];
        if (user && (password === 'password' || password === 'admin123')) {
          currentUser = user;
          // Store in localStorage for persistence
          if (typeof window !== 'undefined') {
            localStorage.setItem('currentUser', JSON.stringify(user));
          }
          resolve({ success: true, user });
        } else {
          resolve({ success: false, error: 'Invalid email or password' });
        }
      }, 1000); // Simulate API delay
    });
  },

  logout: (): void => {
    currentUser = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('currentUser');
    }
  },

  getCurrentUser: (): User | null => {
    if (!currentUser && typeof window !== 'undefined') {
      // Try to restore from localStorage
      const stored = localStorage.getItem('currentUser');
      if (stored) {
        try {
          currentUser = JSON.parse(stored);
        } catch (e) {
          console.error('Failed to parse stored user:', e);
          localStorage.removeItem('currentUser');
        }
      }
    }
    return currentUser;
  },

  isAuthenticated: (): boolean => {
    return auth.getCurrentUser() !== null;
  },

  hasRole: (role: string): boolean => {
    const user = auth.getCurrentUser();
    return user?.role === role;
  },

  hasAnyRole: (roles: string[]): boolean => {
    const user = auth.getCurrentUser();
    return user ? roles.includes(user.role) : false;
  },

  isAdmin: (): boolean => {
    return auth.hasRole('admin');
  },

  isHR: (): boolean => {
    return auth.hasRole('hr');
  },

  isEmployee: (): boolean => {
    return auth.hasRole('employee');
  },

  canAccessAdminRoutes: (): boolean => {
    return auth.hasAnyRole(['admin', 'hr']);
  },

  register: (userData: Omit<User, 'id' | 'createdAt'>): Promise<{ success: boolean; user?: User; error?: string }> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Mock registration logic
        const newUser: User = {
          id: `user_${Date.now()}`,
          ...userData,
          createdAt: new Date().toISOString()
        };

        // In real app, would save to database
        currentUser = newUser;
        if (typeof window !== 'undefined') {
          localStorage.setItem('currentUser', JSON.stringify(newUser));
        }

        resolve({ success: true, user: newUser });
      }, 1000);
    });
  },

  changePassword: (currentPassword: string, newPassword: string): Promise<{ success: boolean; error?: string }> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Mock password change logic
        if (currentPassword === 'password' || currentPassword === 'admin123') {
          resolve({ success: true });
        } else {
          resolve({ success: false, error: 'Current password is incorrect' });
        }
      }, 1000);
    });
  },

  updateProfile: (updates: Partial<User>): Promise<{ success: boolean; user?: User; error?: string }> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (currentUser) {
          currentUser = { ...currentUser, ...updates };
          if (typeof window !== 'undefined') {
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
          }
          resolve({ success: true, user: currentUser });
        } else {
          resolve({ success: false, error: 'No user logged in' });
        }
      }, 1000);
    });
  },

  // Token-based methods (for API integration)
  getToken: (): string | null => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('authToken');
    }
    return null;
  },

  setToken: (token: string): void => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('authToken', token);
    }
  },

  removeToken: (): void => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('authToken');
    }
  },

  // Utility methods
  getUserInitials: (): string => {
    const user = auth.getCurrentUser();
    if (!user) return '';
    
    const names = user.name.split(' ');
    if (names.length >= 2) {
      return `${names[0][0]}${names[1][0]}`.toUpperCase();
    }
    return user.name[0]?.toUpperCase() || '';
  },

  getUserDisplayName: (): string => {
    const user = auth.getCurrentUser();
    return user?.name || 'Guest';
  },

  getUserRole: (): string => {
    const user = auth.getCurrentUser();
    return user?.role || 'guest';
  },

  getUserRoleDisplayName: (): string => {
    const role = auth.getUserRole();
    switch (role) {
      case 'admin':
        return 'Administrator';
      case 'hr':
        return 'HR Manager';
      case 'employee':
        return 'Employee';
      default:
        return 'Guest';
    }
  }
};

export default auth;