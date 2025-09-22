'use client';

import React, { useState, useEffect } from 'react';
import { Employee, DayData } from '@/types/salary';
import { SalaryService } from '@/lib/salaryService';
import EmployeeSearch from './EmployeeSearch';
import LocationSearch from './LocationSearch';
import DateFilter from './DateFilter';
import ShiftsTable from './ShiftsTable';
import LocationShiftsTable from './LocationShiftsTable';
import DateRangeTable from './DateRangeTable';
import AnomaliesView from './AnomaliesView';
import FilterTabs, { FilterType } from './FilterTabs';
import Layout from './Layout';
import { AlertCircle, Loader } from 'lucide-react';

export default function Dashboard() {
  const [activeFilter, setActiveFilter] = useState<FilterType>('employee');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [selectedLocationEmployees, setSelectedLocationEmployees] = useState<Employee[]>([]);
  const [selectedDateRange, setSelectedDateRange] = useState<{ start: string; end: string } | null>(null);
  const [selectedDateEmployees, setSelectedDateEmployees] = useState<Employee[]>([]);
  const [shifts, setShifts] = useState<(DayData & { employee_id: number; employee_name: string })[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleEmployeeSelect = async (employee: Employee) => {
    setSelectedEmployee(employee);
    setSelectedLocation(null);
    setSelectedLocationEmployees([]);
    setSelectedDateRange(null);
    setSelectedDateEmployees([]);
    setLoading(true);
    setError('');

    try {
      const employeeShifts = await SalaryService.getEmployeeShifts(employee.employee_id);
      setShifts(employeeShifts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load shifts');
      setShifts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLocationSelect = (location: string, employees: Employee[], locationShifts: (DayData & { employee_id: number; employee_name: string })[]) => {
    setSelectedLocation(location);
    setSelectedLocationEmployees(employees);
    setSelectedEmployee(null);
    setSelectedDateRange(null);
    setSelectedDateEmployees([]);
    setShifts(locationShifts);
    setError('');
  };

  const handleDateRangeSelect = (startDate: string, endDate: string, dateShifts: (DayData & { employee_id: number; employee_name: string })[], employees: Employee[], selectedLocations: string[]) => {
    setSelectedDateRange({ start: startDate, end: endDate });
    setSelectedDateEmployees(employees);
    setSelectedEmployee(null);
    setSelectedLocation(null);
    setSelectedLocationEmployees([]);
    setShifts(dateShifts);
    setError('');
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Filter Tabs */}
        <FilterTabs 
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
        />

        {/* Search Components */}
        {activeFilter === 'employee' && (
          <EmployeeSearch 
            onEmployeeSelect={handleEmployeeSelect}
            selectedEmployee={selectedEmployee}
          />
        )}
        
        {activeFilter === 'location' && (
          <LocationSearch 
            onLocationSelect={handleLocationSelect}
            selectedLocation={selectedLocation}
          />
        )}
        
        {activeFilter === 'date' && (
          <DateFilter 
            onDateRangeSelect={handleDateRangeSelect}
            selectedDateRange={selectedDateRange}
          />
        )}

        {/* Anomalies View */}
        {activeFilter === 'anomalies' && (
          <AnomaliesView />
        )}

        {/* Error Display */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 flex items-center space-x-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            <span className="text-red-700">{error}</span>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="bg-white rounded-lg shadow p-8">
            <div className="flex items-center justify-center space-x-2">
              <Loader className="h-5 w-5 animate-spin text-indigo-600" />
              <span className="text-gray-600">Loading shifts...</span>
            </div>
          </div>
        )}

        {/* Employee Shifts Display */}
        {activeFilter === 'employee' && selectedEmployee && !loading && shifts.length > 0 && (
          <ShiftsTable 
            shifts={shifts} 
            employeeName={selectedEmployee.employee_name}
          />
        )}

        {/* Location Shifts Display */}
        {activeFilter === 'location' && selectedLocation && !loading && shifts.length > 0 && (
          <LocationShiftsTable 
            shifts={shifts}
            employees={selectedLocationEmployees}
            locationName={selectedLocation}
          />
        )}

        {/* Date Range Display */}
        {activeFilter === 'date' && selectedDateRange && !loading && shifts.length > 0 && (
          <DateRangeTable 
            shifts={shifts}
            employees={selectedDateEmployees}
            startDate={selectedDateRange.start}
            endDate={selectedDateRange.end}
          />
        )}

        {/* No Shifts Message - Employee */}
        {activeFilter === 'employee' && selectedEmployee && !loading && shifts.length === 0 && !error && (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <div className="text-gray-500">
              <AlertCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No shifts found
              </h3>
              <p>
                No shifts were found for {selectedEmployee.employee_name} in the current report period.
              </p>
            </div>
          </div>
        )}

        {/* No Shifts Message - Location */}
        {activeFilter === 'location' && selectedLocation && !loading && shifts.length === 0 && !error && (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <div className="text-gray-500">
              <AlertCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No shifts found
              </h3>
              <p>
                No shifts were found for {selectedLocation} in the current report period.
              </p>
            </div>
          </div>
        )}

        {/* No Shifts Message - Date Range */}
        {activeFilter === 'date' && selectedDateRange && !loading && shifts.length === 0 && !error && (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <div className="text-gray-500">
              <AlertCircle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No shifts found
              </h3>
              <p>
                No shifts were found in the selected date range.
              </p>
            </div>
          </div>
        )}

        {/* Welcome Message */}
        {!selectedEmployee && !selectedLocation && !selectedDateRange && activeFilter !== 'anomalies' && (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <div className="text-gray-500">
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Welcome to Salary Interface
              </h3>
              <p>
                {activeFilter === 'employee' 
                  ? 'Select an employee from the list above to view their shifts and salary calculations.'
                  : activeFilter === 'location'
                  ? 'Select a location from the list above to view all shifts and employees at that location.'
                  : 'Select a date range to analyze shifts and salary data for that period.'
                }
              </p>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
