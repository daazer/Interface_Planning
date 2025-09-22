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
        {/* Desktop Navigation - Single Row */}
        <nav className="-mb-px hidden md:flex space-x-8 px-6" aria-label="Tabs">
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

        {/* Mobile Navigation - Two Rows */}
        <div className="md:hidden px-4 py-3">
          <div className="grid grid-cols-2 gap-2">
            {/* First Row */}
            <button
              onClick={() => onFilterChange('employee')}
              className={`${
                activeFilter === 'employee'
                  ? 'bg-indigo-100 text-indigo-700 border-indigo-300'
                  : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
              } border rounded-lg py-3 px-3 font-medium text-sm flex items-center justify-center space-x-2 transition-all duration-200 touch-manipulation`}
            >
              <Users className="h-4 w-4" />
              <span>Employee</span>
            </button>
            <button
              onClick={() => onFilterChange('location')}
              className={`${
                activeFilter === 'location'
                  ? 'bg-indigo-100 text-indigo-700 border-indigo-300'
                  : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
              } border rounded-lg py-3 px-3 font-medium text-sm flex items-center justify-center space-x-2 transition-all duration-200 touch-manipulation`}
            >
              <MapPin className="h-4 w-4" />
              <span>Location</span>
            </button>
            
            {/* Second Row */}
            <button
              onClick={() => onFilterChange('date')}
              className={`${
                activeFilter === 'date'
                  ? 'bg-indigo-100 text-indigo-700 border-indigo-300'
                  : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
              } border rounded-lg py-3 px-3 font-medium text-sm flex items-center justify-center space-x-2 transition-all duration-200 touch-manipulation`}
            >
              <Calendar className="h-4 w-4" />
              <span className="truncate">Date Range</span>
            </button>
            <button
              onClick={() => onFilterChange('anomalies')}
              className={`${
                activeFilter === 'anomalies'
                  ? 'bg-indigo-100 text-indigo-700 border-indigo-300'
                  : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
              } border rounded-lg py-3 px-3 font-medium text-sm flex items-center justify-center space-x-2 transition-all duration-200 touch-manipulation`}
            >
              <AlertTriangle className="h-4 w-4" />
              <span>Anomalies</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
