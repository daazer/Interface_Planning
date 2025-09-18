'use client';

import React, { useState, useEffect } from 'react';
import { Employee, DayData } from '@/types/salary';
import { SalaryService } from '@/lib/salaryService';
import { Search, MapPin, Users, Clock } from 'lucide-react';

interface LocationSearchProps {
  onLocationSelect: (location: string, employees: Employee[], shifts: (DayData & { employee_id: number; employee_name: string })[]) => void;
  selectedLocation: string | null;
}

export default function LocationSearch({ onLocationSelect, selectedLocation }: LocationSearchProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [locations, setLocations] = useState<{ location: string; count: number; employees: Employee[] }[]>([]);
  const [filteredLocations, setFilteredLocations] = useState<{ location: string; count: number; employees: Employee[] }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLocations = async () => {
      try {
        const employees = await SalaryService.getEmployees();
        const locationMap = new Map<string, { count: number; employees: Employee[] }>();

        // Collect all unique locations and their employee counts
        for (const employee of employees) {
          const shifts = await SalaryService.getEmployeeShifts(employee.employee_id);
          const employeeLocations = new Set<string>();
          
          shifts.forEach(shift => {
            employeeLocations.add(shift.location);
          });

          employeeLocations.forEach(location => {
            if (!locationMap.has(location)) {
              locationMap.set(location, { count: 0, employees: [] });
            }
            const locationData = locationMap.get(location)!;
            locationData.count++;
            if (!locationData.employees.find(emp => emp.employee_id === employee.employee_id)) {
              locationData.employees.push(employee);
            }
          });
        }

        const locationArray = Array.from(locationMap.entries()).map(([location, data]) => ({
          location,
          count: data.count,
          employees: data.employees,
        })).sort((a, b) => b.count - a.count);

        setLocations(locationArray);
        setFilteredLocations(locationArray);
      } catch (error) {
        console.error('Error loading locations:', error);
      } finally {
        setLoading(false);
      }
    };

    loadLocations();
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredLocations(locations);
      return;
    }

    const filtered = locations.filter(loc => 
      loc.location.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredLocations(filtered);
  }, [searchQuery, locations]);

  const handleLocationSelect = async (locationData: { location: string; count: number; employees: Employee[] }) => {
    try {
      // Get all shifts for all employees at this location
      const shiftMap = new Map<string, DayData & { employee_id: number; employee_name: string }>(); // Use date+employee as key to prevent duplicates
      
      for (const employee of locationData.employees) {
        const shifts = await SalaryService.getEmployeeShifts(employee.employee_id);
        const locationShifts = shifts.filter(shift => shift.location === locationData.location);
        
        locationShifts.forEach(shift => {
          // Create unique key: date + employee_id to prevent duplicates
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

      // Convert map back to array and sort by date
      const uniqueShifts = Array.from(shiftMap.values()).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

      onLocationSelect(locationData.location, locationData.employees, uniqueShifts);
    } catch (error) {
      console.error('Error loading location shifts:', error);
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-10 bg-gray-200 rounded mb-4"></div>
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-2 mb-4">
          <MapPin className="h-5 w-5 text-gray-500" />
          <h2 className="text-lg font-semibold text-gray-900">
            Select Location ({locations.length} total)
          </h2>
        </div>
        
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            placeholder="Search by location name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {filteredLocations.length === 0 ? (
          <div className="p-6 text-center text-gray-500">
            No locations found matching your search.
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredLocations.map((locationData) => (
              <button
                key={locationData.location}
                onClick={() => handleLocationSelect(locationData)}
                className={`w-full text-left p-4 hover:bg-gray-50 transition-colors ${
                  selectedLocation === locationData.location
                    ? 'bg-indigo-50 border-r-2 border-indigo-500'
                    : ''
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-medium text-gray-900">
                      {locationData.location}
                    </h3>
                    <div className="flex items-center space-x-4 mt-1">
                      <div className="flex items-center space-x-1 text-sm text-gray-500">
                        <Users className="h-4 w-4" />
                        <span>{locationData.employees.length} employees</span>
                      </div>
                      <div className="flex items-center space-x-1 text-sm text-gray-500">
                        <Clock className="h-4 w-4" />
                        <span>{locationData.count} shifts</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {locationData.count} shifts
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
