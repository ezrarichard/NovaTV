import React, { useState } from 'react';
import { Channel } from '../types';
import { Play, Heart, Info } from 'lucide-react';

interface ChannelCardProps {
  channel: Channel;
  isFavorite: boolean;
  onPlay: (channel: Channel) => void;
  onToggleFavorite: (channel: Channel) => void;
}

const ChannelCard: React.FC<ChannelCardProps> = ({ channel, isFavorite, onPlay, onToggleFavorite }) => {
  const [imgError, setImgError] = useState(false);

  const handleImageError = () => {
    setImgError(true);
  };

  return (
    <div className="group relative flex-none w-48 md:w-64 aspect-video bg-nova-800 rounded-md overflow-hidden cursor-pointer transition-all duration-300 hover:scale-105 hover:z-10 hover:shadow-2xl hover:shadow-black/50">
      {/* Image / Fallback */}
      {imgError || !channel.logo ? (
        <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-nova-800 to-nova-700 p-4 text-center">
          <span className="text-2xl font-bold text-gray-600 select-none">{channel.name.substring(0, 2)}</span>
          <span className="text-xs text-gray-500 mt-2 truncate w-full">{channel.name}</span>
        </div>
      ) : (
        <img 
          src={channel.logo} 
          alt={channel.name} 
          className="w-full h-full object-cover opacity-80 group-hover:opacity-40 transition-opacity duration-300"
          onError={handleImageError}
          loading="lazy"
        />
      )}

      {/* Logo Overlay (Centered when hovering) */}
       <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
          <div 
            onClick={() => onPlay(channel)}
            className="w-12 h-12 rounded-full bg-nova-red/90 flex items-center justify-center mb-3 shadow-lg transform scale-0 group-hover:scale-100 transition-transform duration-300 delay-75"
          >
            <Play size={20} fill="white" className="ml-1 text-white" />
          </div>
          <h3 className="text-white font-bold text-sm text-center px-2 truncate w-full drop-shadow-lg">{channel.name}</h3>
          <p className="text-gray-300 text-xs">{channel.category}</p>
       </div>

       {/* Actions Row */}
       <div className="absolute bottom-0 left-0 right-0 p-3 flex justify-between items-center translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-gradient-to-t from-black/90 to-transparent">
          <button 
            onClick={(e) => { e.stopPropagation(); onToggleFavorite(channel); }}
            className="p-1.5 hover:bg-white/20 rounded-full transition"
          >
            <Heart size={16} className={isFavorite ? "text-nova-red fill-nova-red" : "text-white"} />
          </button>
          <div className="flex gap-2 text-xs text-gray-400 font-medium">
             {channel.country !== 'INT' && <span className="uppercase border border-gray-600 px-1 rounded">{channel.country}</span>}
             <span className="uppercase border border-gray-600 px-1 rounded">HD</span>
          </div>
       </div>
    </div>
  );
};

export default ChannelCard;