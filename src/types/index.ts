// src/types/index.ts

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'hr' | 'employee';
  createdAt: string;
}

export interface BankDetails {
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  accountHolderName: string;
}

export interface Employee {
  id: string;
  employeeCode: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  joiningDate: string;
  salary: number;
  status: 'active' | 'inactive';
  bankDetails?: BankDetails;
  address?: {
    street: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  personalDetails?: {
    dateOfBirth: string;
    gender: 'male' | 'female' | 'other';
    maritalStatus: 'single' | 'married' | 'divorced' | 'widowed';
    emergencyContact: {
      name: string;
      relation: string;
      phone: string;
    };
  };
  documents?: {
    panCard?: string;
    aadharCard?: string;
    passport?: string;
    drivingLicense?: string;
  };
}

export interface SalaryStructure {
  id: string;
  employeeId: string;
  basicSalary: number;
  allowances: {
    houseRent: number;
    medical: number;
    transport: number;
    other: number;
  };
  deductions: {
    taxPercentage: number;
    pfPercentage: number;
    insurance: number;
    other: number;
  };
  effectiveFrom: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PayslipEarnings {
  basicSalary: number;
  houseRentAllowance: number;
  medicalAllowance: number;
  transportAllowance: number;
  otherAllowance: number;
}

export interface PayslipDeductions {
  tax: number;
  providentFund: number;
  insurance: number;
  other: number;
}

export interface PayslipData {
  id: string;
  employeeId: string;
  employeeName: string;
  employeeCode: string;
  designation: string;
  department: string;
  month: string;
  year: number;
  workingDays: number;
  presentDays: number;
  earnings: PayslipEarnings;
  grossSalary: number;
  deductions: PayslipDeductions;
  totalDeductions: number;
  netSalary: number;
  generatedAt: string;
  bankDetails?: BankDetails;
}

export interface Attendance {
  id: string;
  employeeId: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: 'present' | 'absent' | 'half-day' | 'late' | 'holiday' | 'leave';
  workingHours?: number;
  overtime?: number;
  notes?: string;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  type: 'sick' | 'casual' | 'annual' | 'maternity' | 'paternity' | 'unpaid';
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  appliedDate: string;
  approvedBy?: string;
  approvedDate?: string;
  rejectionReason?: string;
  documents?: string[];
}

export interface Department {
  id: string;
  name: string;
  description: string;
  headOfDepartment?: string;
  budget?: number;
  employeeCount: number;
  isActive: boolean;
  createdAt: string;
}

export interface Designation {
  id: string;
  title: string;
  department: string;
  level: 'junior' | 'mid' | 'senior' | 'lead' | 'manager' | 'director';
  description: string;
  requiredSkills: string[];
  salaryRange: {
    min: number;
    max: number;
  };
  isActive: boolean;
  createdAt: string;
}

export interface HolidayCalendar {
  id: string;
  name: string;
  date: string;
  type: 'national' | 'regional' | 'company' | 'optional';
  description?: string;
  isActive: boolean;
  year: number;
}

export interface CompanySettings {
  companyName: string;
  address: {
    street: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  contactDetails: {
    phone: string;
    email: string;
    website?: string;
  };
  taxDetails: {
    panNumber: string;
    tanNumber: string;
    gstNumber?: string;
  };
  payrollSettings: {
    salaryDay: number; // Day of month when salary is paid
    workingDaysPerMonth: number;
    overtimeRate: number; // Multiplier for overtime pay
    pfRate: number; // PF percentage
    taxSettings: {
      basicExemptionLimit: number;
      standardDeduction: number;
    };
  };
  leaveSettings: {
    casualLeaves: number;
    sickLeaves: number;
    annualLeaves: number;
    carryForwardLimit: number;
  };
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Form types
export interface EmployeeFormData {
  employeeCode: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  joiningDate: string;
  salary: number;
  bankDetails: BankDetails;
  address: {
    street: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  personalDetails: {
    dateOfBirth: string;
    gender: 'male' | 'female' | 'other';
    maritalStatus: 'single' | 'married' | 'divorced' | 'widowed';
    emergencyContact: {
      name: string;
      relation: string;
      phone: string;
    };
  };
}

export interface SalaryStructureFormData {
  basicSalary: number;
  allowances: {
    houseRent: number;
    medical: number;
    transport: number;
    other: number;
  };
  deductions: {
    taxPercentage: number;
    pfPercentage: number;
    insurance: number;
    other: number;
  };
  effectiveFrom: string;
}

// Dashboard types
export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  totalDepartments: number;
  pendingLeaves: number;
  todayAttendance: {
    present: number;
    absent: number;
    late: number;
  };
  monthlyPayroll: number;
  upcomingHolidays: HolidayCalendar[];
}

export interface EmployeeDashboardStats {
  attendance: {
    thisMonth: {
      present: number;
      absent: number;
      late: number;
      total: number;
    };
    thisYear: {
      present: number;
      absent: number;
      late: number;
      total: number;
    };
  };
  leaves: {
    available: {
      casual: number;
      sick: number;
      annual: number;
    };
    used: {
      casual: number;
      sick: number;
      annual: number;
    };
    pending: number;
  };
  payroll: {
    currentSalary: number;
    lastPayslip?: PayslipData;
    ytdEarnings: number;
    ytdDeductions: number;
  };
  upcomingHolidays: HolidayCalendar[];
}