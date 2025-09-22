'use client';

import React from 'react';
import { Users, MapPin, Calendar, AlertTriangle } from 'lucide-react';

export type FilterType = 'employee' | 'location' | 'date' | 'anomalies';

interface FilterTabsProps {
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
}

export default function FilterTabs({ activeFilter, onFilterChange }: FilterTabsProps) {
  return (
    <div className="bg-white rounded-lg shadow mb-6 overflow-hidden">
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8 px-6" aria-label="Tabs">
          <button
            onClick={() => onFilterChange('employee')}
            className={`${
              activeFilter === 'employee'
                ? 'border-indigo-500 text-indigo-600 bg-indigo-50/50'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
            } whitespace-nowrap py-4 px-3 border-b-2 font-medium text-sm flex items-center space-x-2 transition-all duration-200 rounded-t-md`}
          >
            <Users className="h-5 w-5" />
            <span>Employee</span>
          </button>
          <button
            onClick={() => onFilterChange('location')}
            className={`${
              activeFilter === 'location'
                ? 'border-indigo-500 text-indigo-600 bg-indigo-50/50'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
            } whitespace-nowrap py-4 px-3 border-b-2 font-medium text-sm flex items-center space-x-2 transition-all duration-200 rounded-t-md`}
          >
            <MapPin className="h-5 w-5" />
            <span>Location</span>
          </button>
          <button
            onClick={() => onFilterChange('date')}
            className={`${
              activeFilter === 'date'
                ? 'border-indigo-500 text-indigo-600 bg-indigo-50/50'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
            } whitespace-nowrap py-4 px-3 border-b-2 font-medium text-sm flex items-center space-x-2 transition-all duration-200 rounded-t-md`}
          >
            <Calendar className="h-5 w-5" />
            <span>Date Range</span>
          </button>
          <button
            onClick={() => onFilterChange('anomalies')}
            className={`${
              activeFilter === 'anomalies'
                ? 'border-indigo-500 text-indigo-600 bg-indigo-50/50'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 hover:bg-gray-50'
            } whitespace-nowrap py-4 px-3 border-b-2 font-medium text-sm flex items-center space-x-2 transition-all duration-200 rounded-t-md`}
          >
            <AlertTriangle className="h-5 w-5" />
            <span>Anomalies</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
