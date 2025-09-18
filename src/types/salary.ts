export interface SalaryBreakdown {
  base: number;
  sunday_aug: number;
  night_aug: number;
  total: number;
  salaire_avant_charge: number;
  salaire_apres_charge: number;
}

export interface Hours {
  tracked: string;
  expected_with_pause: string;
  expected_without_pause: string;
  tracked_minutes: number;
  expected_with_pause_minutes: number;
  expected_without_pause_minutes: number;
  pause_minutes: number;
}

export interface DayData {
  date: string;
  day_name: string;
  is_sunday: boolean;
  location: string;
  hours: Hours;
  planning_salary: string;
  pointage_salary: string;
  planning_salary_breakdown: SalaryBreakdown;
  pointage_salary_breakdown: SalaryBreakdown;
  planning_salaire_avant_charge: number;
  planning_salaire_apres_charge: number;
  pointage_salaire_avant_charge: number;
  pointage_salaire_apres_charge: number;
}

export interface WeekData {
  week_number: number;
  days: DayData[];
}

export interface Employee {
  employee_id: number;
  employee_name: string;
  hourly_rate: number;
  weeks: Record<string, WeekData>;
}

export interface ReportInfo {
  start_date: string;
  end_date: string;
  generated_at: string;
  total_employees: number;
  total_weeks: number;
}

export interface SalaryReport {
  report_info: ReportInfo;
  employees: Employee[];
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  token: string;
  nickname: string;
  store_id: number;
  role: string;
  sumup_last_run: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}
