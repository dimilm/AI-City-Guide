export enum Language {
  DE = 'Deutsch',
  EN = 'English',
  RU = 'Русский',
}

export enum Transport {
  WALK = 'zu Fuß',
  CAR = 'mit dem Auto',
  BIKE = 'mit dem Fahrrad',
}

export enum TourMode {
  TOUR = 'Geplante Tour',
  EXPLORE = 'Freies Entdecken',
}

export interface TourConfig {
  city: string;
  duration: number;
  transport: Transport;
  language: Language;
  mode: TourMode;
}

export interface Sight {
  name: string;
  latitude: number;
  longitude: number;
  description?: string;
}

export interface Position {
  latitude: number;
  longitude: number;
}
