'use client';

import React, { useState } from 'react';
import { DayData, Employee } from '@/types/salary';
import { SalaryService } from '@/lib/salaryService';
import { Calendar, Clock, MapPin, Euro, TrendingUp, TrendingDown, User } from 'lucide-react';

interface LocationShiftsTableProps {
  shifts: (DayData & { employee_id: number; employee_name: string })[];
  employees: Employee[];
  locationName: string;
}

export default function LocationShiftsTable({ shifts, employees, locationName }: LocationShiftsTableProps) {
  const [viewType, setViewType] = useState<'planning' | 'pointage'>('pointage');
  const [groupBy, setGroupBy] = useState<'date' | 'employee'>('date');

  // Group shifts by date or employee
  const getGroupedData = () => {
    const groups = new Map<string, (DayData & { employee_id: number; employee_name: string })[]>();
    
    shifts.forEach(shift => {
      let groupKey = '';
      if (groupBy === 'date') {
        groupKey = shift.date;
      } else {
        // Use the employee name that's now embedded in the shift
        groupKey = shift.employee_name;
      }
      
      if (!groups.has(groupKey)) {
        groups.set(groupKey, []);
      }
      groups.get(groupKey)!.push(shift);
    });

    return Array.from(groups.entries()).map(([key, shifts]) => ({
      key,
      shifts: shifts.sort((a, b) => {
        if (groupBy === 'date') {
          // Sort by employee name within each date
          return a.employee_name.localeCompare(b.employee_name);
        } else {
          // Sort by date within each employee
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        }
      }),
      totals: SalaryService.calculateTotalSalary(shifts, viewType)
    })).sort((a, b) => {
      if (groupBy === 'date') {
        return new Date(a.key).getTime() - new Date(b.key).getTime();
      } else {
        return a.key.localeCompare(b.key);
      }
    });
  };

  const groupedData = getGroupedData();
  const totals = SalaryService.calculateTotalSalary(shifts, viewType);
  const uniqueEmployees = new Set(shifts.map(shift => shift.employee_name)).size;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const getEmployeeName = (shift: DayData & { employee_id: number; employee_name: string }) => {
    return shift.employee_name;
  };

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Shifts at {locationName}
            </h2>
            <p className="text-sm text-gray-500">
              {shifts.length} shifts • {uniqueEmployees} employees • {SalaryService.formatHours(totals.totalHours * 60)} total
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-700">Group by:</span>
              <div className="flex space-x-1">
                <button
                  onClick={() => setGroupBy('date')}
                  className={`px-3 py-1 text-xs font-medium rounded-full transition-all duration-200 ${
                    groupBy === 'date'
                      ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Date
                </button>
                <button
                  onClick={() => setGroupBy('employee')}
                  className={`px-3 py-1 text-xs font-medium rounded-full transition-all duration-200 ${
                    groupBy === 'employee'
                      ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  Employee
                </button>
              </div>
            </div>
            
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewType('pointage')}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                  viewType === 'pointage'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Actual (Pointage)
              </button>
              <button
                onClick={() => setViewType('planning')}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                  viewType === 'planning'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Planned
              </button>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-blue-600" />
              <span className="text-sm font-medium text-blue-900">Total Hours</span>
            </div>
            <p className="text-2xl font-bold text-blue-900 mt-1">
              {SalaryService.formatHours(totals.totalHours * 60)}
            </p>
          </div>
          
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <Euro className="h-5 w-5 text-green-600" />
              <span className="text-sm font-medium text-green-900">Before Charges</span>
            </div>
            <p className="text-2xl font-bold text-green-900 mt-1">
              {SalaryService.formatCurrency(totals.beforeCharge)}
            </p>
          </div>
          
          <div className="bg-purple-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-purple-600" />
              <span className="text-sm font-medium text-purple-900">After Charges</span>
            </div>
            <p className="text-2xl font-bold text-purple-900 mt-1">
              {SalaryService.formatCurrency(totals.afterCharge)}
            </p>
          </div>

          <div className="bg-orange-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <User className="h-5 w-5 text-orange-600" />
              <span className="text-sm font-medium text-orange-900">Employees</span>
            </div>
            <p className="text-2xl font-bold text-orange-900 mt-1">
              {uniqueEmployees}
            </p>
          </div>
        </div>
      </div>

      <div className="divide-y divide-gray-200">
        {groupedData.map(({ key, shifts: groupShifts, totals: groupTotals }) => (
          <div key={key} className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-medium text-gray-900 flex items-center space-x-2">
                  {groupBy === 'date' ? (
                    <>
                      <Calendar className="h-5 w-5 text-indigo-600" />
                      <span>{formatDate(key)}</span>
                    </>
                  ) : (
                    <>
                      <User className="h-5 w-5 text-indigo-600" />
                      <span>{key}</span>
                    </>
                  )}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  {groupShifts.length} shifts • {SalaryService.formatHours(groupTotals.totalHours * 60)} • {SalaryService.formatCurrency(groupTotals.beforeCharge)}
                </p>
              </div>
              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">
                  {SalaryService.formatCurrency(groupTotals.afterCharge)}
                </div>
                <div className="text-xs text-gray-500">After charges</div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {groupShifts.map((shift, index) => {
                const breakdown = viewType === 'planning' 
                  ? shift.planning_salary_breakdown 
                  : shift.pointage_salary_breakdown;
                
                return (
                  <div key={`${shift.date}-${index}`} className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        {groupBy === 'date' ? (
                          <div className="text-sm font-medium text-gray-900">
                            {getEmployeeName(shift)}
                          </div>
                        ) : (
                          <div className="text-sm font-medium text-gray-900">
                            {formatDate(shift.date)}
                          </div>
                        )}
                        <div className="text-xs text-gray-500">
                          {shift.day_name}
                          {shift.is_sunday && (
                            <span className="ml-1 inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                              Sunday
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">
                          {SalaryService.formatCurrency(breakdown.salaire_avant_charge)}
                        </div>
                        <div className="text-xs text-gray-500">
                          {shift.hours.tracked}
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-gray-500">After charges:</span>
                        <span className="font-medium text-gray-900">
                          {SalaryService.formatCurrency(breakdown.salaire_apres_charge)}
                        </span>
                      </div>
                      
                      {(breakdown.sunday_aug > 0 || breakdown.night_aug > 0) && (
                        <div className="pt-1 border-t border-gray-200">
                          {breakdown.sunday_aug > 0 && (
                            <div className="text-xs text-yellow-600">
                              Sunday: +{SalaryService.formatCurrency(breakdown.sunday_aug)}
                            </div>
                          )}
                          {breakdown.night_aug > 0 && (
                            <div className="text-xs text-blue-600">
                              Night: +{SalaryService.formatCurrency(breakdown.night_aug)}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
