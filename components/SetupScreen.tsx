import React, { useState } from 'react';
import type { TourConfig } from '../types';
import { Language, Transport, TourMode } from '../types';
import { LANGUAGES, TRANSPORTS, AppIcon, WalkIcon, CarIcon, BikeIcon } from '../constants';

interface SetupScreenProps {
  onStartTour: (config: TourConfig) => void;
  isLoading: boolean;
}

const transportIcons: Record<Transport, React.ReactNode> = {
    [Transport.WALK]: <WalkIcon className="w-6 h-6" />,
    [Transport.CAR]: <CarIcon className="w-6 h-6" />,
    [Transport.BIKE]: <BikeIcon className="w-6 h-6" />,
};

const TOUR_MODES = [TourMode.TOUR, TourMode.EXPLORE];

const SetupScreen: React.FC<SetupScreenProps> = ({ onStartTour, isLoading }) => {
  const [city, setCity] = useState('Berlin');
  const [duration, setDuration] = useState(3);
  const [transport, setTransport] = useState<Transport>(Transport.WALK);
  const [language, setLanguage] = useState<Language>(Language.DE);
  const [mode, setMode] = useState<TourMode>(TourMode.TOUR);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (city.trim()) {
      onStartTour({ city, duration, transport, language, mode });
    }
  };

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-md mx-auto bg-[#2c2c2e] rounded-2xl shadow-lg p-8">
        <div className="flex flex-col items-center mb-8">
            <AppIcon className="w-16 h-16 text-brand-blue mb-4"/>
          <h1 className="text-3xl font-bold text-white">AI City Tour Guide</h1>
          <p className="text-brand-gray mt-2 text-center">Your personal guide to explore any city.</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-brand-gray mb-2">Choose Your Adventure</label>
            <div className="grid grid-cols-2 gap-3">
              {TOUR_MODES.map(m => (
                <button type="button" key={m} onClick={() => setMode(m)} className={`p-4 rounded-lg transition-colors duration-200 ${mode === m ? 'bg-brand-blue text-white' : 'bg-[#3a3a3c] text-brand-light-gray hover:bg-[#4a4a4c]'}`}>
                  <span className="font-semibold">{m}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="city" className="block text-sm font-medium text-brand-gray">City</label>
            <input
              id="city"
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g., Berlin"
              required
              className="mt-1 block w-full bg-[#3a3a3c] border-transparent rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-blue"
            />
          </div>

          <div>
            <label htmlFor="duration" className={`block text-sm font-medium transition-colors duration-300 ${mode === TourMode.EXPLORE ? 'text-gray-500' : 'text-brand-gray'}`}>Duration (hours)</label>
            <input
              id="duration"
              type="number"
              value={duration}
              onChange={(e) => setDuration(parseInt(e.target.value, 10))}
              min="1"
              max="12"
              required
              disabled={mode === TourMode.EXPLORE}
              className="mt-1 block w-full bg-[#3a3a3c] border-transparent rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-blue disabled:bg-[#303032] disabled:text-gray-500 disabled:cursor-not-allowed"
            />
          </div>

          <div>
             <label className="block text-sm font-medium text-brand-gray mb-2">Mode of Transport</label>
             <div className="grid grid-cols-3 gap-3">
                {TRANSPORTS.map(t => (
                    <button type="button" key={t} onClick={() => setTransport(t)} className={`flex flex-col items-center justify-center p-4 rounded-lg transition-colors duration-200 ${transport === t ? 'bg-brand-blue text-white' : 'bg-[#3a3a3c] text-brand-light-gray hover:bg-[#4a4a4c]'}`}>
                        {transportIcons[t]}
                        <span className="mt-2 text-sm">{t}</span>
                    </button>
                ))}
             </div>
          </div>

          <div>
            <label htmlFor="language" className="block text-sm font-medium text-brand-gray">Language</label>
            <select
              id="language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="mt-1 block w-full bg-[#3a3a3c] border-transparent rounded-lg py-3 px-4 text-white focus:outline-none focus:ring-2 focus:ring-brand-blue appearance-none"
            >
              {LANGUAGES.map(lang => <option key={lang} value={lang}>{lang}</option>)}
            </select>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-brand-blue text-white font-bold py-3 px-4 rounded-lg hover:bg-opacity-80 disabled:bg-brand-gray disabled:cursor-not-allowed flex items-center justify-center transition-all duration-300"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {mode === TourMode.TOUR ? 'Generating Tour...' : 'Starting Adventure...'}
              </>
            ) : 'Start My Adventure'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SetupScreen;
