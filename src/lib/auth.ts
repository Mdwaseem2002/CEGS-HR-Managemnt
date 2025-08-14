// src/lib/auth.ts
export interface AuthUser {
  id: string;
  username: string;
  role: 'admin' | 'employee';
  name?: string;
}

class AuthService {
  private currentUser: AuthUser | null = null;

  login(username: string, password: string): AuthUser | null {
    // Admin login
    if (username === 'admin@hrms.com' && password === 'admin123') {
      this.currentUser = {
        id: 'admin',
        username: 'admin@hrms.com',
        role: 'admin'
      };
      if (typeof window !== 'undefined') {
        localStorage.setItem('hrms_auth', JSON.stringify(this.currentUser));
      }
      return this.currentUser;
    }

    // Employee login
    if (typeof window !== 'undefined') {
      const employees = JSON.parse(localStorage.getItem('hrms_employees') || '[]');
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const employee = employees.find((emp: any) => 
        emp.username === username && emp.password === password
      );
      
      if (employee) {
        this.currentUser = {
          id: employee.id,
          username: employee.username,
          role: 'employee',
          name: employee.name
        };
        localStorage.setItem('hrms_auth', JSON.stringify(this.currentUser));
        return this.currentUser;
      }
    }

    return null;
  }

  getCurrentUser(): AuthUser | null {
    if (this.currentUser) return this.currentUser;
    
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('hrms_auth');
      if (stored) {
        this.currentUser = JSON.parse(stored);
        return this.currentUser;
      }
    }
    
    return null;
  }

  logout(): void {
    this.currentUser = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('hrms_auth');
    }
  }

  isAuthenticated(): boolean {
    return this.getCurrentUser() !== null;
  }

  isAdmin(): boolean {
    const user = this.getCurrentUser();
    return user?.role === 'admin';
  }
}

export const auth = new AuthService();