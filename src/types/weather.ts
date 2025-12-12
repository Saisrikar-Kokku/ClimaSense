// Weather data types

export interface Location {
    id?: string;
    name: string;
    lat: number;
    lon: number;
    country?: string;
    timezone?: string;
    admin1?: string; // State/Province
}

export interface CurrentWeather {
    temperature: number;
    feelsLike: number;
    humidity: number;
    pressure: number;
    cloudCover: number;
    visibility: number;
    dewPoint: number;
    uvIndex: number;
    windSpeed: number;
    windDirection: number;
    windGusts: number;
    precipitation: number;
    precipitationProbability: number;
    weatherCode: number;
    isDay: boolean;
    time: string;
}

export interface HourlyForecast {
    time: string;
    temperature: number;
    feelsLike: number;
    humidity: number;
    pressure: number;
    cloudCover: number;
    visibility: number;
    dewPoint: number;
    uvIndex: number;
    windSpeed: number;
    windDirection: number;
    windGusts: number;
    precipitation: number;
    precipitationProbability: number;
    weatherCode: number;
    isDay: boolean;
}

export interface DailyForecast {
    date: string;
    temperatureMax: number;
    temperatureMin: number;
    apparentTemperatureMax: number;
    apparentTemperatureMin: number;
    sunrise: string;
    sunset: string;
    uvIndexMax: number;
    precipitationSum: number;
    precipitationProbabilityMax: number;
    windSpeedMax: number;
    windGustsMax: number;
    windDirectionDominant: number;
    weatherCode: number;
}

export interface AirQuality {
    aqi: number;
    aqiCategory: string;
    pm25: number;
    pm10: number;
    o3: number;
    co: number;
    so2: number;
    no2: number;
    time: string;
}

export interface HourlyAirQuality {
    time: string;
    aqi: number;
    pm25: number;
    pm10: number;
    o3: number;
    co: number;
    so2: number;
    no2: number;
}

export interface WeatherData {
    location: Location;
    current: CurrentWeather;
    hourly: HourlyForecast[];
    daily: DailyForecast[];
    airQuality: AirQuality;
    hourlyAirQuality: HourlyAirQuality[];
}

export interface GeocodingResult {
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    country: string;
    country_code: string;
    admin1?: string;
    timezone: string;
}

// Weather code descriptions
export interface WeatherCondition {
    code: number;
    description: string;
    icon: string;
    iconNight?: string;
}

// AQI thresholds (US EPA)
export type AQICategory = 'Good' | 'Moderate' | 'Unhealthy for Sensitive Groups' | 'Unhealthy' | 'Very Unhealthy' | 'Hazardous';

export interface AQICategoryInfo {
    category: AQICategory;
    color: string;
    bgColor: string;
    textColor: string;
    advice: string;
}

// UV Index categories
export type UVCategory = 'Low' | 'Moderate' | 'High' | 'Very High' | 'Extreme';

export interface UVCategoryInfo {
    category: UVCategory;
    color: string;
    bgColor: string;
    maxExposure: string;
    advice: string;
}
