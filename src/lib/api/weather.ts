import {
    CurrentWeather,
    HourlyForecast,
    DailyForecast,
    Location,
    WeatherData,
} from '@/types/weather';
import { getAirQuality } from './airQuality';
import { fetchWeatherAPIData, isWeatherAPIAvailable } from './weatherapi';

const BASE_URL = 'https://api.open-meteo.com/v1/forecast';

// Main function - tries WeatherAPI.com first (more accurate), falls back to Open-Meteo
export async function getWeatherData(location: Location): Promise<WeatherData & { dataSource: 'weatherapi' | 'openmeteo' }> {
    const { lat, lon } = location;

    // Try WeatherAPI.com first if API key is available
    if (isWeatherAPIAvailable()) {
        console.log('Using WeatherAPI.com (primary source)');
        try {
            const weatherAPIData = await fetchWeatherAPIData(lat, lon);
            if (weatherAPIData) {
                // Merge location name with fetched data
                return {
                    ...weatherAPIData,
                    location: {
                        ...weatherAPIData.location,
                        name: location.name || weatherAPIData.location.name,
                        admin1: location.admin1 || weatherAPIData.location.admin1,
                    },
                    dataSource: 'weatherapi',
                };
            }
        } catch (error) {
            console.error('WeatherAPI.com failed, falling back to Open-Meteo:', error);
        }
    }

    // Fallback to Open-Meteo
    console.log('Using Open-Meteo (fallback)');
    const openMeteoData = await getOpenMeteoWeatherData(location);
    return {
        ...openMeteoData,
        dataSource: 'openmeteo',
    };
}

// Open-Meteo implementation (fallback)

