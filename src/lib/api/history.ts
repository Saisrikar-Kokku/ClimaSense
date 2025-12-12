// Historical Weather API Client
// Uses Open-Meteo Archive API - Free, no API key required
// Data available from January 1, 1940 to present

import { HourlyForecast, DailyForecast } from '@/types/weather';

const ARCHIVE_BASE_URL = 'https://archive-api.open-meteo.com/v1/archive';

export interface HistoricalWeatherData {
    date: string;
    location: {
        lat: number;
        lon: number;
        timezone: string;
    };
    hourly: HistoricalHourly[];
    daily: HistoricalDaily;
}

export interface HistoricalHourly {
    time: string;
    temperature: number;
    humidity: number;
    precipitation: number;
    windSpeed: number;
    windDirection: number;
    cloudCover: number;
    pressure: number;
    weatherCode: number;
}

export interface HistoricalDaily {
    date: string;
    temperatureMax: number;
    temperatureMin: number;
    temperatureAvg: number;
    precipitationSum: number;
    windSpeedMax: number;
    sunrise: string;
    sunset: string;
    weatherCode: number;
}

export interface YearComparisonData {
    year: number;
    date: string;
    temperatureMax: number;
    temperatureMin: number;
    temperatureAvg: number;
    precipitationSum: number;
}

interface OpenMeteoArchiveResponse {
    latitude: number;
    longitude: number;
    timezone: string;
    hourly?: {
        time: string[];
        temperature_2m: number[];
        relative_humidity_2m: number[];
        precipitation: number[];
        wind_speed_10m: number[];
        wind_direction_10m: number[];
        cloud_cover: number[];
        surface_pressure: number[];
        weather_code: number[];
    };
    daily?: {
        time: string[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
        temperature_2m_mean: number[];
        precipitation_sum: number[];
        wind_speed_10m_max: number[];
        sunrise: string[];
        sunset: string[];
        weather_code: number[];
    };
}

// Validate date is within allowed range
function validateDate(date: Date): boolean {
    const minDate = new Date('1940-01-01');
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() - 1); // Yesterday
    return date >= minDate && date <= maxDate;
}

