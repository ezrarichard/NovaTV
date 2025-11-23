
import React from 'react';
import { X, Filter, ChevronDown } from 'lucide-react';
import { FilterState } from '../types';

interface FilterBarProps {
  filters: FilterState;
  onClear: () => void;
  onRemoveFilter: (key: keyof FilterState) => void;
  resultCount: number;
}

const FilterBar: React.FC<FilterBarProps> = ({ 
  filters, 
  onClear, 
  onRemoveFilter, 
  resultCount
}) => {
  
  const hasFilters = filters.searchQuery || (filters.category !== 'All' && filters.category !== 'Favorites' && filters.category !== 'About');

  // Do not show filter bar on About page or clean Home page
  if (filters.category === 'About') return null;
  if (!hasFilters && filters.category === 'All') return null;

  return (
    <div className="sticky top-[72px] z-30 px-4 md:px-8 py-4 bg-nova-900/95 backdrop-blur supports-[backdrop-filter]:bg-nova-900/80 border-b border-white/5 transition-all">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        <div className="flex items-center flex-wrap gap-2">
          <div className="flex items-center gap-2 text-gray-400 text-sm mr-2">
             <Filter size={16} />
             <span>Filters:</span>
          </div>

          {/* Category Chip */}
          {filters.category !== 'All' && filters.category !== 'Favorites' && filters.category !== 'Search' && (
            <div className="bg-nova-red text-white text-sm px-3 py-1 rounded-full flex items-center gap-2 shadow-md animate-fade-in">
              <span>{filters.category}</span>
              <button onClick={() => onRemoveFilter('category')} className="hover:bg-black/20 rounded-full p-0.5">
                <X size={14} />
              </button>
            </div>
          )}

           {/* Search Chip */}
           {filters.searchQuery && (
             <div className="bg-blue-600 text-white text-sm px-3 py-1 rounded-full flex items-center gap-2 shadow-md animate-fade-in">
              <span>"{filters.searchQuery}"</span>
              <button onClick={() => onRemoveFilter('searchQuery')} className="hover:bg-black/20 rounded-full p-0.5">
                <X size={14} />
              </button>
            </div>
          )}

          {hasFilters && (
             <button 
                onClick={onClear}
                className="text-xs text-gray-400 hover:text-white underline ml-2"
             >
                Clear all
             </button>
          )}
        </div>

        <div className="flex items-center justify-between md:justify-end gap-4 text-sm text-gray-400">
           <span>{resultCount} Channels</span>
           <div className="flex items-center gap-1 cursor-pointer hover:text-white">
              <span>Sort by: Popularity</span>
              <ChevronDown size={14} />
           </div>
        </div>
      </div>
    </div>
  );
};

export default FilterBar;