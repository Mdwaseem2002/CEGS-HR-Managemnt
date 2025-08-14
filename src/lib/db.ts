// src/lib/db.ts
import { Employee, PayslipData, SalaryStructure, User, Attendance, LeaveRequest } from '@/types';

// Mock data storage - in a real app, this would be replaced with actual database calls
let mockUsers: User[] = [
  {
    id: 'user1',
    email: 'admin@techcorp.com',
    name: 'Admin User',
    role: 'admin',
    createdAt: new Date().toISOString()
  },
  {
    id: 'emp1',
    email: 'john.doe@techcorp.com',
    name: 'John Doe',
    role: 'employee',
    createdAt: new Date().toISOString()
  }
];

let mockEmployees: Employee[] = [
  {
    id: 'emp1',
    employeeCode: 'TC001',
    name: 'John Doe',
    email: 'john.doe@techcorp.com',
    phone: '+91-9876543210',
    department: 'Engineering',
    designation: 'Software Developer',
    joiningDate: '2023-01-15',
    salary: 75000,
    status: 'active',
    bankDetails: {
      bankName: 'State Bank of India',
      accountNumber: '1234567890',
      ifscCode: 'SBIN0001234',
      accountHolderName: 'John Doe'
    },
    address: {
      street: '123 Tech Street',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560001',
      country: 'India'
    },
    personalDetails: {
      dateOfBirth: '1990-05-15',
      gender: 'male',
      maritalStatus: 'single',
      emergencyContact: {
        name: 'Jane Doe',
        relation: 'Sister',
        phone: '+91-9876543211'
      }
    }
  }
];

