
export enum TimeUnit {
  MINUTES = 'minutes',
  HOURS = 'hours'
}

export enum Theme {
  LIGHT = 'light',
  DARK = 'dark'
}

export interface ChimeSettings {
  interval: number;
  unit: TimeUnit;
}
