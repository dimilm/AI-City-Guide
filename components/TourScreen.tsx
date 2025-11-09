import React, { useEffect, useState } from 'react';
import type { Sight, Position, TourMode, TourConfig } from '../types';
import { TourMode as TourModeEnum } from '../types';

interface TourScreenProps {
  config: TourConfig;
  sights: Sight[];
  currentSightIndex: number;
  currentSight: Sight | null;
  onEndTour: () => void;
  statusMessage: string;
  distanceToSight: number | null;
}

const TourScreen: React.FC<TourScreenProps> = ({ config, sights, currentSightIndex, currentSight, onEndTour, statusMessage, distanceToSight }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000 * 60);
    return () => clearInterval(timer);
  }, []);

  const nextSight = config.mode === TourModeEnum.TOUR ? sights[currentSightIndex + 1] : null;

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col text-white animate-fade-in">
      <header className="p-4 flex justify-between items-center bg-[#1c1c1e]">
        <h1 className="text-xl font-bold">Your Tour in {config.city}</h1>
        <div className="text-right">
          <p className="font-semibold">{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
          <p className="text-sm text-brand-gray">{time.toLocaleDateString([], { weekday: 'long' })}</p>
        </div>
      </header>

      <main className="flex-grow p-4 md:p-6 flex flex-col">
        <div className="bg-[#2c2c2e] p-6 rounded-2xl shadow-lg mb-6">
          <p className="text-sm text-brand-light-blue font-semibold">
            {config.mode === TourModeEnum.TOUR ? 'CURRENTLY AT' : 'CURRENT DISCOVERY'}
          </p>
          <h2 className="text-3xl font-bold mt-1">{currentSight?.name || 'Starting Tour...'}</h2>
          {config.mode === TourModeEnum.TOUR && sights.length > 0 && (
            <div className="mt-4 h-2 bg-[#3a3a3c] rounded-full">
              <div className="h-2 bg-brand-blue rounded-full" style={{ width: `${(currentSightIndex / sights.length) * 100}%` }}></div>
            </div>
          )}
        </div>

        <div className="bg-[#2c2c2e] p-6 rounded-2xl shadow-lg mb-6 flex-grow flex flex-col justify-between">
          <div>
            <p className="text-sm text-brand-light-blue font-semibold">STATUS</p>
            <p className="text-lg mt-1 text-white">{statusMessage}</p>
          </div>
          {nextSight && (
            <div className="mt-6 border-t border-[#3a3a3c] pt-4">
              <p className="text-sm text-brand-gray">NEXT STOP</p>
              <p className="text-2xl font-semibold mt-1">{nextSight.name}</p>
              {distanceToSight !== null && (
                <p className="text-brand-light-blue mt-1">{distanceToSight} meters away</p>
              )}
            </div>
          )}
           {config.mode === TourModeEnum.TOUR && !nextSight && currentSight && (
            <div className="mt-6 border-t border-[#3a3a3c] pt-4 text-center">
              <p className="text-2xl font-semibold mt-1">This is the final destination!</p>
              <p className="text-brand-gray">Enjoy your time here.</p>
            </div>
          )}
           {config.mode === TourModeEnum.EXPLORE && distanceToSight !== null && currentSight && (
             <div className="mt-6 border-t border-[#3a3a3c] pt-4">
                <p className="text-brand-light-blue mt-1">{distanceToSight} meters away</p>
            </div>
           )}
        </div>
        
        {config.mode === TourModeEnum.TOUR && sights.length > 0 && (
          <div className="bg-[#2c2c2e] p-4 rounded-2xl shadow-lg">
            <h3 className="font-semibold mb-2 px-2 text-brand-gray">UPCOMING STOPS</h3>
            <ul className="space-y-1">
                  {sights.slice(currentSightIndex + 1).map((sight, index) => (
                      <li key={index} className="text-brand-light-gray p-2 rounded-lg">
                          <span className="text-brand-blue font-semibold mr-2">{currentSightIndex + index + 2}.</span> {sight.name}
                      </li>
                  ))}
              </ul>
          </div>
        )}
      </main>

      <footer className="p-4">
        <button
          onClick={onEndTour}
          className="w-full bg-red-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-red-600 transition-colors"
        >
          End Tour
        </button>
      </footer>
    </div>
  );
};

export default TourScreen;