// Format date as YYYY-MM-DD using local timezone (not UTC)
function formatDateParam(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

// Fetch historical weather for a specific date
export async function getHistoricalWeather(
    lat: number,
    lon: number,
    date: Date
): Promise<HistoricalWeatherData | null> {
    if (!validateDate(date)) {
        console.error('Invalid date: must be between Jan 1940 and yesterday');
        return null;
    }

    try {
        const dateStr = formatDateParam(date);

        const params = new URLSearchParams({
            latitude: lat.toString(),
            longitude: lon.toString(),
            start_date: dateStr,
            end_date: dateStr,
            hourly: [
                'temperature_2m',
                'relative_humidity_2m',
                'precipitation',
                'wind_speed_10m',
                'wind_direction_10m',
                'cloud_cover',
                'surface_pressure',
                'weather_code',
            ].join(','),
            daily: [
                'temperature_2m_max',
                'temperature_2m_min',
                'temperature_2m_mean',
                'precipitation_sum',
                'wind_speed_10m_max',
                'sunrise',
                'sunset',
                'weather_code',
            ].join(','),
            timezone: 'auto',
        });

        const response = await fetch(`${ARCHIVE_BASE_URL}?${params}`, {
            next: { revalidate: 86400 }, // Cache for 24 hours (historical data doesn't change)
        });

        if (!response.ok) {
            throw new Error(`Archive API error: ${response.status}`);
        }

        const data: OpenMeteoArchiveResponse = await response.json();
        return transformArchiveResponse(data, dateStr);
    } catch (error) {
        console.error('Historical weather fetch error:', error);
        return null;
    }
}

// Fetch same day across multiple years for comparison
export async function getYearComparison(
    lat: number,
    lon: number,
    month: number,
    day: number,
    years: number = 10
): Promise<YearComparisonData[]> {
    const currentYear = new Date().getFullYear();
    const results: YearComparisonData[] = [];

    // Fetch data for each year in parallel (max 5 concurrent)
    const yearRange = Array.from({ length: years }, (_, i) => currentYear - 1 - i);

    const chunkSize = 5;
    for (let i = 0; i < yearRange.length; i += chunkSize) {
        const chunk = yearRange.slice(i, i + chunkSize);
        const chunkPromises = chunk.map(async (year) => {
            try {
                const date = new Date(year, month - 1, day);
                if (!validateDate(date)) return null;

                const dateStr = formatDateParam(date);

                const params = new URLSearchParams({
                    latitude: lat.toString(),
                    longitude: lon.toString(),
                    start_date: dateStr,
                    end_date: dateStr,
                    daily: [
                        'temperature_2m_max',
                        'temperature_2m_min',
                        'temperature_2m_mean',
                        'precipitation_sum',
                    ].join(','),
                    timezone: 'auto',
                });

                const response = await fetch(`${ARCHIVE_BASE_URL}?${params}`);
                if (!response.ok) return null;

                const data: OpenMeteoArchiveResponse = await response.json();

                if (data.daily && data.daily.time.length > 0) {
                    return {
                        year,
                        date: data.daily.time[0],
                        temperatureMax: data.daily.temperature_2m_max[0],
                        temperatureMin: data.daily.temperature_2m_min[0],
                        temperatureAvg: data.daily.temperature_2m_mean[0],
                        precipitationSum: data.daily.precipitation_sum[0],
                    };
                }
                return null;
            } catch {
                return null;
            }
        });

        const chunkResults = await Promise.all(chunkPromises);
        results.push(...chunkResults.filter((r): r is YearComparisonData => r !== null));
    }

    return results.sort((a, b) => a.year - b.year);
}

// Transform API response to our format
function transformArchiveResponse(
    data: OpenMeteoArchiveResponse,
    date: string
): HistoricalWeatherData {
    const hourly: HistoricalHourly[] = [];

    if (data.hourly?.time) {
        for (let i = 0; i < data.hourly.time.length; i++) {
            hourly.push({
                time: data.hourly.time[i],
                temperature: data.hourly.temperature_2m?.[i] ?? 0,
                humidity: data.hourly.relative_humidity_2m?.[i] ?? 0,
                precipitation: data.hourly.precipitation?.[i] ?? 0,
                windSpeed: data.hourly.wind_speed_10m?.[i] ?? 0,
                windDirection: data.hourly.wind_direction_10m?.[i] ?? 0,
                cloudCover: data.hourly.cloud_cover?.[i] ?? 0,
                pressure: data.hourly.surface_pressure?.[i] ?? 0,
                weatherCode: data.hourly.weather_code?.[i] ?? 0,
            });
        }
    }

    const daily: HistoricalDaily = {
        date: data.daily?.time?.[0] ?? date,
        temperatureMax: data.daily?.temperature_2m_max?.[0] ?? 0,
        temperatureMin: data.daily?.temperature_2m_min?.[0] ?? 0,
        temperatureAvg: data.daily?.temperature_2m_mean?.[0] ?? 0,
        precipitationSum: data.daily?.precipitation_sum?.[0] ?? 0,
        windSpeedMax: data.daily?.wind_speed_10m_max?.[0] ?? 0,
        sunrise: data.daily?.sunrise?.[0] ?? '',
        sunset: data.daily?.sunset?.[0] ?? '',
        weatherCode: data.daily?.weather_code?.[0] ?? 0,
    };

    return {
        date,
        location: {
            lat: data.latitude,
            lon: data.longitude,
            timezone: data.timezone,
        },
        hourly,
        daily,
    };
}

// Calculate climate anomaly (deviation from average)
export function calculateAnomaly(
    currentValue: number,
    historicalValues: number[]
): { deviation: number; percentile: number; status: 'normal' | 'warm' | 'cold' | 'hot' | 'freezing' } {
    if (historicalValues.length === 0) {
        return { deviation: 0, percentile: 50, status: 'normal' };
    }

    const avg = historicalValues.reduce((a, b) => a + b, 0) / historicalValues.length;
    const deviation = currentValue - avg;

    // Calculate percentile
    const sorted = [...historicalValues].sort((a, b) => a - b);
    const rank = sorted.filter((v) => v < currentValue).length;
    const percentile = (rank / sorted.length) * 100;

    // Determine status
    let status: 'normal' | 'warm' | 'cold' | 'hot' | 'freezing' = 'normal';
    if (deviation > 5) status = 'hot';
    else if (deviation > 2) status = 'warm';
    else if (deviation < -5) status = 'freezing';
    else if (deviation < -2) status = 'cold';

    return { deviation, percentile, status };
}
