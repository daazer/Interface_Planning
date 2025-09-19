'use client';

import React, { useState } from 'react';
import { DayData, Employee } from '@/types/salary';
import { SalaryService } from '@/lib/salaryService';
import { Calendar, Clock, MapPin, Euro, TrendingUp, TrendingDown, User, Building2, BarChart3 } from 'lucide-react';

interface DateRangeTableProps {
  shifts: (DayData & { employee_id: number; employee_name: string })[];
  employees: Employee[];
  startDate: string;
  endDate: string;
}

export default function DateRangeTable({ shifts, employees, startDate, endDate }: DateRangeTableProps) {
  const [sortBy, setSortBy] = useState<'date' | 'employee' | 'location' | 'salary' | 'hours'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [viewType, setViewType] = useState<'planning' | 'pointage'>('pointage');
  const [groupBy, setGroupBy] = useState<'none' | 'employee' | 'location' | 'date'>('none');

  const sortedShifts = [...shifts].sort((a, b) => {
    let aValue: number | string;
    let bValue: number | string;

    switch (sortBy) {
      case 'date':
        aValue = new Date(a.date).getTime();
        bValue = new Date(b.date).getTime();
        break;
      case 'employee':
        aValue = a.employee_name;
        bValue = b.employee_name;
        break;
      case 'location':
        aValue = a.location;
        bValue = b.location;
        break;
      case 'salary':
        aValue = viewType === 'planning' 
          ? a.planning_salary_breakdown.salaire_avant_charge
          : a.pointage_salary_breakdown.salaire_avant_charge;
        bValue = viewType === 'planning' 
          ? b.planning_salary_breakdown.salaire_avant_charge
          : b.pointage_salary_breakdown.salaire_avant_charge;
        break;
      case 'hours':
        aValue = a.hours.tracked_minutes;
        bValue = b.hours.tracked_minutes;
        break;
      default:
        aValue = a.date;
        bValue = b.date;
    }

    if (sortOrder === 'asc') {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
    }
  });

  const totals = SalaryService.calculateTotalSalary(shifts, viewType);
  const uniqueEmployees = new Set(shifts.map(shift => shift.employee_name)).size;

  const uniqueLocations = new Set(shifts.map(shift => shift.location)).size;
  const uniqueDates = new Set(shifts.map(shift => shift.date)).size;

  const handleSort = (column: 'date' | 'employee' | 'location' | 'salary' | 'hours') => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('desc');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const formatDateRange = (start: string, end: string) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    
    if (start === end) {
      return startDate.toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: '2-digit',
        month: 'long',
        year: 'numeric'
      });
    }
    
    return `${startDate.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short'
    })} - ${endDate.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })}`;
  };

  const getEmployeeName = (shift: DayData & { employee_id: number; employee_name: string }) => {
    return shift.employee_name;
  };

  const getGroupedData = () => {
    if (groupBy === 'none') return null;

    const groups = new Map<string, (DayData & { employee_id: number; employee_name: string })[]>();
    
    sortedShifts.forEach(shift => {
      let groupKey = '';
      switch (groupBy) {
        case 'employee':
          groupKey = shift.employee_name;
          break;
        case 'location':
          groupKey = shift.location;
          break;
        case 'date':
          groupKey = shift.date;
          break;
      }
      
      if (!groups.has(groupKey)) {
        groups.set(groupKey, []);
      }
      groups.get(groupKey)!.push(shift);
    });

    return Array.from(groups.entries()).map(([key, shifts]) => ({
      key,
      shifts,
      totals: SalaryService.calculateTotalSalary(shifts, viewType)
    }));
  };

  const groupedData = getGroupedData();

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <Calendar className="h-5 w-5 text-indigo-600" />
              <span>Date Range Analysis</span>
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              {formatDateRange(startDate, endDate)} • {shifts.length} shifts • {uniqueEmployees} employees • {uniqueLocations} locations
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewType('pointage')}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                  viewType === 'pointage'
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Actual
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
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-6">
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

          <div className="bg-teal-50 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <Building2 className="h-5 w-5 text-teal-600" />
              <span className="text-sm font-medium text-teal-900">Locations</span>
            </div>
            <p className="text-2xl font-bold text-teal-900 mt-1">
              {uniqueLocations}
            </p>
          </div>
        </div>

        {/* Group By Controls */}
        <div className="flex items-center space-x-4 mt-6">
          <span className="text-sm font-medium text-gray-700">Group by:</span>
          <div className="flex space-x-2">
            {[
              { key: 'none', label: 'None', icon: BarChart3 },
              { key: 'employee', label: 'Employee', icon: User },
              { key: 'location', label: 'Location', icon: MapPin },
              { key: 'date', label: 'Date', icon: Calendar },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setGroupBy(key as any)}
                className={`flex items-center space-x-1 px-3 py-1.5 text-xs font-medium rounded-full transition-all duration-200 ${
                  groupBy === key
                    ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Icon className="h-3 w-3" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        {groupedData ? (
          <div className="divide-y divide-gray-200">
            {groupedData.map(({ key, shifts: groupShifts, totals: groupTotals }) => (
              <div key={key} className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-medium text-gray-900">{key}</h3>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span>{groupShifts.length} shifts</span>
                    <span>{SalaryService.formatHours(groupTotals.totalHours * 60)}</span>
                    <span className="font-medium">{SalaryService.formatCurrency(groupTotals.beforeCharge)}</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {groupShifts.slice(0, 6).map((shift, index) => {
                    const breakdown = viewType === 'planning' 
                      ? shift.planning_salary_breakdown 
                      : shift.pointage_salary_breakdown;
                    
                    return (
                      <div key={`${shift.date}-${index}`} className="bg-gray-50 rounded-lg p-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {formatDate(shift.date)}
                            </div>
                            <div className="text-xs text-gray-500">
                              {groupBy !== 'location' && shift.location}
                              {groupBy !== 'employee' && ` • ${getEmployeeName(shift)}`}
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
                      </div>
                    );
                  })}
                  {groupShifts.length > 6 && (
                    <div className="bg-gray-100 rounded-lg p-3 flex items-center justify-center">
                      <span className="text-sm text-gray-600">
                        +{groupShifts.length - 6} more shifts
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th
                  onClick={() => handleSort('date')}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                >
                  <div className="flex items-center space-x-1">
                    <Calendar className="h-4 w-4" />
                    <span>Date</span>
                    {sortBy === 'date' && (
                      sortOrder === 'asc' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />
                    )}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('employee')}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                >
                  <div className="flex items-center space-x-1">
                    <User className="h-4 w-4" />
                    <span>Employee</span>
                    {sortBy === 'employee' && (
                      sortOrder === 'asc' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />
                    )}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('location')}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                >
                  <div className="flex items-center space-x-1">
                    <MapPin className="h-4 w-4" />
                    <span>Location</span>
                    {sortBy === 'location' && (
                      sortOrder === 'asc' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />
                    )}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('hours')}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                >
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>Hours</span>
                    {sortBy === 'hours' && (
                      sortOrder === 'asc' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />
                    )}
                  </div>
                </th>
                <th
                  onClick={() => handleSort('salary')}
                  className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                >
                  <div className="flex items-center space-x-1">
                    <Euro className="h-4 w-4" />
                    <span>Before Charges</span>
                    {sortBy === 'salary' && (
                      sortOrder === 'asc' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />
                    )}
                  </div>
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  After Charges
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sortedShifts.map((shift, index) => {
                const breakdown = viewType === 'planning' 
                  ? shift.planning_salary_breakdown 
                  : shift.pointage_salary_breakdown;
                
                return (
                  <tr key={`${shift.date}-${index}`} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {formatDate(shift.date)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {shift.day_name}
                          {shift.is_sunday && (
                            <span className="ml-1 inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                              Sunday
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {getEmployeeName(shift)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {shift.location}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {shift.hours.tracked}
                      </div>
                      <div className="text-xs text-gray-500">
                        Expected: {shift.hours.expected_with_pause}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {SalaryService.formatCurrency(breakdown.salaire_avant_charge)}
                      </div>
                      <div className="text-xs text-gray-500">
                        Base: {SalaryService.formatCurrency(breakdown.base)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {SalaryService.formatCurrency(breakdown.salaire_apres_charge)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
