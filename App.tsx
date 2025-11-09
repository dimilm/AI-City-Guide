import React, { useState, useEffect, useCallback, useRef } from 'react';
import type { TourConfig, Sight, Position } from './types';
import { TourMode } from './types';
import SetupScreen from './components/SetupScreen';
import TourScreen from './components/TourScreen';
import { generateTourPlan, generateAudioGuide, findNearbySight } from './services/geminiService';
import { DISTANCE_THRESHOLD_METERS } from './constants';

type AppState = 'setup' | 'generating' | 'active' | 'finished' | 'error';

// --- Utility Functions ---

// Base64 decoding
function decode(base64: string): Uint8Array {
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Decode raw PCM audio data
async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
): Promise<AudioBuffer> {
  const sampleRate = 24000; // Gemini TTS sample rate
  const numChannels = 1;
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  const channelData = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    channelData[i] = dataInt16[i] / 32768.0;
  }
  return buffer;
}

// Haversine formula to calculate distance
function calculateDistance(pos1: Position, pos2: Position): number {
  const R = 6371e3; // metres
  const φ1 = pos1.latitude * Math.PI / 180;
  const φ2 = pos2.latitude * Math.PI / 180;
  const Δφ = (pos2.latitude - pos1.latitude) * Math.PI / 180;
  const Δλ = (pos2.longitude - pos1.longitude) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // in metres
}