let mockSalaryStructures: SalaryStructure[] = [
  {
    id: 'sal1',
    employeeId: 'emp1',
    basicSalary: 45000,
    allowances: {
      houseRent: 18000,
      medical: 2000,
      transport: 3000,
      other: 1000
    },
    deductions: {
      taxPercentage: 10,
      pfPercentage: 12,
      insurance: 1500,
      other: 0
    },
    effectiveFrom: '2023-01-15',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
];

let mockPayslips: PayslipData[] = [];

let mockAttendance: Attendance[] = [];

let mockLeaveRequests: LeaveRequest[] = [];

// Database utility functions
export const db = {
  // User methods
  getUsers: (): User[] => mockUsers,
  getUserById: (id: string): User | undefined => mockUsers.find(u => u.id === id),
  getUserByEmail: (email: string): User | undefined => mockUsers.find(u => u.email === email),
  addUser: (user: User): void => {
    mockUsers.push(user);
  },
  updateUser: (id: string, updates: Partial<User>): boolean => {
    const index = mockUsers.findIndex(u => u.id === id);
    if (index !== -1) {
      mockUsers[index] = { ...mockUsers[index], ...updates };
      return true;
    }
    return false;
  },
  deleteUser: (id: string): boolean => {
    const index = mockUsers.findIndex(u => u.id === id);
    if (index !== -1) {
      mockUsers.splice(index, 1);
      return true;
    }
    return false;
  },

  // Employee methods
  getEmployees: (): Employee[] => mockEmployees,
  getEmployeeById: (id: string): Employee | undefined => mockEmployees.find(e => e.id === id),
  getEmployeeByCode: (code: string): Employee | undefined => mockEmployees.find(e => e.employeeCode === code),
  getEmployeeByEmail: (email: string): Employee | undefined => mockEmployees.find(e => e.email === email),
  addEmployee: (employee: Employee): void => {
    mockEmployees.push(employee);
  },
  updateEmployee: (id: string, updates: Partial<Employee>): boolean => {
    const index = mockEmployees.findIndex(e => e.id === id);
    if (index !== -1) {
      mockEmployees[index] = { ...mockEmployees[index], ...updates };
      return true;
    }
    return false;
  },
  deleteEmployee: (id: string): boolean => {
    const index = mockEmployees.findIndex(e => e.id === id);
    if (index !== -1) {
      mockEmployees.splice(index, 1);
      return true;
    }
    return false;
  },
  getEmployeesByDepartment: (department: string): Employee[] => 
    mockEmployees.filter(e => e.department === department),

  // Salary Structure methods
  getSalaryStructures: (): SalaryStructure[] => mockSalaryStructures,
  getEmployeeSalaryStructure: (employeeId: string): SalaryStructure | undefined => 
    mockSalaryStructures.find(s => s.employeeId === employeeId && s.isActive),
  addSalaryStructure: (structure: SalaryStructure): void => {
    // Deactivate existing structures for the employee
    mockSalaryStructures.forEach(s => {
      if (s.employeeId === structure.employeeId) {
        s.isActive = false;
      }
    });
    mockSalaryStructures.push(structure);
  },
  updateSalaryStructure: (id: string, updates: Partial<SalaryStructure>): boolean => {
    const index = mockSalaryStructures.findIndex(s => s.id === id);
    if (index !== -1) {
      mockSalaryStructures[index] = { 
        ...mockSalaryStructures[index], 
        ...updates,
        updatedAt: new Date().toISOString()
      };
      return true;
    }
    return false;
  },

  // Payslip methods
  getPayslips: (): PayslipData[] => mockPayslips,
  getPayslipById: (id: string): PayslipData | undefined => mockPayslips.find(p => p.id === id),
  getEmployeePayslips: (employeeId: string): PayslipData[] => 
    mockPayslips.filter(p => p.employeeId === employeeId),
  getPayslipByMonthYear: (employeeId: string, month: string, year: number): PayslipData | undefined =>
    mockPayslips.find(p => p.employeeId === employeeId && p.month === month && p.year === year),
  addPayslip: (payslip: PayslipData): void => {
    // Remove existing payslip for same month/year if exists
    const existingIndex = mockPayslips.findIndex(
      p => p.employeeId === payslip.employeeId && p.month === payslip.month && p.year === payslip.year
    );
    if (existingIndex !== -1) {
      mockPayslips.splice(existingIndex, 1);
    }
    mockPayslips.push(payslip);
  },
  deletePayslip: (id: string): boolean => {
    const index = mockPayslips.findIndex(p => p.id === id);
    if (index !== -1) {
      mockPayslips.splice(index, 1);
      return true;
    }
    return false;
  },

  // Attendance methods
  getAttendance: (): Attendance[] => mockAttendance,
  getEmployeeAttendance: (employeeId: string): Attendance[] => 
    mockAttendance.filter(a => a.employeeId === employeeId),
  getAttendanceByDate: (date: string): Attendance[] => 
    mockAttendance.filter(a => a.date === date),
  getEmployeeAttendanceByMonth: (employeeId: string, month: number, year: number): Attendance[] =>
    mockAttendance.filter(a => {
      const attendanceDate = new Date(a.date);
      return a.employeeId === employeeId && 
             attendanceDate.getMonth() === month && 
             attendanceDate.getFullYear() === year;
    }),
  addAttendance: (attendance: Attendance): void => {
    // Remove existing attendance for same employee and date if exists
    const existingIndex = mockAttendance.findIndex(
      a => a.employeeId === attendance.employeeId && a.date === attendance.date
    );
    if (existingIndex !== -1) {
      mockAttendance.splice(existingIndex, 1);
    }
    mockAttendance.push(attendance);
  },
  updateAttendance: (id: string, updates: Partial<Attendance>): boolean => {
    const index = mockAttendance.findIndex(a => a.id === id);
    if (index !== -1) {
      mockAttendance[index] = { ...mockAttendance[index], ...updates };
      return true;
    }
    return false;
  },

  // Leave Request methods
  getLeaveRequests: (): LeaveRequest[] => mockLeaveRequests,
  getEmployeeLeaveRequests: (employeeId: string): LeaveRequest[] => 
    mockLeaveRequests.filter(l => l.employeeId === employeeId),
  getPendingLeaveRequests: (): LeaveRequest[] => 
    mockLeaveRequests.filter(l => l.status === 'pending'),
  addLeaveRequest: (leaveRequest: LeaveRequest): void => {
    mockLeaveRequests.push(leaveRequest);
  },
  updateLeaveRequest: (id: string, updates: Partial<LeaveRequest>): boolean => {
    const index = mockLeaveRequests.findIndex(l => l.id === id);
    if (index !== -1) {
      mockLeaveRequests[index] = { ...mockLeaveRequests[index], ...updates };
      return true;
    }
    return false;
  },
  deleteLeaveRequest: (id: string): boolean => {
    const index = mockLeaveRequests.findIndex(l => l.id === id);
    if (index !== -1) {
      mockLeaveRequests.splice(index, 1);
      return true;
    }
    return false;
  },

  // Utility methods
  generateNextEmployeeCode: (): string => {
    const currentCodes = mockEmployees.map(e => e.employeeCode);
    const maxNumber = Math.max(...currentCodes.map(code => {
      const match = code.match(/TC(\d+)/);
      return match ? parseInt(match[1]) : 0;
    }));
    return `TC${String(maxNumber + 1).padStart(3, '0')}`;
  },

  generateId: (prefix: string = ''): string => {
    return `${prefix}${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  },

  // Reset methods (for testing/demo purposes)
  resetData: (): void => {
    mockUsers = [];
    mockEmployees = [];
    mockSalaryStructures = [];
    mockPayslips = [];
    mockAttendance = [];
    mockLeaveRequests = [];
  },

  // Statistics methods
  getStats: () => ({
    totalEmployees: mockEmployees.length,
    activeEmployees: mockEmployees.filter(e => e.status === 'active').length,
    totalPayslips: mockPayslips.length,
    pendingLeaves: mockLeaveRequests.filter(l => l.status === 'pending').length
  })
};

export default db;