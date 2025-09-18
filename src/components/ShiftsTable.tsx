'use client';

import React, { useState } from 'react';
import { DayData } from '@/types/salary';
import { SalaryService } from '@/lib/salaryService';
import { Calendar, Clock, MapPin, Euro, TrendingUp, TrendingDown } from 'lucide-react';

interface ShiftsTableProps {
  shifts: DayData[];
  employeeName: string;
}

export default function ShiftsTable({ shifts, employeeName }: ShiftsTableProps) {
  const [sortBy, setSortBy] = useState<'date' | 'salary' | 'hours'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [viewType, setViewType] = useState<'planning' | 'pointage'>('pointage');

  const sortedShifts = [...shifts].sort((a, b) => {
    let aValue: number | string;
    let bValue: number | string;

    switch (sortBy) {
      case 'date':
        aValue = new Date(a.date).getTime();
        bValue = new Date(b.date).getTime();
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

  const handleSort = (column: 'date' | 'salary' | 'hours') => {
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

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Shifts for {employeeName}
            </h2>
            <p className="text-sm text-gray-500">
              {shifts.length} shifts • {SalaryService.formatHours(totals.totalHours * 60)} total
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
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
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
        </div>
      </div>

      <div className="overflow-x-auto">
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
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                <div className="flex items-center space-x-1">
                  <MapPin className="h-4 w-4" />
                  <span>Location</span>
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
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Augmentations
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedShifts.map((shift, index) => {
              const breakdown = viewType === 'planning' 
                ? shift.planning_salary_breakdown 
                : shift.pointage_salary_breakdown;
              
              return (
                <tr key={`${shift.date}-${index}`} className="hover:bg-gray-50">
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
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="space-y-1">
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
                      {breakdown.sunday_aug === 0 && breakdown.night_aug === 0 && (
                        <div className="text-xs text-gray-400">None</div>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
