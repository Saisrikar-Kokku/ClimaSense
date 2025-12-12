import { AirQuality, HourlyAirQuality } from '@/types/weather';

const BASE_URL = 'https://air-quality-api.open-meteo.com/v1/air-quality';

interface AirQualityResponse {
    latitude: number;
    longitude: number;
    timezone: string;
    timezone_abbreviation: string;
    current?: {
        time: string;
        us_aqi: number;
        pm2_5: number;
        pm10: number;
        ozone: number;
        carbon_monoxide: number;
        sulphur_dioxide: number;
        nitrogen_dioxide: number;
    };
    hourly?: {
        time: string[];
        us_aqi: number[];
        pm2_5: number[];
        pm10: number[];
        ozone: number[];
        carbon_monoxide: number[];
        sulphur_dioxide: number[];
        nitrogen_dioxide: number[];
    };
}

// Get AQI category from US AQI value
function getAQICategoryName(aqi: number): string {
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
    if (aqi <= 200) return 'Unhealthy';
    if (aqi <= 300) return 'Very Unhealthy';
    return 'Hazardous';
}

export async function getAirQuality(
    lat: number,
    lon: number
): Promise<{ current: AirQuality; hourly: HourlyAirQuality[] }> {
    const params = new URLSearchParams({
        latitude: lat.toString(),
        longitude: lon.toString(),
        current: [
            'us_aqi',
            'pm2_5',
            'pm10',
            'ozone',
            'carbon_monoxide',
            'sulphur_dioxide',
            'nitrogen_dioxide',
        ].join(','),
        hourly: [
            'us_aqi',
            'pm2_5',
            'pm10',
            'ozone',
            'carbon_monoxide',
            'sulphur_dioxide',
            'nitrogen_dioxide',
        ].join(','),
        timezone: 'auto',
        forecast_days: '2',
    });

    const response = await fetch(`${BASE_URL}?${params}`, {
        next: { revalidate: 1800 }, // Cache for 30 minutes
    });

    if (!response.ok) {
        throw new Error('Failed to fetch air quality data');
    }

    const data: AirQualityResponse = await response.json();

    // Parse current air quality
    const current: AirQuality = {
        aqi: data.current?.us_aqi || 0,
        aqiCategory: getAQICategoryName(data.current?.us_aqi || 0),
        pm25: data.current?.pm2_5 || 0,
        pm10: data.current?.pm10 || 0,
        o3: data.current?.ozone || 0,
        co: data.current?.carbon_monoxide || 0,
        so2: data.current?.sulphur_dioxide || 0,
        no2: data.current?.nitrogen_dioxide || 0,
        time: data.current?.time || new Date().toISOString(),
    };

    // Parse hourly air quality
    const hourly: HourlyAirQuality[] = [];
    if (data.hourly?.time) {
        for (let i = 0; i < Math.min(data.hourly.time.length, 48); i++) {
            hourly.push({
                time: data.hourly.time[i],
                aqi: data.hourly.us_aqi?.[i] || 0,
                pm25: data.hourly.pm2_5?.[i] || 0,
                pm10: data.hourly.pm10?.[i] || 0,
                o3: data.hourly.ozone?.[i] || 0,
                co: data.hourly.carbon_monoxide?.[i] || 0,
                so2: data.hourly.sulphur_dioxide?.[i] || 0,
                no2: data.hourly.nitrogen_dioxide?.[i] || 0,
            });
        }
    }

    return { current, hourly };
}

// Get pollutant info
export function getPollutantInfo(pollutant: string): { name: string; unit: string; description: string } {
    const pollutantInfo: Record<string, { name: string; unit: string; description: string }> = {
        pm25: {
            name: 'PM2.5',
            unit: 'μg/m³',
            description: 'Fine particulate matter that can penetrate deep into lungs',
        },
        pm10: {
            name: 'PM10',
            unit: 'μg/m³',
            description: 'Coarse particulate matter from dust, pollen, and mold',
        },
        o3: {
            name: 'Ozone',
            unit: 'μg/m³',
            description: 'Ground-level ozone that can cause respiratory issues',
        },
        co: {
            name: 'Carbon Monoxide',
            unit: 'μg/m³',
            description: 'Colorless, odorless gas from incomplete combustion',
        },
        so2: {
            name: 'Sulfur Dioxide',
            unit: 'μg/m³',
            description: 'Gas from burning fossil fuels, causes acid rain',
        },
        no2: {
            name: 'Nitrogen Dioxide',
            unit: 'μg/m³',
            description: 'Reddish-brown gas from vehicle emissions',
        },
    };

    return pollutantInfo[pollutant] || { name: pollutant, unit: 'μg/m³', description: '' };
}
