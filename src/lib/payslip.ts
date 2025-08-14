// src/lib/payslip.ts
import { PayslipData, Employee, SalaryStructure } from '@/types';
import { db } from './db';

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
};

export const getAvailableMonths = (): { month: string; year: number }[] => {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const result: { month: string; year: number }[] = [];
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();

  // Generate last 24 months including current month
  for (let i = 0; i < 24; i++) {
    const date = new Date(currentYear, currentMonth - i, 1);
    result.push({
      month: months[date.getMonth()],
      year: date.getFullYear()
    });
  }

  return result;
};

const calculateTax = (grossSalary: number, taxPercentage: number): number => {
  return Math.round(grossSalary * taxPercentage / 100);
};

const calculatePF = (basicSalary: number, pfPercentage: number): number => {
  return Math.round(basicSalary * pfPercentage / 100);
};

const getWorkingDays = (month: string, year: number): { total: number; present: number } => {
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  
  const monthIndex = monthNames.indexOf(month);
  if (monthIndex === -1) return { total: 30, present: 30 };

  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  let workingDays = 0;

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(year, monthIndex, day);
    const dayOfWeek = date.getDay();
    // Exclude Sundays (0) and Saturdays (6) - adjust based on your company policy
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      workingDays++;
    }
  }

  // For simplicity, assume full attendance. In real app, this would come from attendance data
  return { total: workingDays, present: workingDays };
};

