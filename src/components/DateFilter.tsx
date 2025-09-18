'use client';

import React, { useState, useEffect } from 'react';
import { Employee, DayData } from '@/types/salary';
import { SalaryService } from '@/lib/salaryService';
import { Calendar, Clock, TrendingUp, Filter, X, ChevronLeft, ChevronRight, Users, MapPin } from 'lucide-react';

interface DateFilterProps {
  onDateRangeSelect: (startDate: string, endDate: string, shifts: (DayData & { employee_id: number; employee_name: string })[], employees: Employee[], selectedLocations: string[]) => void;
  selectedDateRange: { start: string; end: string } | null;
}

interface DateStats {
  date: string;
  dayName: string;
  shiftsCount: number;
  employeesCount: number;
  totalHours: number;
  totalSalary: number;
  isWeekend: boolean;
}

export default function DateFilter({ onDateRangeSelect, selectedDateRange }: DateFilterProps) {
  const [dateStats, setDateStats] = useState<DateStats[]>([]);
  const [filteredDates, setFilteredDates] = useState<DateStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStartDate, setSelectedStartDate] = useState<string>('');
  const [selectedEndDate, setSelectedEndDate] = useState<string>('');
  const [quickFilter, setQuickFilter] = useState<'all' | 'weekdays' | 'weekends' | 'high-activity'>('all');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [availableLocations, setAvailableLocations] = useState<string[]>([]);
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [showLocationFilter, setShowLocationFilter] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  useEffect(() => {
    const loadDateStats = async () => {
      try {
        const employees = await SalaryService.getEmployees();
        const dateMap = new Map<string, {
          shifts: DayData[];
          employees: Set<string>;
          totalHours: number;
          totalSalary: number;
        }>();

        // Collect all shifts and group by date
        for (const employee of employees) {
          const shifts = await SalaryService.getEmployeeShifts(employee.employee_id);
          
          shifts.forEach(shift => {
            if (!dateMap.has(shift.date)) {
              dateMap.set(shift.date, {
                shifts: [],
                employees: new Set(),
                totalHours: 0,
                totalSalary: 0,
              });
            }
            
            const dateData = dateMap.get(shift.date)!;
            dateData.shifts.push(shift);
            dateData.employees.add(employee.employee_name);
            dateData.totalHours += shift.hours.tracked_minutes / 60;
            dateData.totalSalary += shift.pointage_salary_breakdown.salaire_avant_charge;
          });
        }

        // Convert to DateStats array
        const statsArray: DateStats[] = Array.from(dateMap.entries()).map(([date, data]) => {
          const dateObj = new Date(date);
          const dayName = dateObj.toLocaleDateString('fr-FR', { weekday: 'short' });
          const isWeekend = dateObj.getDay() === 0 || dateObj.getDay() === 6;
          
          return {
            date,
            dayName,
            shiftsCount: data.shifts.length,
            employeesCount: data.employees.size,
            totalHours: data.totalHours,
            totalSalary: data.totalSalary,
            isWeekend,
          };
        }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        setDateStats(statsArray);
        setFilteredDates(statsArray);
      } catch (error) {
        console.error('Error loading date stats:', error);
      } finally {
        setLoading(false);
      }
    };

    loadDateStats();
  }, []);

  useEffect(() => {
    let filtered = [...dateStats];

    switch (quickFilter) {
      case 'weekdays':
        filtered = filtered.filter(d => !d.isWeekend);
        break;
      case 'weekends':
        filtered = filtered.filter(d => d.isWeekend);
        break;
      case 'high-activity':
        const avgShifts = dateStats.reduce((sum, d) => sum + d.shiftsCount, 0) / dateStats.length;
        filtered = filtered.filter(d => d.shiftsCount > avgShifts);
        break;
    }

    setFilteredDates(filtered);
  }, [quickFilter, dateStats]);

  const handleDateSelect = (date: string) => {
    if (!selectedStartDate || (selectedStartDate && selectedEndDate)) {
      // Start new selection
      setSelectedStartDate(date);
      setSelectedEndDate('');
    } else if (selectedStartDate && !selectedEndDate) {
      // Complete selection - use string comparison to avoid timezone issues
      if (date >= selectedStartDate) {
        setSelectedEndDate(date);
        handleRangeSelect(selectedStartDate, date);
      } else {
        setSelectedStartDate(date);
        setSelectedEndDate('');
      }
    }
  };

  const handleRangeSelect = async (startDate: string, endDate: string) => {
    try {
      const employees = await SalaryService.getEmployees();
      const shiftMap = new Map<string, DayData & { employee_id: number; employee_name: string }>(); // Use date+employee as key to prevent duplicates
      const rangeEmployees: Employee[] = [];
      const locationsSet = new Set<string>();

      for (const employee of employees) {
        const shifts = await SalaryService.getEmployeeShifts(employee.employee_id);
        const filteredShifts = shifts.filter(shift => {
          return shift.date >= startDate && shift.date <= endDate;
        });

        if (filteredShifts.length > 0) {
          if (!rangeEmployees.find(emp => emp.employee_id === employee.employee_id)) {
            rangeEmployees.push(employee);
          }
          
          filteredShifts.forEach(shift => {
            // Create unique key: date + employee_id to prevent duplicates
            const key = `${shift.date}-${employee.employee_id}`;
            if (!shiftMap.has(key)) {
              shiftMap.set(key, {
                ...shift,
                employee_id: employee.employee_id,
                employee_name: employee.employee_name
              });
              locationsSet.add(shift.location);
            }
          });
        }
      }

      // Set available locations and select all by default
      const locations = Array.from(locationsSet).sort();
      setAvailableLocations(locations);
      setSelectedLocations(locations);
      setShowLocationFilter(true);

      // Convert map back to array and sort by date
      const uniqueShifts = Array.from(shiftMap.values()).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      onDateRangeSelect(startDate, endDate, uniqueShifts, rangeEmployees, locations);
      
      // Collapse the date picker after selection
      setIsCollapsed(true);
    } catch (error) {
      console.error('Error loading range data:', error);
    }
  };

  const clearSelection = () => {
    setSelectedStartDate('');
    setSelectedEndDate('');
    setShowLocationFilter(false);
    setSelectedLocations([]);
    setAvailableLocations([]);
    setIsCollapsed(false);
  };

  const handleLocationToggle = (location: string) => {
    if (selectedLocations.includes(location)) {
      // If clicking a selected location, deselect it
      setSelectedLocations(prev => prev.filter(loc => loc !== location));
    } else {
      // If clicking an unselected location, deselect all others and select this one
      setSelectedLocations([location]);
    }
  };

  const handleLocationFilterChange = async () => {
    if (selectedStartDate && selectedEndDate && selectedLocations.length > 0) {
      try {
        const employees = await SalaryService.getEmployees();
        const shiftMap = new Map<string, DayData & { employee_id: number; employee_name: string }>();
        const rangeEmployees: Employee[] = [];

        for (const employee of employees) {
          const shifts = await SalaryService.getEmployeeShifts(employee.employee_id);
          const filteredShifts = shifts.filter(shift => {
            return shift.date >= selectedStartDate && 
                   shift.date <= selectedEndDate &&
                   selectedLocations.includes(shift.location);
          });

          if (filteredShifts.length > 0) {
            if (!rangeEmployees.find(emp => emp.employee_id === employee.employee_id)) {
              rangeEmployees.push(employee);
            }
            
            filteredShifts.forEach(shift => {
              const key = `${shift.date}-${employee.employee_id}`;
              if (!shiftMap.has(key)) {
                shiftMap.set(key, {
                  ...shift,
                  employee_id: employee.employee_id,
                  employee_name: employee.employee_name
                });
              }
            });
          }
        }

        const uniqueShifts = Array.from(shiftMap.values()).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        onDateRangeSelect(selectedStartDate, selectedEndDate, uniqueShifts, rangeEmployees, selectedLocations);
      } catch (error) {
        console.error('Error filtering by location:', error);
      }
    }
  };

  // Update shifts when location selection changes
  useEffect(() => {
    if (showLocationFilter && selectedLocations.length > 0) {
      handleLocationFilterChange();
    }
  }, [selectedLocations]);

  const isDateInRange = (date: string) => {
    if (!selectedStartDate) return false;
    if (!selectedEndDate) return date === selectedStartDate;
    
    const checkDate = new Date(date);
    const start = new Date(selectedStartDate);
    const end = new Date(selectedEndDate);
    
    return checkDate >= start && checkDate <= end;
  };

  const isDateRangeStart = (date: string) => date === selectedStartDate;
  const isDateRangeEnd = (date: string) => date === selectedEndDate;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
    });
  };

  const formatFullDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatCompactDateRange = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    
    if (startDate === endDate) {
      return start.toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
      });
    }
    
    return `${start.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
    })} → ${end.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
    })}`;
  };

  const getCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    const current = new Date(startDate);
    
    for (let i = 0; i < 42; i++) {
      // Use local date string to avoid timezone issues
      const year = current.getFullYear();
      const month = String(current.getMonth() + 1).padStart(2, '0');
      const day = String(current.getDate()).padStart(2, '0');
      const dateStr = `${year}-${month}-${day}`;
      
      const dayStats = dateStats.find(d => d.date === dateStr);
      const isCurrentMonth = current.getMonth() === currentMonth.getMonth();
      
      days.push({
        date: dateStr,
        day: current.getDate(),
        isCurrentMonth,
        stats: dayStats,
      });
      
      current.setDate(current.getDate() + 1);
    }
    
    return days;
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="grid grid-cols-7 gap-2 mb-4">
            {[...Array(35)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="p-6 border-b border-gray-200">
        {isCollapsed ? (
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Calendar className="h-5 w-5 text-indigo-600" />
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {formatCompactDateRange(selectedStartDate, selectedEndDate)}
                </h2>
                <p className="text-sm text-gray-500">
                  {selectedLocations.length} of {availableLocations.length} locations selected
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsCollapsed(false)}
                className="px-3 py-1.5 text-sm text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50 rounded-md transition-colors"
              >
                Edit Range
              </button>
              <button
                onClick={clearSelection}
                className="flex items-center space-x-1 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
              >
                <X className="h-4 w-4" />
                <span>Clear</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <Calendar className="h-5 w-5 text-indigo-600" />
                <span>Select Date Range</span>
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {selectedStartDate && selectedEndDate
                  ? `${formatFullDate(selectedStartDate)} - ${formatFullDate(selectedEndDate)}`
                  : selectedStartDate
                  ? `Start: ${formatFullDate(selectedStartDate)} (select end date)`
                  : 'Click dates to select a range'
                }
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              {(selectedStartDate || selectedEndDate) && (
                <button
                  onClick={clearSelection}
                  className="flex items-center space-x-1 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
                >
                  <X className="h-4 w-4" />
                  <span>Clear</span>
                </button>
              )}
              
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('calendar')}
                  className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                    viewMode === 'calendar'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Calendar
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                    viewMode === 'list'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  List
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Quick Filters - Only show when not collapsed */}
        {!isCollapsed && (
          <div className="flex flex-wrap gap-2 mt-4">
            {[
              { key: 'all', label: 'All Days', icon: Calendar },
              { key: 'weekdays', label: 'Weekdays', icon: Clock },
              { key: 'weekends', label: 'Weekends', icon: TrendingUp },
              { key: 'high-activity', label: 'High Activity', icon: Filter },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setQuickFilter(key as any)}
                className={`flex items-center space-x-1 px-3 py-1.5 text-xs font-medium rounded-full transition-all duration-200 ${
                  quickFilter === key
                    ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Icon className="h-3 w-3" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {!isCollapsed && viewMode === 'calendar' ? (
        <div className="p-6">
          {/* Calendar Header */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-gray-900">
              {currentMonth.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
            </h3>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                className="p-2 hover:bg-gray-100 rounded-md transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                className="p-2 hover:bg-gray-100 rounded-md transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1 mb-2">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="p-2 text-center text-xs font-medium text-gray-500">
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {getCalendarDays().map(({ date, day, isCurrentMonth, stats }) => (
              <button
                key={date}
                onClick={() => stats && handleDateSelect(date)}
                disabled={!stats}
                className={`
                  relative p-2 h-16 text-left transition-all duration-200 rounded-lg
                  ${!isCurrentMonth ? 'text-gray-300' : ''}
                  ${!stats ? 'cursor-not-allowed' : 'cursor-pointer'}
                  ${stats ? 'hover:bg-indigo-50 hover:scale-105' : ''}
                  ${isDateInRange(date) ? 'bg-indigo-100 ring-2 ring-indigo-200' : ''}
                  ${isDateRangeStart(date) ? 'bg-indigo-500 text-white ring-2 ring-indigo-300' : ''}
                  ${isDateRangeEnd(date) ? 'bg-indigo-500 text-white ring-2 ring-indigo-300' : ''}
                  ${stats?.isWeekend ? 'bg-yellow-50' : ''}
                `}
              >
                <div className="text-sm font-medium">{day}</div>
                {stats && (
                  <div className="absolute bottom-1 left-1 right-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className={`flex items-center space-x-1 ${
                        isDateRangeStart(date) || isDateRangeEnd(date) ? 'text-white' : 'text-gray-600'
                      }`}>
                        <Users className="h-2 w-2" />
                        <span>{stats.employeesCount}</span>
                      </span>
                      <span className={`${
                        isDateRangeStart(date) || isDateRangeEnd(date) ? 'text-white' : 'text-gray-600'
                      }`}>
                        {stats.shiftsCount}
                      </span>
                    </div>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      ) : !isCollapsed ? (
        <div className="max-h-96 overflow-y-auto">
          <div className="divide-y divide-gray-200">
            {filteredDates.map((dateData) => (
              <button
                key={dateData.date}
                onClick={() => handleDateSelect(dateData.date)}
                className={`w-full text-left p-4 hover:bg-gray-50 transition-all duration-200 ${
                  isDateInRange(dateData.date)
                    ? 'bg-indigo-50 border-r-2 border-indigo-500'
                    : ''
                } ${
                  isDateRangeStart(dateData.date) || isDateRangeEnd(dateData.date)
                    ? 'bg-indigo-100 ring-2 ring-indigo-200'
                    : ''
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-medium text-gray-900">
                      {formatFullDate(dateData.date)}
                    </h3>
                    <div className="flex items-center space-x-4 mt-1">
                      <div className="flex items-center space-x-1 text-sm text-gray-500">
                        <Users className="h-4 w-4" />
                        <span>{dateData.employeesCount} employees</span>
                      </div>
                      <div className="flex items-center space-x-1 text-sm text-gray-500">
                        <Clock className="h-4 w-4" />
                        <span>{SalaryService.formatHours(dateData.totalHours * 60)}</span>
                      </div>
                      {dateData.isWeekend && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                          Weekend
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {dateData.shiftsCount} shifts
                    </div>
                    <div className="text-sm font-medium text-gray-900 mt-1">
                      {SalaryService.formatCurrency(dateData.totalSalary)}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* Location Filter Bar */}
      {showLocationFilter && availableLocations.length > 0 && (
        <div className="border-t border-gray-200 bg-gray-50 p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center space-x-2">
              <MapPin className="h-5 w-5 text-gray-600" />
              <h3 className="text-sm font-medium text-gray-900">Filter by Location</h3>
              <span className="text-xs text-gray-500">
                ({selectedLocations.length} of {availableLocations.length} selected)
              </span>
            </div>
            <button
              onClick={() => {
                setSelectedLocations(availableLocations);
              }}
              className="text-xs text-indigo-600 hover:text-indigo-800 font-medium"
            >
              Select All
            </button>
          </div>
          
          <div className="flex flex-wrap gap-2">
            {availableLocations.map((location) => (
              <button
                key={location}
                onClick={() => handleLocationToggle(location)}
                className={`px-3 py-1.5 text-sm font-medium rounded-full transition-all duration-200 ${
                  selectedLocations.includes(location)
                    ? 'bg-indigo-100 text-indigo-700 ring-2 ring-indigo-200'
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-300'
                }`}
              >
                {location}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
