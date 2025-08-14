// src/lib/db.ts
import { Employee, AttendanceRecord, LeaveRequest, PayrollRecord } from '@/types';

class DatabaseService {
  private getItem<T>(key: string): T[] {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem(`hrms_${key}`);
    return data ? JSON.parse(data) : [];
  }

  private setItem<T>(key: string, data: T[]): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(`hrms_${key}`, JSON.stringify(data));
  }

  // Employee methods
  getEmployees(): Employee[] {
    return this.getItem<Employee>('employees');
  }

  addEmployee(employee: Employee): void {
    const employees = this.getEmployees();
    employees.push(employee);
    this.setItem('employees', employees);
  }

  updateEmployee(id: string, updatedEmployee: Employee): void {
    const employees = this.getEmployees();
    const index = employees.findIndex(emp => emp.id === id);
    if (index !== -1) {
      employees[index] = updatedEmployee;
      this.setItem('employees', employees);
    }
  }

  deleteEmployee(id: string): void {
    const employees = this.getEmployees();
    const filtered = employees.filter(emp => emp.id !== id);
    this.setItem('employees', filtered);
  }

  // Attendance methods
  getAttendanceRecords(): AttendanceRecord[] {
    return this.getItem<AttendanceRecord>('attendance');
  }

  addAttendanceRecord(record: AttendanceRecord): void {
    const records = this.getAttendanceRecords();
    records.push(record);
    this.setItem('attendance', records);
  }

  updateAttendanceRecord(id: string, updatedRecord: AttendanceRecord): void {
    const records = this.getAttendanceRecords();
    const index = records.findIndex(rec => rec.id === id);
    if (index !== -1) {
      records[index] = updatedRecord;
      this.setItem('attendance', records);
    }
  }

  // Leave methods
  getLeaveRequests(): LeaveRequest[] {
    return this.getItem<LeaveRequest>('leaves');
  }

  addLeaveRequest(leave: LeaveRequest): void {
    const leaves = this.getLeaveRequests();
    leaves.push(leave);
    this.setItem('leaves', leaves);
  }

  updateLeaveRequest(id: string, updatedLeave: LeaveRequest): void {
    const leaves = this.getLeaveRequests();
    const index = leaves.findIndex(leave => leave.id === id);
    if (index !== -1) {
      leaves[index] = updatedLeave;
      this.setItem('leaves', leaves);
    }
  }

  // Payroll methods
  getPayrollRecords(): PayrollRecord[] {
    return this.getItem<PayrollRecord>('payroll');
  }

  addPayrollRecord(record: PayrollRecord): void {
    const records = this.getPayrollRecords();
    records.push(record);
    this.setItem('payroll', records);
  }
}


export const db = new DatabaseService();

