'use client';

import React, { useState, useEffect } from 'react';
import { DayData } from '@/types/salary';
import { SalaryService } from '@/lib/salaryService';
import { AlertCircle, Loader, Clock, TrendingUp, TrendingDown, Calendar, MapPin, User, ChevronDown, ChevronRight, ArrowUp, ArrowDown, ArrowUpDown } from 'lucide-react';

interface AnomaliesViewProps {}

export default function AnomaliesView({}: AnomaliesViewProps) {
  const [underTracked, setUnderTracked] = useState<(DayData & { employee_id: number; employee_name: string })[]>([]);
  const [overTracked, setOverTracked] = useState<(DayData & { employee_id: number; employee_name: string })[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'under' | 'over'>('under');
  const [expandedDays, setExpandedDays] = useState<Set<string>>(new Set());
  const [sortConfig, setSortConfig] = useState<{
    column: 'location' | 'difference' | null;
    direction: 'asc' | 'desc' | null;
  }>({ column: null, direction: null });

  useEffect(() => {
    loadAnomalies();
  }, []);

  const loadAnomalies = async () => {
    setLoading(true);
    setError('');
    
    try {
      const anomalies = await SalaryService.getAnomalies();
      setUnderTracked(anomalies.underTracked);
      setOverTracked(anomalies.overTracked);
      
      // Auto-expand the most recent day (first in the list)
      if (anomalies.underTracked.length > 0 || anomalies.overTracked.length > 0) {
        const allDates = [...new Set([
          ...anomalies.underTracked.map(item => item.date),
          ...anomalies.overTracked.map(item => item.date)
        ])].sort((a, b) => new Date(b).getTime() - new Date(a).getTime());
        
        if (allDates.length > 0) {
          setExpandedDays(new Set([allDates[0]]));
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load anomalies');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const calculateDifference = (tracked: number, expected: number) => {
    const diffMinutes = Math.abs(tracked - expected);
    return SalaryService.formatHours(diffMinutes);
  };

  const groupByDate = (data: (DayData & { employee_id: number; employee_name: string })[]) => {
    const grouped: Record<string, (DayData & { employee_id: number; employee_name: string })[]> = {};
    
    data.forEach(shift => {
      if (!grouped[shift.date]) {
        grouped[shift.date] = [];
      }
      grouped[shift.date].push(shift);
    });

    // Sort employees within each day
    Object.keys(grouped).forEach(date => {
      grouped[date] = sortEmployees(grouped[date]);
    });

    return grouped;
  };

  const sortEmployees = (employees: (DayData & { employee_id: number; employee_name: string })[]) => {
    if (!sortConfig.column || !sortConfig.direction) {
      // Default sort by employee name
      return [...employees].sort((a, b) => a.employee_name.localeCompare(b.employee_name));
    }

    return [...employees].sort((a, b) => {
      let comparison = 0;

      if (sortConfig.column === 'location') {
        comparison = a.location.localeCompare(b.location);
      } else if (sortConfig.column === 'difference') {
        const aDiff = Math.abs(a.hours.tracked_minutes - a.hours.expected_with_pause_minutes);
        const bDiff = Math.abs(b.hours.tracked_minutes - b.hours.expected_with_pause_minutes);
        comparison = aDiff - bDiff;
      }

      return sortConfig.direction === 'asc' ? comparison : -comparison;
    });
  };

  const handleSort = (column: 'location' | 'difference') => {
    let direction: 'asc' | 'desc' | null = 'asc';
    
    if (sortConfig.column === column) {
      if (sortConfig.direction === 'asc') {
        direction = 'desc';
      } else if (sortConfig.direction === 'desc') {
        direction = null; // Remove sorting
      }
    }

    setSortConfig({
      column: direction ? column : null,
      direction
    });
  };

  const getSortIcon = (column: 'location' | 'difference') => {
    if (sortConfig.column !== column) {
      return <ArrowUpDown className="h-4 w-4 text-gray-400" />;
    }
    
    if (sortConfig.direction === 'asc') {
      return <ArrowUp className="h-4 w-4 text-gray-600" />;
    } else if (sortConfig.direction === 'desc') {
      return <ArrowDown className="h-4 w-4 text-gray-600" />;
    }
    
    return <ArrowUpDown className="h-4 w-4 text-gray-400" />;
  };

  const toggleDayExpansion = (date: string) => {
    const newExpandedDays = new Set(expandedDays);
    if (newExpandedDays.has(date)) {
      newExpandedDays.delete(date);
    } else {
      newExpandedDays.add(date);
    }
    setExpandedDays(newExpandedDays);
  };

  const isDateExpanded = (date: string) => expandedDays.has(date);

  const expandAllDays = (data: (DayData & { employee_id: number; employee_name: string })[]) => {
    const groupedData = groupByDate(data);
    const allDates = Object.keys(groupedData);
    setExpandedDays(new Set(allDates));
  };

  const collapseAllDays = () => {
    setExpandedDays(new Set());
  };

  const renderAnomalyTable = (data: (DayData & { employee_id: number; employee_name: string })[], type: 'under' | 'over') => {
    if (data.length === 0) {
      return (
        <div className="text-center py-12">
          <Clock className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No {type === 'under' ? 'Under-tracked' : 'Over-tracked'} Hours Found
          </h3>
          <p className="text-gray-500">
            All employees have tracked hours that match their expected hours.
          </p>
        </div>
      );
    }

    const groupedData = groupByDate(data);
    const sortedDates = Object.keys(groupedData).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

    return (
      <div className="space-y-6">
        {sortedDates.map((date) => (
          <div key={date} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            {/* Date Header - Clickable */}
            <button
              onClick={() => toggleDayExpansion(date)}
              className={`w-full px-6 py-4 text-left transition-colors duration-200 ${
                type === 'under' ? 'bg-red-50 hover:bg-red-100' : 'bg-orange-50 hover:bg-orange-100'
              } ${!isDateExpanded(date) ? 'rounded-lg' : 'border-b border-gray-200'}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="flex items-center mr-3">
                    {isDateExpanded(date) ? (
                      <ChevronDown className={`h-5 w-5 ${
                        type === 'under' ? 'text-red-600' : 'text-orange-600'
                      }`} />
                    ) : (
                      <ChevronRight className={`h-5 w-5 ${
                        type === 'under' ? 'text-red-600' : 'text-orange-600'
                      }`} />
                    )}
                  </div>
                  <Calendar className={`h-5 w-5 mr-2 ${
                    type === 'under' ? 'text-red-600' : 'text-orange-600'
                  }`} />
                  <h3 className={`text-lg font-semibold ${
                    type === 'under' ? 'text-red-900' : 'text-orange-900'
                  }`}>
                    {formatDate(date)}
                  </h3>
                </div>
                <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                  type === 'under' 
                    ? 'bg-red-100 text-red-800' 
                    : 'bg-orange-100 text-orange-800'
                }`}>
                  {groupedData[date].length} anomal{groupedData[date].length === 1 ? 'y' : 'ies'}
                </div>
              </div>
            </button>

            {/* Employees Table for this date - Collapsible */}
            {isDateExpanded(date) && (
              <div className="overflow-x-auto transition-all duration-300 ease-in-out">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Employee
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <button
                          onClick={() => handleSort('location')}
                          className="flex items-center space-x-1 hover:text-gray-700 transition-colors"
                        >
                          <span>Location</span>
                          {getSortIcon('location')}
                        </button>
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tracked Hours
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Expected Hours
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        <button
                          onClick={() => handleSort('difference')}
                          className="flex items-center space-x-1 hover:text-gray-700 transition-colors"
                        >
                          <span>Difference</span>
                          {getSortIcon('difference')}
                        </button>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {groupedData[date].map((shift, index) => (
                      <tr key={`${shift.employee_id}-${shift.date}`} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <User className="h-4 w-4 text-gray-400 mr-2" />
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {shift.employee_name}
                              </div>
                              <div className="text-sm text-gray-500">
                                ID: {shift.employee_id}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <MapPin className="h-4 w-4 text-gray-400 mr-2" />
                            <div className="text-sm text-gray-900">
                              {shift.location}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">
                            {shift.hours.tracked}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {shift.hours.expected_with_pause}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className={`flex items-center text-sm font-medium ${
                            type === 'under' ? 'text-red-600' : 'text-orange-600'
                          }`}>
                            {type === 'under' ? (
                              <TrendingDown className="h-4 w-4 mr-1" />
                            ) : (
                              <TrendingUp className="h-4 w-4 mr-1" />
                            )}
                            {calculateDifference(shift.hours.tracked_minutes, shift.hours.expected_with_pause_minutes)}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-8">
        <div className="flex items-center justify-center space-x-2">
          <Loader className="h-5 w-5 animate-spin text-indigo-600" />
          <span className="text-gray-600">Loading anomalies...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-md p-4 flex items-center space-x-2">
        <AlertCircle className="h-5 w-5 text-red-500" />
        <span className="text-red-700">{error}</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-md p-4 mb-6">
        <div className="flex items-center">
          <AlertCircle className="h-5 w-5 text-blue-500 mr-2" />
          <div className="text-sm text-blue-700">
            <strong>Note:</strong> Only showing anomalies for past and current dates. Results are sorted by most recent date first.
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingDown className="h-8 w-8 text-red-500" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Under-tracked Hours</h3>
              <p className="text-2xl font-bold text-red-600">{underTracked.length}</p>
              <p className="text-sm text-gray-500">Shifts with less tracked hours than expected</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingUp className="h-8 w-8 text-orange-500" />
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">Over-tracked Hours</h3>
              <p className="text-2xl font-bold text-orange-600">{overTracked.length}</p>
              <p className="text-sm text-gray-500">Shifts with more tracked hours than expected</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('under')}
              className={`${
                activeTab === 'under'
                  ? 'border-red-500 text-red-600 bg-red-50/50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm flex items-center justify-center space-x-2 transition-all duration-200`}
            >
              <TrendingDown className="h-5 w-5" />
              <span>Under-tracked ({underTracked.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('over')}
              className={`${
                activeTab === 'over'
                  ? 'border-orange-500 text-orange-600 bg-orange-50/50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } w-1/2 py-4 px-1 text-center border-b-2 font-medium text-sm flex items-center justify-center space-x-2 transition-all duration-200`}
            >
              <TrendingUp className="h-5 w-5" />
              <span>Over-tracked ({overTracked.length})</span>
            </button>
          </nav>
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {/* Controls */}
          {((activeTab === 'under' && underTracked.length > 0) || (activeTab === 'over' && overTracked.length > 0)) && (
            <div className="mb-4 flex justify-between items-center">
              {/* Sorting Status */}
              <div className="text-sm text-gray-600">
                {sortConfig.column && sortConfig.direction ? (
                  <span className="flex items-center space-x-1">
                    <span>Sorted by</span>
                    <span className="font-medium capitalize">{sortConfig.column}</span>
                    <span>({sortConfig.direction === 'asc' ? 'A-Z' : 'Z-A'})</span>
                    <button
                      onClick={() => setSortConfig({ column: null, direction: null })}
                      className="ml-2 text-xs text-gray-500 hover:text-gray-700 underline"
                    >
                      Clear
                    </button>
                  </span>
                ) : (
                  <span>Sorted by Employee Name (A-Z)</span>
                )}
              </div>

              {/* Expand/Collapse All Controls */}
              <div className="flex space-x-2">
                <button
                  onClick={() => expandAllDays(activeTab === 'under' ? underTracked : overTracked)}
                  className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors"
                >
                  Expand All
                </button>
                <button
                  onClick={collapseAllDays}
                  className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-md transition-colors"
                >
                  Collapse All
                </button>
              </div>
            </div>
          )}
          
          {activeTab === 'under' && renderAnomalyTable(underTracked, 'under')}
          {activeTab === 'over' && renderAnomalyTable(overTracked, 'over')}
        </div>
      </div>
    </div>
  );
}
