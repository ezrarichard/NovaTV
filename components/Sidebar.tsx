
import React, { useState } from 'react';
import { Home, Heart, MonitorPlay, Tv, Film, Music, Trophy, Globe, Play, ChevronDown, ChevronRight, Info } from 'lucide-react';
import { FilterState } from '../types';

interface SidebarProps {
  filters: FilterState;
  onUpdateFilter: (key: keyof FilterState, value: any) => void;
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  filters, 
  onUpdateFilter, 
  isOpen, 
  setIsOpen,
}) => {
  const [expandedSection, setExpandedSection] = useState<string | null>('Menu');
  
  const navItems = [
    { id: 'All', label: 'Home', icon: Home },
    { id: 'Favorites', label: 'My List', icon: Heart },
    { id: 'About', label: 'About & FAQ', icon: Info },
  ];

  const categories = [
    { id: 'Sports', label: 'Sports', icon: Trophy },
    { id: 'News', label: 'News', icon: Globe },
    { id: 'Movies', label: 'Movies', icon: Film },
    { id: 'Entertainment', label: 'TV Shows', icon: Tv },
    { id: 'Music', label: 'Music', icon: Music },
    { id: 'Kids', label: 'Kids', icon: MonitorPlay },
  ];

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  const isActive = (cat: string) => filters.category === cat;

  return (
    <>
      {/* Mobile Overlay */}
      <div 
        className={`fixed inset-0 bg-black/50 z-30 md:hidden transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsOpen(false)}
      />

      {/* Sidebar */}
      <div className={`fixed top-0 left-0 bottom-0 w-64 bg-black/95 border-r border-white/10 z-40 transform transition-transform duration-300 ease-in-out overflow-y-auto no-scrollbar ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-6 flex items-center gap-3 sticky top-0 bg-black/95 z-10">
          <div className="w-8 h-8 bg-gradient-to-br from-nova-red to-purple-600 rounded-lg flex items-center justify-center shadow-lg shadow-nova-red/20">
            <Play size={16} fill="white" className="text-white ml-0.5" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Nova<span className="text-nova-red">TV</span></h1>
        </div>

        <div className="px-3 py-2 space-y-6">
          
          {/* Main Menu */}
          <div>
            <button 
              onClick={() => toggleSection('Menu')} 
              className="w-full flex items-center justify-between text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 px-3 hover:text-white transition"
            >
              Menu
              {expandedSection === 'Menu' ? <ChevronDown size={14}/> : <ChevronRight size={14}/>}
            </button>
            
            {expandedSection === 'Menu' && (
              <div className="space-y-1 animate-fade-in">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      onUpdateFilter('category', item.id);
                      if (window.innerWidth < 768) setIsOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive(item.id)
                        ? 'bg-nova-red text-white shadow-lg shadow-nova-red/20' 
                        : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <item.icon size={18} />
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Categories */}
          <div>
            <button 
               onClick={() => toggleSection('Categories')} 
               className="w-full flex items-center justify-between text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 px-3 hover:text-white transition"
            >
              Categories
              {expandedSection === 'Categories' ? <ChevronDown size={14}/> : <ChevronRight size={14}/>}
            </button>
            
            {expandedSection === 'Categories' && (
              <div className="space-y-1 animate-fade-in">
                {categories.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      onUpdateFilter('category', item.id);
                      if (window.innerWidth < 768) setIsOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive(item.id)
                        ? 'bg-white/10 text-white border-l-4 border-nova-red' 
                        : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <item.icon size={18} />
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;