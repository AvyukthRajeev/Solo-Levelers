import React from 'react';
import { X, Shield, Zap, Target, Heart, Brain } from 'lucide-react';
import type { UserProfile } from '../types';

interface PublicProfileModalProps {
  user: UserProfile & { name: string; id: string };
  onClose: () => void;
}

export const PublicProfileModal: React.FC<PublicProfileModalProps> = ({ user, onClose }) => {
  const shadowImages: Record<string, string> = {
    'igris': 'https://i.pinimg.com/736x/8f/3e/6e/8f3e6eb5f5b61e2b6a95f00be05b0c8b.jpg',
    'beru': 'https://i.pinimg.com/736x/e4/cc/f4/e4ccf4d80a15c3453b34db03407ab60c.jpg',
    'iron': 'https://i.pinimg.com/736x/88/58/05/8858055c5dfb5d4ab041357f864cfec5.jpg',
  };

  const statConfig = [
    { name: 'discipline', label: 'Discipline', icon: Shield, color: 'text-red-400', barColor: 'bg-red-500' },
    { name: 'consistency', label: 'Consistency', icon: Zap, color: 'text-yellow-400', barColor: 'bg-yellow-500' },
    { name: 'focus', label: 'Focus', icon: Target, color: 'text-purple-400', barColor: 'bg-purple-500' },
    { name: 'wellness', label: 'Wellness', icon: Heart, color: 'text-green-400', barColor: 'bg-green-500' },
    { name: 'productivity', label: 'Productivity', icon: Brain, color: 'text-blue-400', barColor: 'bg-blue-500' },
  ] as const;

  const selectedBadges = Array.from({ length: 5 }).map((_, i) => user.showcase?.badges?.[i] || null);
  const selectedShadows = Array.from({ length: 3 }).map((_, i) => user.showcase?.shadows?.[i] || null);

  const allSlots = [
    { type: 'badge', index: 0, val: selectedBadges[0] },
    { type: 'badge', index: 1, val: selectedBadges[1] },
    { type: 'badge', index: 2, val: selectedBadges[2] },
    { type: 'badge', index: 3, val: selectedBadges[3] },
    { type: 'badge', index: 4, val: selectedBadges[4] },
    { type: 'shadow', index: 0, val: selectedShadows[0] },
    { type: 'shadow', index: 1, val: selectedShadows[1] },
    { type: 'shadow', index: 2, val: selectedShadows[2] },
  ];

  const leftSlots = allSlots.slice(0, 4);
  const rightSlots = allSlots.slice(4, 8);

  const renderSlot = (slot: typeof allSlots[0]) => {
    const isEquipped = !!slot.val;
    const isShadow = slot.type === 'shadow';
    const rarityColor = isShadow ? 'border-purple-400/80 shadow-[0_0_15px_rgba(168,85,247,0.4)]' : 'border-blue-400/80 shadow-[0_0_15px_rgba(96,165,250,0.4)]';
    const bgImage = isShadow && isEquipped && typeof slot.val === 'string' ? shadowImages[slot.val] : undefined;

    return (
      <div key={`${slot.type}-${slot.index}`} className="relative group">
        <div className={`w-14 h-14 md:w-20 md:h-20 rounded-xl border-2 ${isEquipped ? rarityColor : 'border-gray-800/80 bg-gray-900/50'} bg-black/80 backdrop-blur-md relative overflow-hidden flex items-center justify-center transition-all`}>
          
          {isEquipped && (
            <div className={`absolute inset-0 opacity-20 ${isShadow ? 'bg-purple-500' : 'bg-blue-500'}`}></div>
          )}
          
          {bgImage ? (
            <img src={bgImage} alt={slot.val as string} className="absolute inset-0 w-full h-full object-cover opacity-90" />
          ) : (
            isEquipped && (
              <span className={`font-black text-[9px] md:text-xs text-center leading-tight ${isShadow ? 'text-purple-300' : 'text-blue-300'} drop-shadow-lg p-1 z-10 uppercase`}>
                {slot.val}
              </span>
            )
          )}

          {isEquipped && (
            <div className="absolute bottom-1 right-1 text-[7px] md:text-[9px] font-black text-white/90 bg-black/80 px-1.5 py-0.5 rounded backdrop-blur-md border border-white/20 z-20 uppercase">
              {isShadow ? 'SHDW' : 'ARTF'}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 bg-black/80 backdrop-blur-md fade-in">
      <div className="relative w-full max-w-[1400px] h-full max-h-[90vh] bg-[#080d17] rounded-3xl border border-blue-900/40 shadow-[0_0_80px_rgba(30,58,138,0.3)] flex flex-col text-white font-sans overflow-hidden">
        
        {/* Backgrounds */}
        <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_50%_30%,_rgba(30,58,138,0.2),_rgba(8,13,23,1)_70%)]"></div>

        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 z-50 p-2 rounded bg-white/5 hover:bg-red-500 text-gray-400 hover:text-white transition-colors border border-white/10"
        >
          <X size={20} />
        </button>

        {/* Header */}
        <div className="p-6 md:p-8 relative z-20 pb-0">
          <h2 className="text-2xl font-black text-gray-100 uppercase tracking-widest drop-shadow-[0_2px_10px_rgba(255,255,255,0.1)]">
            Hunter Profile
          </h2>
        </div>

        {/* Main Content Layout */}
        <div className="flex-1 flex flex-col lg:flex-row p-3 md:p-8 gap-6 md:gap-8 relative z-10 overflow-y-auto overflow-x-hidden">
          
          {/* LEFT SECTION: Equipment & Character */}
          <div className="flex-1 flex flex-col justify-center items-center relative min-h-[320px] md:min-h-[400px]">
            
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[220px] h-[220px] md:w-[450px] md:h-[450px] bg-blue-600/10 rounded-full blur-[80px]"></div>

            {/* Left Equip Slots */}
            <div className="flex lg:flex-col gap-2 md:gap-4 z-20 mb-3 lg:mb-0 lg:absolute lg:left-8 lg:top-1/2 lg:-translate-y-1/2">
              {leftSlots.map((slot) => renderSlot(slot))}
            </div>

            {/* Center Character Model */}
            <div className="relative flex flex-col items-center justify-center z-10 w-44 sm:w-60 md:w-[350px] h-[280px] sm:h-[350px] md:h-[500px]">
              <img 
                src={user.photoUrl || "/neon_pfp.png"} 
                alt="Hunter" 
                className="w-full h-full object-contain filter drop-shadow-[0_0_20px_rgba(255,255,255,0.15)]"
                style={{ maskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)', WebkitMaskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)' }}
              />
              
              <div className="absolute bottom-2 flex flex-col items-center w-full">
                 <h2 className="text-2xl md:text-4xl font-black tracking-widest text-white drop-shadow-xl text-center w-full px-2">
                   {user.name}
                 </h2>
                 <div className="mt-1 md:mt-2 text-blue-300 font-bold tracking-widest text-[10px] md:text-xs uppercase bg-blue-950/80 px-3 md:px-4 py-1 md:py-1.5 rounded-full border border-blue-500/30 backdrop-blur-md shadow-lg flex items-center gap-2">
                   {user.rankTitle || 'E-Rank Novice'}
                 </div>
              </div>
            </div>

            {/* Right Equip Slots */}
            <div className="flex lg:flex-col gap-2 md:gap-4 z-20 mt-3 lg:mt-0 lg:absolute lg:right-8 lg:top-1/2 lg:-translate-y-1/2">
              {rightSlots.map((slot) => renderSlot(slot))}
            </div>

          </div>

          {/* RIGHT SECTION: Stats Panel */}
          <div className="w-full lg:w-[380px] flex flex-col">
            
            <div className="bg-[#0c1424]/80 backdrop-blur-xl border border-blue-900/40 shadow-2xl rounded-2xl p-6 flex flex-col h-full relative overflow-hidden">
              
              <div className="pb-4 border-b border-blue-900/50 mb-6">
                <h3 className="text-blue-400 font-bold tracking-widest uppercase text-xs mb-2">
                  Hunter Status
                </h3>
                <div className="flex justify-between items-end">
                  <span className="text-gray-400 text-sm font-medium">Level</span>
                  <span className="text-3xl font-black text-white">{user.level || 1}</span>
                </div>
              </div>

              <div className="flex-1 flex flex-col gap-5 overflow-y-auto pr-2">
                 {statConfig.map(stat => {
                   const statValue = user.stats?.[stat.name as keyof typeof user.stats] || 0;
                   const progress = Math.min((statValue / 100) * 100, 100);

                   return (
                     <div key={stat.name} className="flex flex-col gap-1.5">
                       <div className="flex justify-between items-center">
                         <span className="text-sm font-bold text-gray-200 flex items-center gap-2">
                           <stat.icon size={16} className={stat.color} /> {stat.label}
                         </span>
                         <span className="text-lg font-bold text-white w-8 text-right">{statValue}</span>
                       </div>
                       
                       <div className="w-full h-1.5 bg-gray-900 rounded-full overflow-hidden">
                         <div 
                           className={`h-full ${stat.barColor} transition-all duration-500`}
                           style={{ width: `${progress}%` }}
                         ></div>
                       </div>
                       <p className="text-[11px] text-gray-500">
                         Effect: +{(statValue * 2).toFixed(1)}% modifier
                       </p>
                     </div>
                   );
                 })}
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