export const PayslipGenerator = {
  generatePayslip: (employeeId: string, month: string, year: number): PayslipData | null => {
    const employee = db.getEmployees().find(e => e.id === employeeId);
    const salaryStructure = db.getEmployeeSalaryStructure(employeeId);

    if (!employee || !salaryStructure) {
      return null;
    }

    const workingDays = getWorkingDays(month, year);
    const attendanceRatio = workingDays.present / workingDays.total;

    // Calculate earnings (pro-rated based on attendance)
    const basicSalary = Math.round(salaryStructure.basicSalary * attendanceRatio);
    const houseRentAllowance = Math.round(salaryStructure.allowances.houseRent * attendanceRatio);
    const medicalAllowance = Math.round(salaryStructure.allowances.medical * attendanceRatio);
    const transportAllowance = Math.round(salaryStructure.allowances.transport * attendanceRatio);
    const otherAllowance = Math.round(salaryStructure.allowances.other * attendanceRatio);

    const grossSalary = basicSalary + houseRentAllowance + medicalAllowance + transportAllowance + otherAllowance;

    // Calculate deductions
    const tax = calculateTax(grossSalary, salaryStructure.deductions.taxPercentage);
    const providentFund = calculatePF(basicSalary, salaryStructure.deductions.pfPercentage);
    const insurance = Math.round(salaryStructure.deductions.insurance * attendanceRatio);
    const otherDeductions = Math.round(salaryStructure.deductions.other * attendanceRatio);

    const totalDeductions = tax + providentFund + insurance + otherDeductions;
    const netSalary = grossSalary - totalDeductions;

    const payslip: PayslipData = {
      id: `payslip_${employeeId}_${month}_${year}`,
      employeeId,
      employeeName: employee.name,
      employeeCode: employee.employeeCode,
      designation: employee.designation,
      department: employee.department,
      month,
      year,
      workingDays: workingDays.total,
      presentDays: workingDays.present,
      earnings: {
        basicSalary,
        houseRentAllowance,
        medicalAllowance,
        transportAllowance,
        otherAllowance
      },
      grossSalary,
      deductions: {
        tax,
        providentFund,
        insurance,
        other: otherDeductions
      },
      totalDeductions,
      netSalary,
      generatedAt: new Date().toISOString(),
      bankDetails: employee.bankDetails
    };

    return payslip;
  },

  downloadPayslip: (payslip: PayslipData): void => {
    // Generate HTML content for the payslip
    const htmlContent = generatePayslipHTML(payslip);
    
    // Create a blob with the HTML content
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    
    // Create a temporary link and trigger download
    const link = document.createElement('a');
    link.href = url;
    link.download = `Payslip_${payslip.employeeName}_${payslip.month}_${payslip.year}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up the URL object
    URL.revokeObjectURL(url);
  }
};

const generatePayslipHTML = (payslip: PayslipData): string => {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Payslip - ${payslip.employeeName} - ${payslip.month} ${payslip.year}</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #f5f5f5;
            color: #333;
        }
        .payslip-container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            border-radius: 8px;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
            color: #f0c814;
            padding: 20px;
            text-align: center;
        }
        .company-name {
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 5px;
        }
        .payslip-title {
            font-size: 18px;
            opacity: 0.9;
        }
        .employee-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            padding: 20px;
            background: #f8f9fa;
            border-bottom: 2px solid #e9ecef;
        }
        .info-section {
            display: flex;
            flex-direction: column;
            gap: 8px;
        }
        .info-row {
            display: flex;
            justify-content: space-between;
            padding: 4px 0;
        }
        .info-label {
            font-weight: 600;
            color: #495057;
        }
        .info-value {
            color: #212529;
        }
        .salary-details {
            display: grid;
            grid-template-columns: 1fr 1fr 1fr;
            gap: 0;
        }
        .earnings, .deductions, .summary {
            padding: 20px;
        }
        .earnings {
            border-right: 1px solid #e9ecef;
        }
        .deductions {
            border-right: 1px solid #e9ecef;
        }
        .section-title {
            font-size: 16px;
            font-weight: bold;
            margin-bottom: 15px;
            text-align: center;
            padding-bottom: 8px;
            border-bottom: 2px solid;
        }
        .earnings .section-title {
            color: #28a745;
            border-bottom-color: #28a745;
        }
        .deductions .section-title {
            color: #dc3545;
            border-bottom-color: #dc3545;
        }
        .summary .section-title {
            color: #f0c814;
            border-bottom-color: #f0c814;
        }
        .amount-row {
            display: flex;
            justify-content: space-between;
            padding: 6px 0;
            border-bottom: 1px solid #f8f9fa;
        }
        .amount-row:last-child {
            border-bottom: none;
        }
        .amount-label {
            color: #495057;
        }
        .amount-value {
            font-weight: 600;
        }
        .earnings .amount-value {
            color: #28a745;
        }
        .deductions .amount-value {
            color: #dc3545;
        }
        .total-row {
            margin-top: 10px;
            padding-top: 10px;
            border-top: 2px solid #dee2e6;
            font-weight: bold;
        }
        .net-salary {
            background: linear-gradient(135deg, #f0c814 0%, #daa520 100%);
            color: white;
            padding: 15px 20px;
            text-align: center;
            font-size: 18px;
            font-weight: bold;
        }
        .footer {
            padding: 20px;
            text-align: center;
            background: #f8f9fa;
            color: #6c757d;
            font-size: 12px;
            border-top: 1px solid #e9ecef;
        }
        @media print {
            body { background: white; }
            .payslip-container { box-shadow: none; }
        }
    </style>
</head>
<body>
    <div class="payslip-container">
        <div class="header">
            <div class="company-name">TechCorp Solutions</div>
            <div class="payslip-title">Salary Slip for ${payslip.month} ${payslip.year}</div>
        </div>

        <div class="employee-info">
            <div class="info-section">
                <div class="info-row">
                    <span class="info-label">Employee Name:</span>
                    <span class="info-value">${payslip.employeeName}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Employee Code:</span>
                    <span class="info-value">${payslip.employeeCode}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Designation:</span>
                    <span class="info-value">${payslip.designation}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Department:</span>
                    <span class="info-value">${payslip.department}</span>
                </div>
            </div>
            <div class="info-section">
                <div class="info-row">
                    <span class="info-label">Pay Period:</span>
                    <span class="info-value">${payslip.month} ${payslip.year}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Working Days:</span>
                    <span class="info-value">${payslip.workingDays}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Present Days:</span>
                    <span class="info-value">${payslip.presentDays}</span>
                </div>
                <div class="info-row">
                    <span class="info-label">Generated On:</span>
                    <span class="info-value">${new Date(payslip.generatedAt).toLocaleDateString('en-IN')}</span>
                </div>
            </div>
        </div>

        <div class="salary-details">
            <div class="earnings">
                <div class="section-title">EARNINGS</div>
                <div class="amount-row">
                    <span class="amount-label">Basic Salary</span>
                    <span class="amount-value">${formatCurrency(payslip.earnings.basicSalary)}</span>
                </div>
                <div class="amount-row">
                    <span class="amount-label">House Rent Allowance</span>
                    <span class="amount-value">${formatCurrency(payslip.earnings.houseRentAllowance)}</span>
                </div>
                <div class="amount-row">
                    <span class="amount-label">Medical Allowance</span>
                    <span class="amount-value">${formatCurrency(payslip.earnings.medicalAllowance)}</span>
                </div>
                <div class="amount-row">
                    <span class="amount-label">Transport Allowance</span>
                    <span class="amount-value">${formatCurrency(payslip.earnings.transportAllowance)}</span>
                </div>
                ${payslip.earnings.otherAllowance > 0 ? `
                <div class="amount-row">
                    <span class="amount-label">Other Allowance</span>
                    <span class="amount-value">${formatCurrency(payslip.earnings.otherAllowance)}</span>
                </div>
                ` : ''}
                <div class="amount-row total-row">
                    <span class="amount-label">Total Earnings</span>
                    <span class="amount-value">${formatCurrency(payslip.grossSalary)}</span>
                </div>
            </div>

            <div class="deductions">
                <div class="section-title">DEDUCTIONS</div>
                <div class="amount-row">
                    <span class="amount-label">Income Tax</span>
                    <span class="amount-value">${formatCurrency(payslip.deductions.tax)}</span>
                </div>
                <div class="amount-row">
                    <span class="amount-label">Provident Fund</span>
                    <span class="amount-value">${formatCurrency(payslip.deductions.providentFund)}</span>
                </div>
                <div class="amount-row">
                    <span class="amount-label">Insurance</span>
                    <span class="amount-value">${formatCurrency(payslip.deductions.insurance)}</span>
                </div>
                ${payslip.deductions.other > 0 ? `
                <div class="amount-row">
                    <span class="amount-label">Other Deductions</span>
                    <span class="amount-value">${formatCurrency(payslip.deductions.other)}</span>
                </div>
                ` : ''}
                <div class="amount-row total-row">
                    <span class="amount-label">Total Deductions</span>
                    <span class="amount-value">${formatCurrency(payslip.totalDeductions)}</span>
                </div>
            </div>

            <div class="summary">
                <div class="section-title">SUMMARY</div>
                <div class="amount-row">
                    <span class="amount-label">Gross Salary</span>
                    <span class="amount-value" style="color: #28a745;">${formatCurrency(payslip.grossSalary)}</span>
                </div>
                <div class="amount-row">
                    <span class="amount-label">Total Deductions</span>
                    <span class="amount-value" style="color: #dc3545;">${formatCurrency(payslip.totalDeductions)}</span>
                </div>
                <div class="amount-row total-row">
                    <span class="amount-label">Net Salary</span>
                    <span class="amount-value" style="color: #f0c814;">${formatCurrency(payslip.netSalary)}</span>
                </div>
                ${payslip.bankDetails ? `
                <div style="margin-top: 20px; padding-top: 15px; border-top: 1px solid #dee2e6;">
                    <div style="font-size: 12px; color: #6c757d; margin-bottom: 8px;">Bank Details:</div>
                    <div style="font-size: 11px; color: #495057;">
                        <div>A/C: ${payslip.bankDetails.accountNumber}</div>
                        <div>Bank: ${payslip.bankDetails.bankName}</div>
                        <div>IFSC: ${payslip.bankDetails.ifscCode}</div>
                    </div>
                </div>
                ` : ''}
            </div>
        </div>

        <div class="net-salary">
            Net Pay: ${formatCurrency(payslip.netSalary)}
        </div>

        <div class="footer">
            <p>This is a system generated payslip and does not require a signature.</p>
            <p>For any queries, please contact HR Department.</p>
        </div>
    </div>
</body>
</html>
  `.trim();
};

export default PayslipGenerator;