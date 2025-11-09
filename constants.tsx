
import { Language, Transport } from './types';
import type { FC } from 'react';

export const LANGUAGES: Language[] = [Language.DE, Language.EN, Language.RU];
export const TRANSPORTS: Transport[] = [Transport.WALK, Transport.BIKE, Transport.CAR];

export const DISTANCE_THRESHOLD_METERS = 150;

export const LANGUAGE_VOICE_MAP: Record<Language, string> = {
    [Language.DE]: 'Kore', // Example, can be changed
    [Language.EN]: 'Puck', // Example, can be changed
    [Language.RU]: 'Charon' // Example, can be changed
};

export const LANGUAGE_PROMPT_MAP: Record<Language, string> = {
    [Language.DE]: 'Deutsch',
    [Language.EN]: 'English',
    [Language.RU]: 'Russisch',
};

export const TRANSPORT_PROMPT_MAP: Record<Transport, string> = {
    [Transport.WALK]: 'walking',
    [Transport.BIKE]: 'by bike',
    [Transport.CAR]: 'by car',
};

export const AppIcon: FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C8.13 2 5 5.13 5 9c0 4.17 4.42 9.92 6.24 12.11a1 1 0 0 0 1.52 0C14.58 18.92 19 13.17 19 9c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z" />
    </svg>
);

export const WalkIcon: FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M13.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM9.8 8.9L7 14.7V22h2v-6l2-4V8.1c-1.1-.4-2.2-.4-3.2.3zM18 7l-1.5 1.5L15 7l-1.5 1.5L12 7l-1.5 1.5L9 7l-1.5 1.5L6 7l-3 3v2l3 3 1.5-1.5L9 15l1.5-1.5L12 15l1.5-1.5L15 15l1.5-1.5L18 15l3-3v-2l-3-3z"/>
    </svg>
);

export const CarIcon: FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/>
    </svg>
);

export const BikeIcon: FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="currentColor">
        <path d="M15.5 5.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM5 12c-2.8 0-5 2.2-5 5s2.2 5 5 5 5-2.2 5-5-2.2-5-5-5zm0 8c-1.7 0-3-1.3-3-3s1.3-3 3-3 3 1.3 3 3-1.3 3-3 3zm14-8c-2.8 0-5 2.2-5 5s2.2 5 5 5 5-2.2 5-5-2.2-5-5-5zm0 8c-1.7 0-3-1.3-3-3s1.3-3 3-3 3 1.3 3 3-1.3 3-3 3zm-7-9.5c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zM5 12c-2.8 0-5 2.2-5 5s2.2 5 5 5 5-2.2 5-5-2.2-5-5-5zm0 8c-1.7 0-3-1.3-3-3s1.3-3 3-3 3 1.3 3 3-1.3 3-3 3zm14-8c-2.8 0-5 2.2-5 5s2.2 5 5 5 5-2.2 5-5-2.2-5-5-5zm0 8c-1.7 0-3-1.3-3-3s1.3-3 3-3 3 1.3 3 3-1.3 3-3 3zM10.2 9l-1.3 2.6c-1.1.2-2.1.8-2.9 1.5L4.5 9.5 3 11l2.5 2.5c-.3.8-.4 1.6-.4 2.5h2c0-.9.2-1.7.5-2.5l2.6 1.3c.7-.8 1.3-1.8 1.5-2.9L9 12.5 10.5 11l-2.6-1.3.7-1.4z"/>
    </svg>
);
