import { SalaryReport, Employee, DayData } from '@/types/salary';

export class SalaryService {
  private static salaryData: SalaryReport | null = null;

  static async loadSalaryData(): Promise<SalaryReport> {
    if (this.salaryData) {
      return this.salaryData;
    }

    try {
      const response = await fetch('/data/salary_report.json');
      if (!response.ok) {
        throw new Error('Failed to load salary report');
      }
      
      this.salaryData = await response.json() as SalaryReport;
      return this.salaryData;
    } catch (error) {
      throw new Error('Error loading salary data: ' + (error as Error).message);
    }
  }

  static async getEmployees(): Promise<Employee[]> {
    const data = await this.loadSalaryData();
    return data.employees;
  }

  static async getEmployeeById(employeeId: number): Promise<Employee | null> {
    const employees = await this.getEmployees();
    return employees.find(emp => emp.employee_id === employeeId) || null;
  }

  static async getEmployeeShifts(employeeId: number): Promise<(DayData & { employee_id: number; employee_name: string })[]> {
    const employee = await this.getEmployeeById(employeeId);
    if (!employee) return [];

    const shifts: (DayData & { employee_id: number; employee_name: string })[] = [];
    Object.values(employee.weeks).forEach(week => {
      week.days.forEach(day => {
        shifts.push({
          ...day,
          employee_id: employee.employee_id,
          employee_name: employee.employee_name
        });
      });
    });

    return shifts.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  static calculateTotalSalary(shifts: DayData[], type: 'planning' | 'pointage' = 'pointage'): {
    beforeCharge: number;
    afterCharge: number;
    totalHours: number;
  } {
    let beforeCharge = 0;
    let afterCharge = 0;
    let totalMinutes = 0;

    shifts.forEach(shift => {
      if (type === 'planning') {
        beforeCharge += shift.planning_salary_breakdown.salaire_avant_charge;
        afterCharge += shift.planning_salary_breakdown.salaire_apres_charge;
      } else {
        beforeCharge += shift.pointage_salary_breakdown.salaire_avant_charge;
        afterCharge += shift.pointage_salary_breakdown.salaire_apres_charge;
      }
      totalMinutes += shift.hours.tracked_minutes;
    });

    return {
      beforeCharge,
      afterCharge,
      totalHours: totalMinutes / 60,
    };
  }

  static formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
    }).format(amount);
  }

  static formatHours(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h${mins.toString().padStart(2, '0')}`;
  }

  static async getReportInfo() {
    const data = await this.loadSalaryData();
    return data.report_info;
  }

  static async searchEmployees(query: string): Promise<Employee[]> {
    const employees = await this.getEmployees();
    const lowerQuery = query.toLowerCase();
    
    return employees.filter(emp => 
      emp.employee_name.toLowerCase().includes(lowerQuery) ||
      emp.employee_id.toString().includes(query)
    );
  }

  static async getAnomalies(): Promise<{
    underTracked: (DayData & { employee_id: number; employee_name: string })[];
    overTracked: (DayData & { employee_id: number; employee_name: string })[];
  }> {
    const employees = await this.getEmployees();
    const underTracked: (DayData & { employee_id: number; employee_name: string })[] = [];
    const overTracked: (DayData & { employee_id: number; employee_name: string })[] = [];
    
    // Get today's date at midnight for comparison
    const today = new Date();
    today.setHours(23, 59, 59, 999); // End of today

    employees.forEach(employee => {
      Object.values(employee.weeks).forEach(week => {
        week.days.forEach(day => {
          const dayDate = new Date(day.date);
          
          // Skip future dates
          if (dayDate > today) {
            return;
          }
          
          const trackedMinutes = day.hours.tracked_minutes;
          const expectedMinutes = day.hours.expected_with_pause_minutes;
          
          // Skip days with no tracked or expected hours
          if (trackedMinutes === 0 && expectedMinutes === 0) {
            return;
          }

          const dayWithEmployee = {
            ...day,
            employee_id: employee.employee_id,
            employee_name: employee.employee_name
          };

          if (trackedMinutes < expectedMinutes) {
            underTracked.push(dayWithEmployee);
          } else if (trackedMinutes > expectedMinutes) {
            overTracked.push(dayWithEmployee);
          }
        });
      });
    });

    // Sort by date in reverse chronological order (most recent first)
    const sortByDateDesc = (a: DayData, b: DayData) => new Date(b.date).getTime() - new Date(a.date).getTime();
    
    return {
      underTracked: underTracked.sort(sortByDateDesc),
      overTracked: overTracked.sort(sortByDateDesc)
    };
  }
}