interface OpenMeteoResponse {
    latitude: number;
    longitude: number;
    timezone: string;
    timezone_abbreviation: string;
    elevation: number;
    current?: {
        time: string;
        temperature_2m: number;
        relative_humidity_2m: number;
        apparent_temperature: number;
        is_day: number;
        precipitation: number;
        weather_code: number;
        cloud_cover: number;
        pressure_msl: number;
        surface_pressure: number;
        wind_speed_10m: number;
        wind_direction_10m: number;
        wind_gusts_10m: number;
        visibility?: number;
        dew_point_2m?: number;
        uv_index?: number;
    };
    hourly?: {
        time: string[];
        temperature_2m: number[];
        relative_humidity_2m: number[];
        apparent_temperature: number[];
        precipitation_probability: number[];
        precipitation: number[];
        weather_code: number[];
        cloud_cover: number[];
        visibility: number[];
        dew_point_2m: number[];
        uv_index: number[];
        wind_speed_10m: number[];
        wind_direction_10m: number[];
        wind_gusts_10m: number[];
        surface_pressure: number[];
        is_day: number[];
    };
    daily?: {
        time: string[];
        weather_code: number[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
        apparent_temperature_max: number[];
        apparent_temperature_min: number[];
        sunrise: string[];
        sunset: string[];
        uv_index_max: number[];
        precipitation_sum: number[];
        precipitation_probability_max: number[];
        wind_speed_10m_max: number[];
        wind_gusts_10m_max: number[];
        wind_direction_10m_dominant: number[];
    };
}

async function getOpenMeteoWeatherData(location: Location): Promise<WeatherData> {
    const { lat, lon } = location;

    // Build query parameters
    const params = new URLSearchParams({
        latitude: lat.toString(),
        longitude: lon.toString(),
        current: [
            'temperature_2m',
            'relative_humidity_2m',
            'apparent_temperature',
            'is_day',
            'precipitation',
            'weather_code',
            'cloud_cover',
            'pressure_msl',
            'surface_pressure',
            'wind_speed_10m',
            'wind_direction_10m',
            'wind_gusts_10m',
        ].join(','),
        hourly: [
            'temperature_2m',
            'relative_humidity_2m',
            'apparent_temperature',
            'precipitation_probability',
            'precipitation',
            'weather_code',
            'cloud_cover',
            'visibility',
            'dew_point_2m',
            'uv_index',
            'wind_speed_10m',
            'wind_direction_10m',
            'wind_gusts_10m',
            'surface_pressure',
            'is_day',
        ].join(','),
        daily: [
            'weather_code',
            'temperature_2m_max',
            'temperature_2m_min',
            'apparent_temperature_max',
            'apparent_temperature_min',
            'sunrise',
            'sunset',
            'uv_index_max',
            'precipitation_sum',
            'precipitation_probability_max',
            'wind_speed_10m_max',
            'wind_gusts_10m_max',
            'wind_direction_10m_dominant',
        ].join(','),
        timezone: 'auto',
        forecast_days: '16',
    });

    // Fetch weather and air quality in parallel
    const [weatherResponse, airQualityData] = await Promise.all([
        fetch(`${BASE_URL}?${params}`, {
            next: { revalidate: 900 }, // Cache for 15 minutes
        }),
        getAirQuality(lat, lon),
    ]);

    if (!weatherResponse.ok) {
        throw new Error('Failed to fetch weather data');
    }

    const data: OpenMeteoResponse = await weatherResponse.json();

    // Parse current weather
    const currentIndex = data.hourly?.time.findIndex((t) => {
        const hourTime = new Date(t);
        const now = new Date();
        return hourTime.getHours() === now.getHours() &&
            hourTime.getDate() === now.getDate();
    }) || 0;

    const current: CurrentWeather = {
        temperature: data.current?.temperature_2m || 0,
        feelsLike: data.current?.apparent_temperature || 0,
        humidity: data.current?.relative_humidity_2m || 0,
        pressure: data.current?.pressure_msl || data.current?.surface_pressure || 0,
        cloudCover: data.current?.cloud_cover || 0,
        visibility: data.hourly?.visibility?.[currentIndex] || 10000,
        dewPoint: data.hourly?.dew_point_2m?.[currentIndex] || 0,
        uvIndex: data.hourly?.uv_index?.[currentIndex] || 0,
        windSpeed: data.current?.wind_speed_10m || 0,
        windDirection: data.current?.wind_direction_10m || 0,
        windGusts: data.current?.wind_gusts_10m || 0,
        precipitation: data.current?.precipitation || 0,
        precipitationProbability: data.hourly?.precipitation_probability?.[currentIndex] || 0,
        weatherCode: data.current?.weather_code || 0,
        isDay: data.current?.is_day === 1,
        time: data.current?.time || new Date().toISOString(),
    };

    // Parse hourly forecasts (next 48 hours)
    const now = new Date();
    const hourlyStartIndex = data.hourly?.time.findIndex((t) => new Date(t) >= now) || 0;

    const hourly: HourlyForecast[] = [];
    if (data.hourly?.time) {
        for (let i = hourlyStartIndex; i < Math.min(hourlyStartIndex + 48, data.hourly.time.length); i++) {
            hourly.push({
                time: data.hourly.time[i],
                temperature: data.hourly.temperature_2m?.[i] || 0,
                feelsLike: data.hourly.apparent_temperature?.[i] || 0,
                humidity: data.hourly.relative_humidity_2m?.[i] || 0,
                pressure: data.hourly.surface_pressure?.[i] || 0,
                cloudCover: data.hourly.cloud_cover?.[i] || 0,
                visibility: data.hourly.visibility?.[i] || 10000,
                dewPoint: data.hourly.dew_point_2m?.[i] || 0,
                uvIndex: data.hourly.uv_index?.[i] || 0,
                windSpeed: data.hourly.wind_speed_10m?.[i] || 0,
                windDirection: data.hourly.wind_direction_10m?.[i] || 0,
                windGusts: data.hourly.wind_gusts_10m?.[i] || 0,
                precipitation: data.hourly.precipitation?.[i] || 0,
                precipitationProbability: data.hourly.precipitation_probability?.[i] || 0,
                weatherCode: data.hourly.weather_code?.[i] || 0,
                isDay: data.hourly.is_day?.[i] === 1,
            });
        }
    }

    // Parse daily forecasts
    const daily: DailyForecast[] = [];
    if (data.daily?.time) {
        for (let i = 0; i < data.daily.time.length; i++) {
            daily.push({
                date: data.daily.time[i],
                temperatureMax: data.daily.temperature_2m_max?.[i] || 0,
                temperatureMin: data.daily.temperature_2m_min?.[i] || 0,
                apparentTemperatureMax: data.daily.apparent_temperature_max?.[i] || 0,
                apparentTemperatureMin: data.daily.apparent_temperature_min?.[i] || 0,
                sunrise: data.daily.sunrise?.[i] || '',
                sunset: data.daily.sunset?.[i] || '',
                uvIndexMax: data.daily.uv_index_max?.[i] || 0,
                precipitationSum: data.daily.precipitation_sum?.[i] || 0,
                precipitationProbabilityMax: data.daily.precipitation_probability_max?.[i] || 0,
                windSpeedMax: data.daily.wind_speed_10m_max?.[i] || 0,
                windGustsMax: data.daily.wind_gusts_10m_max?.[i] || 0,
                windDirectionDominant: data.daily.wind_direction_10m_dominant?.[i] || 0,
                weatherCode: data.daily.weather_code?.[i] || 0,
            });
        }
    }

    return {
        location: {
            ...location,
            timezone: data.timezone,
        },
        current,
        hourly,
        daily,
        airQuality: airQualityData.current,
        hourlyAirQuality: airQualityData.hourly,
    };
}

// Get current weather only (lightweight)
export async function getCurrentWeather(lat: number, lon: number): Promise<CurrentWeather> {
    const params = new URLSearchParams({
        latitude: lat.toString(),
        longitude: lon.toString(),
        current: [
            'temperature_2m',
            'relative_humidity_2m',
            'apparent_temperature',
            'is_day',
            'precipitation',
            'weather_code',
            'cloud_cover',
            'pressure_msl',
            'wind_speed_10m',
            'wind_direction_10m',
            'wind_gusts_10m',
        ].join(','),
        timezone: 'auto',
    });

    const response = await fetch(`${BASE_URL}?${params}`, {
        next: { revalidate: 300 }, // Cache for 5 minutes
    });

    if (!response.ok) {
        throw new Error('Failed to fetch current weather');
    }

    const data: OpenMeteoResponse = await response.json();

    return {
        temperature: data.current?.temperature_2m || 0,
        feelsLike: data.current?.apparent_temperature || 0,
        humidity: data.current?.relative_humidity_2m || 0,
        pressure: data.current?.pressure_msl || 0,
        cloudCover: data.current?.cloud_cover || 0,
        visibility: 10000,
        dewPoint: 0,
        uvIndex: 0,
        windSpeed: data.current?.wind_speed_10m || 0,
        windDirection: data.current?.wind_direction_10m || 0,
        windGusts: data.current?.wind_gusts_10m || 0,
        precipitation: data.current?.precipitation || 0,
        precipitationProbability: 0,
        weatherCode: data.current?.weather_code || 0,
        isDay: data.current?.is_day === 1,
        time: data.current?.time || new Date().toISOString(),
    };
}