// --- App Component ---

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('setup');
  const [error, setError] = useState<string | null>(null);
  
  const [tourConfig, setTourConfig] = useState<TourConfig | null>(null);
  const [tourPlan, setTourPlan] = useState<Sight[]>([]);
  const [currentSightIndex, setCurrentSightIndex] = useState(0);
  const [currentFoundSight, setCurrentFoundSight] = useState<Sight | null>(null);

  const [userPosition, setUserPosition] = useState<Position | null>(null);
  const [distanceToSight, setDistanceToSight] = useState<number|null>(null);
  
  const [isProcessingAudio, setIsProcessingAudio] = useState(false);
  const [statusMessage, setStatusMessage] = useState('Initializing your adventure...');

  const audioContextRef = useRef<AudioContext | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const processedSightsRef = useRef<Set<string>>(new Set());
  const isSearchingRef = useRef(false);
  const lastSearchTimeRef = useRef(0);

  const cleanupGeoWatch = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  const resetState = useCallback(() => {
      setAppState('setup');
      setError(null);
      setTourConfig(null);
      setTourPlan([]);
      setCurrentSightIndex(0);
      setCurrentFoundSight(null);
      setUserPosition(null);
      setDistanceToSight(null);
      setIsProcessingAudio(false);
      setStatusMessage('Initializing...');
      processedSightsRef.current.clear();
      cleanupGeoWatch();
      if(audioContextRef.current && audioContextRef.current.state !== 'closed') {
          audioContextRef.current.close();
      }
      audioContextRef.current = null;
  }, [cleanupGeoWatch]);

  const handleStartTour = useCallback(async (config: TourConfig) => {
    setAppState('generating');
    setError(null);
    setTourConfig(config);
    try {
      if (config.mode === TourMode.TOUR) {
        const plan = await generateTourPlan(config);
        setTourPlan(plan);
        setStatusMessage(`Let's head to the first sight: ${plan[0].name}`);
      } else {
        setStatusMessage('Started exploring. Move around to find points of interest!');
      }
      setAppState('active');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      setAppState('error');
    }
  }, []);

  const playAudio = useCallback(async (base64Audio: string) => {
    if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const audioContext = audioContextRef.current;
    
    try {
      const decodedData = decode(base64Audio);
      const audioBuffer = await decodeAudioData(decodedData, audioContext);
      
      const source = audioContext.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(audioContext.destination);
      source.start();

      source.onended = () => {
        setIsProcessingAudio(false);
        if (tourConfig?.mode === TourMode.TOUR) {
            const nextIndex = currentSightIndex + 1;
            if (nextIndex < tourPlan.length) {
                setCurrentSightIndex(nextIndex);
                setStatusMessage(`Great! Now let's go to ${tourPlan[nextIndex].name}.`);
            } else {
                setAppState('finished');
            }
        } else {
            setCurrentFoundSight(null);
            setStatusMessage('That was interesting! Keep exploring to find more sights.');
        }
      };
    } catch (e) {
      console.error("Audio playback failed:", e);
      setIsProcessingAudio(false);
    }
  }, [currentSightIndex, tourPlan, tourConfig]);

  const triggerAudioForSight = useCallback(async (sight: Sight, config: TourConfig) => {
      if (isProcessingAudio || processedSightsRef.current.has(sight.name)) return;
      
      processedSightsRef.current.add(sight.name);
      setIsProcessingAudio(true);
      setStatusMessage(`Generating audio guide for ${sight.name}...`);
      
      try {
        const base64Audio = await generateAudioGuide(sight.name, config.language);
        setStatusMessage(`Playing audio for ${sight.name}...`);
        await playAudio(base64Audio);
      } catch (err) {
        console.error(err);
        setError(`Failed to get audio for ${sight.name}.`);
        setIsProcessingAudio(false);
        if (config.mode === TourMode.TOUR) {
            const nextIndex = currentSightIndex + 1;
            if(nextIndex < tourPlan.length) setCurrentSightIndex(nextIndex);
            else setAppState('finished');
        }
      }
  }, [currentSightIndex, isProcessingAudio, playAudio, tourPlan.length]);

  useEffect(() => {
    if (appState === 'active') {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          setUserPosition({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (err) => {
          console.error("Geolocation error:", err);
          setError("Geolocation is required for the tour. Please enable it and refresh.");
          setAppState('error');
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }
    return cleanupGeoWatch;
  }, [appState, cleanupGeoWatch]);


  useEffect(() => {
    if (appState !== 'active' || !userPosition || !tourConfig) return;

    // Tour Mode Logic
    if (tourConfig.mode === TourMode.TOUR) {
      if (tourPlan.length === 0) return;
      const currentSight = tourPlan[currentSightIndex];
      if (!currentSight) {
        setAppState('finished');
        return;
      }

      const distance = calculateDistance(userPosition, currentSight);
      setDistanceToSight(Math.round(distance));

      if (distance < DISTANCE_THRESHOLD_METERS) {
          triggerAudioForSight(currentSight, tourConfig);
      } else if (!isProcessingAudio) {
          setStatusMessage(`Head to ${currentSight.name}.`);
      }
    }

    // Explore Mode Logic
    if (tourConfig.mode === TourMode.EXPLORE) {
      if (isProcessingAudio || isSearchingRef.current || currentFoundSight) return;
      
      const now = Date.now();
      if (now - lastSearchTimeRef.current > 15000) { // Search every 15s
        lastSearchTimeRef.current = now;
        isSearchingRef.current = true;
        
        findNearbySight(userPosition, tourConfig.city, Array.from(processedSightsRef.current))
          .then(foundSight => {
            if (foundSight && !processedSightsRef.current.has(foundSight.name)) {
              setCurrentFoundSight(foundSight);
            }
          })
          .finally(() => {
            isSearchingRef.current = false;
          });
      }
    }

  }, [appState, userPosition, tourPlan, currentSightIndex, tourConfig, isProcessingAudio, triggerAudioForSight, currentFoundSight]);
  
  // Effect for handling found sight in Explore mode
  useEffect(() => {
    if(tourConfig?.mode === TourMode.EXPLORE && currentFoundSight && userPosition) {
        const distance = calculateDistance(userPosition, currentFoundSight);
        setDistanceToSight(Math.round(distance));

        if (distance < DISTANCE_THRESHOLD_METERS) {
            triggerAudioForSight(currentFoundSight, tourConfig);
        } else if (!isProcessingAudio) {
            setStatusMessage(`Nearby: ${currentFoundSight.name}. Get closer to hear more!`);
        }
    }
  }, [tourConfig, currentFoundSight, userPosition, isProcessingAudio, triggerAudioForSight]);


  const renderContent = () => {
    const currentSight = tourConfig?.mode === TourMode.TOUR ? tourPlan[currentSightIndex] : currentFoundSight;

    switch (appState) {
      case 'generating':
      case 'setup':
        return <SetupScreen onStartTour={handleStartTour} isLoading={appState === 'generating'} />;
      case 'active':
        return tourConfig ? <TourScreen 
          config={tourConfig}
          sights={tourPlan} 
          currentSightIndex={currentSightIndex}
          currentSight={currentSight}
          onEndTour={resetState}
          statusMessage={statusMessage}
          distanceToSight={distanceToSight}
        /> : null; // Should not happen
      case 'finished':
        return (
            <div className="min-h-screen flex flex-col items-center justify-center text-center p-4 bg-brand-dark animate-fade-in">
                <h1 className="text-4xl font-bold text-white mb-4">Tour Complete!</h1>
                <p className="text-lg text-brand-gray mb-8">We hope you enjoyed your tour of {tourConfig?.city}.</p>
                <button onClick={resetState} className="bg-brand-blue text-white font-bold py-3 px-6 rounded-lg hover:bg-opacity-80 transition-colors">
                    Start a New Tour
                </button>
            </div>
        );
      case 'error':
        return (
            <div className="min-h-screen flex flex-col items-center justify-center text-center p-4 bg-brand-dark animate-fade-in">
                <h1 className="text-4xl font-bold text-red-500 mb-4">An Error Occurred</h1>
                <p className="text-lg text-brand-gray mb-8">{error || 'Something went wrong.'}</p>
                <button onClick={resetState} className="bg-brand-blue text-white font-bold py-3 px-6 rounded-lg hover:bg-opacity-80 transition-colors">
                    Try Again
                </button>
            </div>
        );
      default:
        return null;
    }
  };

  return <div className="font-sans">{renderContent()}</div>;
};

export default App;
