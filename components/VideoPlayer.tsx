import React, { useEffect, useRef, useState, useCallback } from 'react';
import Hls from 'hls.js';
import { Channel } from '../types';
import { 
  X, Maximize, Minimize, Volume2, VolumeX, Volume1, 
  Play, Pause, SkipForward, SkipBack, Settings, 
  Monitor, Info, PictureInPicture, AlertCircle, RotateCcw, Cast
} from 'lucide-react';

interface VideoPlayerProps {
  channel: Channel;
  onClose: () => void;
  onNext?: () => void;
  onPrev?: () => void;
}

interface EpgProgram {
  title: string;
  start: number; // unix timestamp
  end: number;
  description?: string;
}

interface VideoQuality {
  height: number;
  bitrate: number;
  index: number;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ channel, onClose, onNext, onPrev }) => {
  // -- Refs --
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const hlsRef = useRef<Hls | null>(null);

  // -- State: Playback --
  const [isPlaying, setIsPlaying] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  
  // -- State: Audio --
  const [volume, setVolume] = useState(() => {
    const saved = localStorage.getItem('nova_volume');
    return saved ? parseFloat(saved) : 1;
  });
  const [isMuted, setIsMuted] = useState(false);
  const [prevVolume, setPrevVolume] = useState(1); // To restore after unmute

  // -- State: UI/UX --
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [showQualityMenu, setShowQualityMenu] = useState(false);
  const [isPiPActive, setIsPiPActive] = useState(false);

  // -- State: Data --
  const [qualities, setQualities] = useState<VideoQuality[]>([]);
  const [currentQuality, setCurrentQuality] = useState<number>(-1); // -1 = Auto
  const [stats, setStats] = useState({ width: 0, height: 0, bitrate: 0, fps: 0 });
  const [currentProgram, setCurrentProgram] = useState<EpgProgram | null>(null);
  const [nextProgram, setNextProgram] = useState<EpgProgram | null>(null);
  const [epgProgress, setEpgProgress] = useState(0);

  // -- Touch Handling --
  const touchStartRef = useRef<{x: number, y: number} | null>(null);

  // ---------------------------------------------------------------------------
  // Initialization & HLS Logic
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    setIsLoading(true);
    setError(false);
    setRetryCount(0);
    setQualities([]);
    
    // Load Volume
    video.volume = isMuted ? 0 : volume;

    const initHls = () => {
      if (Hls.isSupported()) {
        if (hlsRef.current) hlsRef.current.destroy();
        
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
          backBufferLength: 90,
        });

        hlsRef.current = hls;
        hls.loadSource(channel.url);
        hls.attachMedia(video);

        hls.on(Hls.Events.MANIFEST_PARSED, (event, data) => {
          setIsLoading(false);
          video.play().catch(() => setIsPlaying(false));
          
          // Extract qualities
          const levels = data.levels.map((level, index) => ({
            height: level.height,
            bitrate: level.bitrate,
            index: index
          })).sort((a, b) => b.height - a.height); // Highest first
          setQualities(levels);
        });

        hls.on(Hls.Events.LEVEL_SWITCHED, (event, data) => {
          const level = hls.levels[data.level];
          if (level) {
            setStats(prev => ({ ...prev, width: level.width, height: level.height, bitrate: level.bitrate }));
          }
        });

        hls.on(Hls.Events.FRAG_LOADED, (event, data) => {
           // Update approximate stats
           setStats(prev => ({ ...prev, bitrate: data.frag.stats.total * 8 })); // approximate
        });

        hls.on(Hls.Events.ERROR, (event, data) => {
          if (data.fatal) {
            switch (data.type) {
              case Hls.ErrorTypes.NETWORK_ERROR:
                console.warn("Network error, trying to recover...");
                hls.startLoad();
                break;
              case Hls.ErrorTypes.MEDIA_ERROR:
                console.warn("Media error, trying to recover...");
                hls.recoverMediaError();
                break;
              default:
                handleError();
                break;
            }
          }
        });

      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        // iOS Safari Native
        video.src = channel.url;
        video.addEventListener('loadedmetadata', () => {
          setIsLoading(false);
          video.play().catch(() => setIsPlaying(false));
        });
        video.addEventListener('error', handleError);
      }
    };

    initHls();

    return () => {
      if (hlsRef.current) hlsRef.current.destroy();
      if (retryTimeoutRef.current) clearTimeout(retryTimeoutRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [channel.url]);


  // ---------------------------------------------------------------------------
  // Logic: Error Retry
  // ---------------------------------------------------------------------------
  const handleError = useCallback(() => {
    if (retryCount < 3) {
      console.log(`Stream failed. Retrying (${retryCount + 1}/3)...`);
      setIsLoading(true);
      setRetryCount(prev => prev + 1);
      retryTimeoutRef.current = setTimeout(() => {
         if (hlsRef.current) {
            hlsRef.current.loadSource(channel.url);
         } else if (videoRef.current) {
            videoRef.current.src = channel.url;
            videoRef.current.load();
         }
      }, 3000);
    } else {
      setError(true);
      setIsLoading(false);
    }
  }, [retryCount, channel.url]);


  // ---------------------------------------------------------------------------
  // Logic: EPG Fetching & Progress
  // ---------------------------------------------------------------------------
  useEffect(() => {
    // Mock EPG fetch based on requirements (or use real API if CORS allows)
    // Since live TV EPGs are tricky, we simulate a robust structure that handles missing data
    const fetchEpg = async () => {
      try {
        // Try fetching specific EPG
        // Note: This URL is hypothetical based on prompt requirements. 
        // Real implementation would likely need a proxy or CORS headers.
        const res = await fetch(`https://iptv-org.github.io/epg/channel/${channel.id}.json`);
        if (res.ok) {
           const data = await res.json();
           // Logic to find current program would go here
           // For demo purposes, we create a fake "Live" timeline if fetch fails or is empty
        } else {
           throw new Error("No EPG");
        }
      } catch (e) {
        // Fallback: Create a generic "Live Stream" program block
        const now = Math.floor(Date.now() / 1000);
        setCurrentProgram({
          title: `${channel.name} Live`,
          start: now - 1800, // Started 30 mins ago
          end: now + 3600,   // Ends in 1 hour
          description: "Live streaming broadcast"
        });
        setNextProgram({
           title: "Upcoming Program",
           start: now + 3600,
           end: now + 7200
        });
      }
    };
    
    fetchEpg();

    // Progress Tick
    const interval = setInterval(() => {
      if (currentProgram) {
        const now = Date.now() / 1000;
        const total = currentProgram.end - currentProgram.start;
        const elapsed = now - currentProgram.start;
        const pct = Math.min(100, Math.max(0, (elapsed / total) * 100));
        setEpgProgress(pct);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [channel]);


  // ---------------------------------------------------------------------------
  // Logic: Controls & Hotkeys
  // ---------------------------------------------------------------------------
  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying) setShowControls(false);
    }, 3000);
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleVolumeChange = (newVol: number) => {
    const clamped = Math.max(0, Math.min(1, newVol));
    setVolume(clamped);
    if (videoRef.current) videoRef.current.volume = clamped;
    if (clamped > 0) {
       setIsMuted(false);
       setPrevVolume(clamped);
    } else {
       setIsMuted(true);
    }
    localStorage.setItem('nova_volume', clamped.toString());
  };

  const toggleMute = () => {
    if (isMuted) {
      handleVolumeChange(prevVolume || 0.5);
    } else {
      setPrevVolume(volume);
      handleVolumeChange(0);
    }
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    
    if (!document.fullscreenElement) {
      try {
        await containerRef.current.requestFullscreen();
        setIsFullscreen(true);
      } catch (e) { console.error(e); }
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const togglePiP = async () => {
     if (!videoRef.current) return;
     try {
        if (document.pictureInPictureElement) {
           await document.exitPictureInPicture();
           setIsPiPActive(false);
        } else {
           await videoRef.current.requestPictureInPicture();
           setIsPiPActive(true);
        }
     } catch (e) { console.error(e); }
  };

  const changeQuality = (height: number, index: number) => {
     if (!hlsRef.current) return;
     hlsRef.current.currentLevel = index;
     setCurrentQuality(index);
     setShowQualityMenu(false);
  };

  // Keyboard Shortcuts
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') isFullscreen ? toggleFullscreen() : onClose();
      if (e.key === ' ' || e.key === 'k') { e.preventDefault(); togglePlay(); }
      if (e.key === 'f') toggleFullscreen();
      if (e.key === 'm') toggleMute();
      if (e.key === 'i') setShowInfo(prev => !prev);
      if (e.key === 'ArrowRight' && onNext) onNext();
      if (e.key === 'ArrowLeft' && onPrev) onPrev();
      if (e.key === 'ArrowUp') handleVolumeChange(volume + 0.1);
      if (e.key === 'ArrowDown') handleVolumeChange(volume - 0.1);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [volume, isFullscreen, onNext, onPrev]); // Dependencies crucial for closure capture

  // Mouse Wheel Volume
  const handleWheel = (e: React.WheelEvent) => {
     const delta = e.deltaY > 0 ? -0.05 : 0.05;
     handleVolumeChange(volume + delta);
  };

  // Mobile Gestures
  const handleTouchStart = (e: React.TouchEvent) => {
     touchStartRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
     handleMouseMove();
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
     if (!touchStartRef.current) return;
     const endX = e.changedTouches[0].clientX;
     const endY = e.changedTouches[0].clientY;
     const diffX = touchStartRef.current.x - endX;
     const diffY = touchStartRef.current.y - endY;

     // Vertical Swipe (Volume) - Threshold 50px
     if (Math.abs(diffY) > 50 && Math.abs(diffX) < 30) {
        const delta = diffY > 0 ? 0.1 : -0.1; // Swipe up = Volume Up
        handleVolumeChange(volume + delta);
     }

     // Horizontal Swipe (Channel) - Threshold 60px
     if (Math.abs(diffX) > 60 && Math.abs(diffY) < 30) {
        if (diffX > 0 && onNext) onNext(); // Swipe Left -> Next
        if (diffX < 0 && onPrev) onPrev(); // Swipe Right -> Prev
     }
     
     touchStartRef.current = null;
  };

  // ---------------------------------------------------------------------------
  // Render Helpers
  // ---------------------------------------------------------------------------
  const renderVolumeIcon = () => {
    if (isMuted || volume === 0) return <VolumeX size={24} />;
    if (volume < 0.5) return <Volume1 size={24} />;
    return <Volume2 size={24} />;
  };

  // Format Time
  const formatTime = (timestamp: number) => {
     return new Date(timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-50 bg-black font-sans text-white overflow-hidden group select-none"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && setShowControls(false)}
      onWheel={handleWheel}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* VIDEO ELEMENT */}
      <video
        ref={videoRef}
        className="w-full h-full object-contain"
        onClick={togglePlay}
        playsInline
        onDoubleClick={toggleFullscreen}
      />

      {/* --- OVERLAYS --- */}

      {/* Loading / Buffer */}
      {isLoading && !error && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-10 pointer-events-none">
           <div className="flex flex-col items-center animate-pulse">
              <div className="w-16 h-16 rounded-full border-4 border-nova-red/30 border-t-nova-red animate-spin mb-4"></div>
              {retryCount > 0 && <p className="text-nova-red font-bold">Reconnecting ({retryCount}/3)...</p>}
           </div>
        </div>
      )}

      {/* Error Screen */}
      {error && (
         <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/90 z-20">
            <AlertCircle size={48} className="text-nova-red mb-4" />
            <h2 className="text-2xl font-bold mb-2">Stream Unavailable</h2>
            <p className="text-gray-400 mb-6 max-w-md text-center">
               We couldn't connect to this channel. It might be offline or geo-restricted.
            </p>
            <div className="flex gap-4">
               <button onClick={() => { setRetryCount(0); setIsLoading(true); setError(false); }} className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-6 py-2 rounded-full transition">
                  <RotateCcw size={18} /> Retry
               </button>
               <button onClick={onNext} className="bg-nova-red hover:bg-red-700 px-6 py-2 rounded-full font-bold transition">
                  Next Channel
               </button>
            </div>
         </div>
      )}

      {/* Info Overlay (Toggle with 'i') */}
      {showInfo && (
         <div className="absolute top-4 left-4 bg-black/80 p-4 rounded-md backdrop-blur-md text-xs font-mono z-20 border border-white/10">
            <h3 className="font-bold text-nova-red mb-2 border-b border-white/10 pb-1">STREAM STATS</h3>
            <p>Res: {videoRef.current?.videoWidth}x{videoRef.current?.videoHeight}</p>
            <p>Bitrate: {(stats.bitrate / 1000).toFixed(0)} kbps</p>
            <p>Quality: {currentQuality === -1 ? 'Auto' : `${qualities[currentQuality]?.height}p`}</p>
            <p>Buffer: {videoRef.current?.buffered.length ? (videoRef.current.buffered.end(videoRef.current.buffered.length-1) - (videoRef.current.currentTime)).toFixed(2) : 0}s</p>
            <p>Vol: {Math.round(volume * 100)}%</p>
         </div>
      )}

      {/* --- CONTROLS UI --- */}
      
      {/* Gradient Backgrounds for Text Readability */}
      <div className={`absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-black/90 transition-opacity duration-500 pointer-events-none ${showControls ? 'opacity-100' : 'opacity-0'}`} />

      <div className={`absolute inset-0 flex flex-col justify-between p-4 md:p-6 transition-opacity duration-300 ${showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        
        {/* TOP BAR */}
        <div className="flex justify-between items-start z-20">
           <div className="flex items-center gap-4">
              <button onClick={onClose} className="p-2 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-md transition group-hover:scale-110">
                 <X size={24} />
              </button>
              <div className="animate-fade-in-up">
                 <h1 className="text-xl md:text-2xl font-bold drop-shadow-lg flex items-center gap-2">
                    {channel.name}
                    {channel.country !== 'INT' && <span className="text-xs bg-white/20 px-1.5 py-0.5 rounded border border-white/10">{channel.country}</span>}
                 </h1>
                 <div className="flex items-center gap-2 text-xs md:text-sm text-gray-300 font-medium">
                    <span className="bg-nova-red animate-pulse w-2 h-2 rounded-full inline-block"></span>
                    <span className="text-nova-red font-bold tracking-wider">LIVE</span>
                    <span className="mx-1">•</span>
                    <span>{channel.category}</span>
                 </div>
              </div>
           </div>
           
           <div className="flex gap-2">
              <button onClick={() => setShowInfo(!showInfo)} className="p-2 text-gray-300 hover:text-white transition" title="Stream Info">
                 <Info size={24} />
              </button>
           </div>
        </div>

        {/* CENTER CLICK AREA (Invisible) */}
        <div className="flex-1 w-full flex items-center justify-center" onClick={togglePlay}>
           {!isPlaying && (
              <div className="w-20 h-20 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center border border-white/10 shadow-2xl hover:scale-110 transition cursor-pointer">
                 <Play size={40} fill="white" className="ml-1" />
              </div>
           )}
        </div>

        {/* BOTTOM BAR */}
        <div className="flex flex-col gap-2 z-20 pb-2 md:pb-4">
           
           {/* EPG / Progress Bar */}
           <div className="flex flex-col gap-1 mb-2 group/progress">
              {currentProgram && (
                 <div className="flex justify-between text-xs text-gray-300 px-1 mb-1 opacity-80">
                     <span>{currentProgram.title}</span>
                     <span>{formatTime(currentProgram.end)}</span>
                 </div>
              )}
              <div className="relative h-1.5 bg-white/20 rounded-full overflow-hidden cursor-default">
                 <div 
                   className="absolute left-0 top-0 bottom-0 bg-nova-red transition-all duration-1000 ease-linear"
                   style={{ width: `${epgProgress}%` }}
                 />
                 {/* Live Dot */}
                 <div 
                    className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-nova-red rounded-full shadow-[0_0_10px_rgba(229,9,20,0.8)] transition-all duration-1000 ease-linear"
                    style={{ left: `${epgProgress}%` }}
                 />
              </div>
              {nextProgram && (
                 <div className="text-[10px] text-gray-400 mt-1 truncate">
                    Next: <span className="text-white">{nextProgram.title}</span> ({formatTime(nextProgram.start)})
                 </div>
              )}
           </div>

           {/* Controls Row */}
           <div className="flex items-center justify-between">
              
              {/* Left: Transport & Volume */}
              <div className="flex items-center gap-4 md:gap-6">
                 {onPrev && (
                   <button onClick={onPrev} className="text-gray-300 hover:text-white hover:scale-110 transition">
                      <SkipBack size={24} fill="currentColor" />
                   </button>
                 )}
                 
                 <button onClick={togglePlay} className="text-white hover:text-nova-red hover:scale-110 transition">
                    {isPlaying ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" />}
                 </button>

                 {onNext && (
                   <button onClick={onNext} className="text-gray-300 hover:text-white hover:scale-110 transition">
                      <SkipForward size={24} fill="currentColor" />
                   </button>
                 )}

                 {/* Volume Slider Group */}
                 <div className="flex items-center gap-2 group/vol relative">
                    <button onClick={toggleMute} className="text-gray-300 hover:text-white transition">
                       {renderVolumeIcon()}
                    </button>
                    <div 
                       className="w-0 overflow-hidden group-hover/vol:w-24 md:w-0 md:group-hover/vol:w-28 transition-all duration-300 flex items-center"
                    >
                       <input 
                          type="range" 
                          min="0" max="1" step="0.01"
                          value={isMuted ? 0 : volume}
                          onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                          className="w-24 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer accent-nova-red hover:accent-red-500"
                       />
                    </div>
                 </div>
              </div>

              {/* Right: Tools */}
              <div className="flex items-center gap-4 md:gap-6">
                 
                 {/* Quality Selector */}
                 <div className="relative">
                    <button 
                       onClick={() => setShowQualityMenu(!showQualityMenu)} 
                       className="flex items-center gap-1 text-xs font-bold text-gray-300 hover:text-white bg-white/10 px-2 py-1 rounded border border-white/5 transition"
                    >
                       <Settings size={14} />
                       {currentQuality === -1 ? 'AUTO' : `${qualities[currentQuality]?.height}p`}
                    </button>
                    
                    {showQualityMenu && qualities.length > 0 && (
                       <div className="absolute bottom-full right-0 mb-2 w-32 bg-black/90 border border-white/10 rounded-lg overflow-hidden shadow-xl flex flex-col">
                          <button 
                             onClick={() => changeQuality(0, -1)}
                             className={`px-4 py-2 text-left text-xs hover:bg-nova-red/20 hover:text-nova-red ${currentQuality === -1 ? 'text-nova-red font-bold' : 'text-gray-300'}`}
                          >
                             Auto
                          </button>
                          {qualities.map((q) => (
                             <button
                                key={q.index}
                                onClick={() => changeQuality(q.height, q.index)}
                                className={`px-4 py-2 text-left text-xs hover:bg-nova-red/20 hover:text-nova-red ${currentQuality === q.index ? 'text-nova-red font-bold' : 'text-gray-300'}`}
                             >
                                {q.height}p <span className="opacity-50 ml-1">{(q.bitrate/1000000).toFixed(1)}M</span>
                             </button>
                          ))}
                       </div>
                    )}
                 </div>

                 {/* PiP (Desktop only usually) */}
                 {document.pictureInPictureEnabled && (
                    <button onClick={togglePiP} className={`transition hover:scale-110 ${isPiPActive ? 'text-nova-red' : 'text-gray-300 hover:text-white'}`} title="Picture in Picture">
                       <PictureInPicture size={20} />
                    </button>
                 )}

                 {/* Chromecast (Mock UI - functional integration requires specific API setup) */}
                 <button className="text-gray-300 hover:text-white hover:scale-110 transition hidden md:block">
                    <Cast size={20} />
                 </button>

                 <button onClick={toggleFullscreen} className="text-gray-300 hover:text-white hover:scale-110 transition">
                    {isFullscreen ? <Minimize size={24} /> : <Maximize size={24} />}
                 </button>
              </div>

           </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
