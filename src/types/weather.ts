// Core weather data types used throughout the application

export interface Coordinates {
  lat: number;
  lon: number;
}

export interface WeatherCondition {
  id: number;
  main: string;        // e.g. "Clouds", "Rain"
  description: string; // e.g. "overcast clouds"
  icon: string;        // OpenWeatherMap icon code
}

export interface CurrentWeather {
  city: string;
  country: string;
  coordinates: Coordinates;
  temperature: number;      // Celsius
  feelsLike: number;
  tempMin: number;
  tempMax: number;
  humidity: number;         // percentage
  pressure: number;         // hPa
  windSpeed: number;        // m/s
  windDeg: number;          // degrees
  windGust?: number;
  visibility: number;       // metres
  cloudiness: number;       // percentage
  uvIndex: number;
  sunrise: number;          // Unix timestamp
  sunset: number;
  timezone: number;         // UTC offset in seconds
  conditions: WeatherCondition[];
  fetchedAt: number;        // Unix timestamp of data fetch
}

export interface HourlyForecast {
  dt: number;              // Unix timestamp
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  pop: number;             // Probability of precipitation (0-1)
  conditions: WeatherCondition[];
}

export interface DailyForecast {
  dt: number;
  tempMin: number;
  tempMax: number;
  humidity: number;
  windSpeed: number;
  pop: number;
  uvIndex: number;
  conditions: WeatherCondition[];
  summary: string;
}

export interface WeatherForecast {
  city: string;
  country: string;
  coordinates: Coordinates;
  hourly: HourlyForecast[];  // Next 48 hours
  daily: DailyForecast[];    // Next 7 days
  fetchedAt: number;
}

export interface AirQuality {
  aqi: number;            // 1-5 (Good to Hazardous)
  components: {
    co: number;
    no2: number;
    o3: number;
    pm2_5: number;
    pm10: number;
  };
}

export interface WeatherAlert {
  senderName: string;
  event: string;
  start: number;
  end: number;
  description: string;
  tags: string[];
}

export interface SearchResult {
  name: string;
  country: string;
  state?: string;
  lat: number;
  lon: number;
}

// API response wrapper
export interface WeatherApiResponse<T> {
  data: T | null;
  error: string | null;
  cached: boolean;
  latencyMs: number;
}
