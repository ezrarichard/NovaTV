
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Menu, Search, Heart, Play, Globe } from 'lucide-react';
import { Channel, FilterState } from './types';
import { fetchInitialData, fetchCategory } from './services/iptvService';
import VideoPlayer from './components/VideoPlayer';
import ChannelCard from './components/ChannelCard';
import Sidebar from './components/Sidebar';
import FilterBar from './components/FilterBar';
import AboutPage from './components/AboutPage';

function App() {
  // Data State
  const [channels, setChannels] = useState<Record<string, Channel[]>>({}); // Cache by category
  const [allChannels, setAllChannels] = useState<Channel[]>([]); // Flattened list for filtering
  const [favorites, setFavorites] = useState<Channel[]>([]);
  const [history, setHistory] = useState<Channel[]>([]);
  
  // UI State
  const [filters, setFilters] = useState<FilterState>({
    category: 'All',
    searchQuery: ''
  });
  
  const [currentChannel, setCurrentChannel] = useState<Channel | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [featuredChannel, setFeaturedChannel] = useState<Channel | null>(null);
  
  // Pagination State
  const [visibleCount, setVisibleCount] = useState(100);

  // Filter Logic
  const filteredChannels = useMemo(() => {
    let result = allChannels;

    // 1. Filter by Category (if not 'All' and not special views)
    if (filters.category !== 'All' && filters.category !== 'Favorites' && filters.category !== 'Search' && filters.category !== 'About') {
       result = result.filter(c => c.category === filters.category);
    } else if (filters.category === 'Favorites') {
       result = favorites;
    }

    // 2. Search Query
    if (filters.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      result = result.filter(c => 
        c.name.toLowerCase().includes(q) || 
        c.category.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
      );
    }

    return result;
  }, [allChannels, filters, favorites]);

  // Initial Load
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        // Load persisted user data
        const savedFavs = localStorage.getItem('nova_favorites');
        if (savedFavs) setFavorites(JSON.parse(savedFavs));
        
        const savedHist = localStorage.getItem('nova_history');
        if (savedHist) setHistory(JSON.parse(savedHist));

        const savedFilters = localStorage.getItem('nova_filters');
        if (savedFilters) setFilters(prev => ({ ...prev, ...JSON.parse(savedFilters), searchQuery: '' }));

        // Fetch Initial Channels (Curated Categories)
        const data = await fetchInitialData();
        setChannels(data);
        
        // Flatten for global filtering
        const flat = Object.values(data).flat();
        // Remove duplicates based on ID
        const unique = Array.from(new Map(flat.map(item => [item.id, item])).values());
        setAllChannels(unique);
        
        // Set Featured
        const featuredPool = [...(data['Movies'] || []), ...(data['Entertainment'] || [])];
        if (featuredPool.length > 0) {
           setFeaturedChannel(featuredPool[Math.floor(Math.random() * featuredPool.length)]);
        } else {
           setFeaturedChannel({
              id: 'demo', name: 'Bloomberg TV', category: 'News', 
              url: 'https://live-bloomberg-us-east.SamsungTVPlus.com/master.m3u8', 
              logo: 'https://i.imgur.com/D4Q9k5w.png', language: ['eng'], country: 'US'
           });
        }

        // Background fetch "All" (English/INT) to populate filters better if 'All' is selected
        fetchCategory('All').then(all => {
            setAllChannels(prev => {
               const map = new Map(prev.map(c => [c.id, c]));
               all.forEach(c => map.set(c.id, c));
               return Array.from(map.values());
            });
        });

      } catch (e) {
        console.error("Failed to init", e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Persist Favorites
  useEffect(() => {
    localStorage.setItem('nova_favorites', JSON.stringify(favorites));
  }, [favorites]);

  // Persist History
  useEffect(() => {
    localStorage.setItem('nova_history', JSON.stringify(history));
  }, [history]);

  // Persist Filters (except search)
  useEffect(() => {
    const { searchQuery, ...rest } = filters;
    localStorage.setItem('nova_filters', JSON.stringify(rest));
  }, [filters]);

  // Reset pagination when filters change
  useEffect(() => {
    setVisibleCount(100);
    // Optional: Scroll to top of grid or page
    if (filters.category !== 'All') {
       window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [filters.category, filters.searchQuery]);

  // Handlers
  const handlePlay = useCallback((channel: Channel) => {
    setCurrentChannel(channel);
    setHistory(prev => {
      const filtered = prev.filter(c => c.id !== channel.id);
      return [channel, ...filtered].slice(0, 20);
    });
  }, []);

  const handleToggleFavorite = useCallback((channel: Channel) => {
    setFavorites(prev => {
      const exists = prev.find(c => c.id === channel.id);
      if (exists) return prev.filter(c => c.id !== channel.id);
      return [...prev, channel];
    });
  }, []);

  const updateFilter = (key: keyof FilterState, value: any) => {
     setFilters(prev => {
        const next = { ...prev, [key]: value };
        // Reset search if category changes
        if (key === 'category') next.searchQuery = '';
        return next;
     });
     
     if (key === 'category') {
        setSidebarOpen(false);
     }
  };

  const clearFilters = () => {
     setFilters({
        category: 'All',
        searchQuery: ''
     });
  };

  const removeFilter = (key: keyof FilterState) => {
     if (key === 'category') updateFilter('category', 'All');
     else updateFilter(key, key === 'searchQuery' ? '' : null);
  };

  // Player Navigation
  const handleNextChannel = () => {
    if (!currentChannel) return;
    const idx = filteredChannels.findIndex(c => c.id === currentChannel.id);
    if (idx !== -1 && idx < filteredChannels.length - 1) {
      handlePlay(filteredChannels[idx + 1]);
    } else if (filteredChannels.length > 0) {
       handlePlay(filteredChannels[0]);
    }
  };

  const handlePrevChannel = () => {
    if (!currentChannel) return;
    const idx = filteredChannels.findIndex(c => c.id === currentChannel.id);
    if (idx > 0) {
      handlePlay(filteredChannels[idx - 1]);
    } else if (filteredChannels.length > 0) {
       handlePlay(filteredChannels[filteredChannels.length - 1]);
    }
  };

  // --- Render Helpers ---

  const renderRow = (title: string, items: Channel[], isSpecial = false) => {
    if (!items || items.length === 0) return null;
    return (
      <div className="mb-8 animate-fade-in">
        <h2 className="text-xl font-semibold text-white mb-4 px-4 md:px-8 flex items-center gap-2">
          {isSpecial && <Heart className="text-nova-red" fill="currentColor" size={20}/>}
          {title}
        </h2>
        <div className="relative">
          <div className="flex gap-4 overflow-x-auto pb-4 px-4 md:px-8 no-scrollbar snap-x">
            {items.map(channel => (
              <ChannelCard 
                key={channel.id} 
                channel={channel} 
                isFavorite={favorites.some(f => f.id === channel.id)}
                onPlay={handlePlay}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
          <div className="absolute top-0 right-0 bottom-4 w-16 bg-gradient-to-l from-nova-900 to-transparent pointer-events-none md:block hidden" />
        </div>
      </div>
    );
  };

  const renderGrid = (items: Channel[]) => {
     if (items.length === 0) {
        return (
           <div className="flex flex-col items-center justify-center h-64 text-gray-500 mt-10">
              <Globe size={48} className="mb-4 opacity-20" />
              <p className="text-lg">No channels found matching your criteria.</p>
              <button onClick={clearFilters} className="mt-4 text-nova-red hover:underline">Clear Filters</button>
           </div>
        );
     }

     // Use visibleCount for pagination
     const displayItems = items.slice(0, visibleCount);

     return (
        <div className="px-4 md:px-8 pb-20">
           <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
              {displayItems.map(channel => (
                 <ChannelCard 
                    key={channel.id} 
                    channel={channel} 
                    isFavorite={favorites.some(f => f.id === channel.id)}
                    onPlay={handlePlay}
                    onToggleFavorite={handleToggleFavorite}
                 />
              ))}
           </div>
           {items.length > visibleCount && (
              <div className="mt-8 text-center">
                 <p className="text-gray-500 text-sm mb-2">Showing {displayItems.length} of {items.length} channels</p>
                 <button 
                    onClick={() => setVisibleCount(prev => prev + 50)}
                    className="bg-white/10 hover:bg-white/20 text-white px-6 py-2 rounded-full transition hover:scale-105 active:scale-95"
                 >
                    Load More
                 </button>
              </div>
           )}
        </div>
     );
  };

  const isHomeView = filters.category === 'All' && !filters.searchQuery;

  return (
    <div className="bg-nova-900 min-h-screen text-white font-sans selection:bg-nova-red selection:text-white">
      <Sidebar 
        filters={filters}
        onUpdateFilter={updateFilter}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      {/* Main Layout */}
      <div className="md:ml-64 transition-all duration-300">
        {/* Header */}
        <header className={`fixed top-0 right-0 left-0 md:left-64 z-20 transition-all duration-300 ${window.scrollY > 20 ? 'bg-nova-900/95 backdrop-blur-md shadow-md' : 'bg-gradient-to-b from-black/80 to-transparent'}`}>
          <div className="flex items-center justify-between px-4 py-4 md:px-8">
            <div className="flex items-center gap-4">
              <button onClick={() => setSidebarOpen(true)} className="md:hidden p-2 text-white">
                <Menu size={24} />
              </button>
              <span className="md:hidden text-xl font-bold text-white">Nova<span className="text-nova-red">TV</span></span>
            </div>
            
            {/* Top Search Bar (Global) */}
            <div className="flex-1 max-w-xl mx-4 hidden md:block">
               <div className="relative group">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-nova-red transition-colors" size={18}/>
                  <input 
                     type="text" 
                     placeholder="Search channels..." 
                     className="w-full bg-black/40 border border-white/10 rounded-full py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-nova-red/50 focus:bg-black/60 transition-all"
                     value={filters.searchQuery}
                     onChange={(e) => updateFilter('searchQuery', e.target.value)}
                  />
               </div>
            </div>

            <div className="flex items-center gap-4 md:gap-6">
               <button onClick={() => updateFilter('category', 'Search')} className="md:hidden hover:text-nova-red transition"><Search size={20} /></button>
            </div>
          </div>
        </header>

        <main className="pt-20">
           {/* Sticky Filter Bar */}
           <FilterBar 
              filters={filters}
              onClear={clearFilters}
              onRemoveFilter={removeFilter}
              resultCount={filteredChannels.length}
           />

           {loading ? (
             <div className="h-96 flex items-center justify-center">
               <div className="loader text-nova-red"></div>
             </div>
           ) : (
             <>
                {filters.category === 'About' ? (
                   <AboutPage />
                ) : isHomeView ? (
                   /* Home Dashboard View */
                   <div className="pb-20">
                      {/* Hero */}
                      {featuredChannel && (
                        <div className="relative h-[60vh] md:h-[70vh] w-full overflow-hidden mb-10">
                           <div className="absolute inset-0">
                              <img 
                                 src={featuredChannel.logo || 'https://images.unsplash.com/photo-1593784991095-a205069470b6?q=80&w=2070'} 
                                 className="w-full h-full object-cover opacity-50 blur-sm scale-110"
                                 alt="Hero" 
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-nova-900 via-nova-900/60 to-transparent" />
                              <div className="absolute inset-0 bg-gradient-to-r from-nova-900 via-nova-900/40 to-transparent" />
                           </div>
                           <div className="absolute bottom-0 left-0 p-6 md:p-16 w-full md:w-2/3 z-10 animate-fade-in-up">
                              <span className="bg-nova-red text-white text-[10px] md:text-xs font-bold px-2 py-1 rounded mb-4 inline-block uppercase tracking-wider">Featured Live</span>
                              <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-4 drop-shadow-xl leading-tight">
                                {featuredChannel.name}
                              </h1>
                              <div className="flex items-center gap-3 text-sm text-gray-300 mb-6">
                                 <span className="border border-gray-600 px-1 rounded uppercase">{featuredChannel.country}</span>
                                 <span>{featuredChannel.category}</span>
                                 <span className="text-green-400 font-bold">98% Match</span>
                              </div>
                              <div className="flex gap-4">
                                 <button 
                                    onClick={() => handlePlay(featuredChannel)}
                                    className="bg-white text-black px-6 md:px-8 py-3 rounded flex items-center gap-2 font-bold hover:bg-gray-200 transition transform hover:scale-105"
                                 >
                                    <Play fill="black" size={20} /> Play Now
                                 </button>
                                 <button 
                                    onClick={() => handleToggleFavorite(featuredChannel)}
                                    className="bg-white/20 backdrop-blur-md text-white px-6 md:px-8 py-3 rounded flex items-center gap-2 font-bold hover:bg-white/30 transition"
                                 >
                                    {favorites.some(f => f.id === featuredChannel.id) ? 'Remove' : 'My List'}
                                 </button>
                              </div>
                           </div>
                        </div>
                      )}
                      
                      {/* Featured Rows */}
                      {history.length > 0 && renderRow('Continue Watching', history)}
                      {favorites.length > 0 && renderRow('My List', favorites, true)}
                      {/* Curated Categories */}
                      {Object.entries(channels).map(([cat, items]) => renderRow(`${cat} Channels`, items))}
                   </div>
                ) : (
                   /* Filtered Grid View */
                   <div className="pt-8 animate-fade-in">
                      <h1 className="text-2xl font-bold text-white mb-6 px-4 md:px-8">
                         {filters.searchQuery ? `Results for "${filters.searchQuery}"` : 
                          filters.category !== 'All' ? `${filters.category} Channels` : 'Explore Channels'}
                      </h1>
                      {renderGrid(filteredChannels)}
                   </div>
                )}
             </>
           )}
        </main>
        
        {/* Video Overlay */}
        {currentChannel && (
          <VideoPlayer 
            channel={currentChannel} 
            onClose={() => setCurrentChannel(null)} 
            onNext={handleNextChannel}
            onPrev={handlePrevChannel}
          />
        )}
      </div>
    </div>
  );
}

export default App;
