// WeatherAPI.com client - Primary weather source for accurate station data
// Free tier: 1 million calls/month, real-time weather, 3-day forecast, AQI
// API Docs: https://www.weatherapi.com/docs/

import { CurrentWeather, HourlyForecast, DailyForecast, AirQuality, WeatherData, Location, HourlyAirQuality } from '@/types/weather';
import { getAQICategory } from '@/lib/utils/formatters';

const WEATHERAPI_BASE_URL = 'https://api.weatherapi.com/v1';

// Get API key from environment variable
function getApiKey(): string | null {
    return process.env.NEXT_PUBLIC_WEATHERAPI_KEY || null;
}

// Map WeatherAPI condition codes to WMO codes used in our app
function mapConditionCodeToWMO(code: number): number {
    // WeatherAPI codes to WMO code mapping
    const codeMap: Record<number, number> = {
        1000: 0,    // Clear/Sunny -> Clear sky
        1003: 2,    // Partly cloudy
        1006: 3,    // Cloudy
        1009: 3,    // Overcast
        1030: 45,   // Mist
        1063: 61,   // Patchy rain possible -> Light rain
        1066: 71,   // Patchy snow possible -> Light snow
        1069: 66,   // Patchy sleet possible
        1072: 56,   // Patchy freezing drizzle possible
        1087: 95,   // Thundery outbreaks possible
        1114: 71,   // Blowing snow
        1117: 75,   // Blizzard
        1135: 45,   // Fog
        1147: 48,   // Freezing fog
        1150: 51,   // Patchy light drizzle
        1153: 51,   // Light drizzle
        1168: 56,   // Freezing drizzle
        1171: 57,   // Heavy freezing drizzle
        1180: 61,   // Patchy light rain
        1183: 61,   // Light rain
        1186: 63,   // Moderate rain at times
        1189: 63,   // Moderate rain
        1192: 65,   // Heavy rain at times
        1195: 65,   // Heavy rain
        1198: 66,   // Light freezing rain
        1201: 67,   // Moderate or heavy freezing rain
        1204: 68,   // Light sleet
        1207: 68,   // Moderate or heavy sleet
        1210: 71,   // Patchy light snow
        1213: 71,   // Light snow
        1216: 73,   // Patchy moderate snow
        1219: 73,   // Moderate snow
        1222: 75,   // Patchy heavy snow
        1225: 75,   // Heavy snow
        1237: 77,   // Ice pellets
        1240: 80,   // Light rain shower
        1243: 81,   // Moderate or heavy rain shower
        1246: 82,   // Torrential rain shower
        1249: 85,   // Light sleet showers
        1252: 85,   // Moderate or heavy sleet showers
        1255: 85,   // Light snow showers
        1258: 86,   // Moderate or heavy snow showers
        1261: 77,   // Light showers of ice pellets
        1264: 77,   // Moderate or heavy showers of ice pellets
        1273: 95,   // Patchy light rain with thunder
        1276: 96,   // Moderate or heavy rain with thunder
        1279: 95,   // Patchy light snow with thunder
        1282: 99,   // Moderate or heavy snow with thunder
    };
    return codeMap[code] ?? 0;
}

interface WeatherAPIResponse {
    location: {
        name: string;
        region: string;
        country: string;
        lat: number;
        lon: number;
        tz_id: string;
        localtime: string;
    };
    current: {
        last_updated: string;
        temp_c: number;
        feelslike_c: number;
        humidity: number;
        cloud: number;
        wind_kph: number;
        wind_degree: number;
        gust_kph: number;
        pressure_mb: number;
        vis_km: number;
        uv: number;
        precip_mm: number;
        dewpoint_c: number;
        is_day: number;
        condition: {
            text: string;
            code: number;
        };
        air_quality?: {
            pm2_5: number;
            pm10: number;
            o3: number;
            co: number;
            so2: number;
            no2: number;
            'us-epa-index': number;
        };
    };
    forecast?: {
        forecastday: Array<{
            date: string;
            date_epoch: number;
            day: {
                maxtemp_c: number;
                mintemp_c: number;
                avgtemp_c: number;
                maxwind_kph: number;
                totalprecip_mm: number;
                avghumidity: number;
                daily_chance_of_rain: number;
                daily_chance_of_snow: number;
                uv: number;
                condition: {
                    text: string;
                    code: number;
                };
            };
            astro: {
                sunrise: string;
                sunset: string;
            };
            hour: Array<{
                time: string;
                temp_c: number;
                feelslike_c: number;
                humidity: number;
                cloud: number;
                wind_kph: number;
                wind_degree: number;
                gust_kph: number;
                pressure_mb: number;
                vis_km: number;
                dewpoint_c: number;
                precip_mm: number;
                chance_of_rain: number;
                uv: number;
                is_day: number;
                condition: {
                    text: string;
                    code: number;
                };
            }>;
        }>;
    };
}

// Fetch weather from WeatherAPI.com
export async function fetchWeatherAPIData(lat: number, lon: number): Promise<WeatherData | null> {
    const apiKey = getApiKey();
    if (!apiKey) {
        console.log('WeatherAPI.com key not found, will use fallback');
        return null;
    }

    try {
        const url = `${WEATHERAPI_BASE_URL}/forecast.json?key=${apiKey}&q=${lat},${lon}&days=7&aqi=yes&alerts=yes`;

        const response = await fetch(url, {
            next: { revalidate: 900 }, // Cache for 15 minutes
        });

        if (!response.ok) {
            console.error('WeatherAPI.com error:', response.status);
            return null;
        }

        const data: WeatherAPIResponse = await response.json();
        return transformWeatherAPIResponse(data);
    } catch (error) {
        console.error('WeatherAPI.com fetch error:', error);
        return null;
    }
}

// Transform WeatherAPI response to our app format
function transformWeatherAPIResponse(data: WeatherAPIResponse): WeatherData {
    const { location, current, forecast } = data;
    const isDay = current.is_day === 1;
    const now = new Date().toISOString();

    // Calculate AQI
    const epaIndex = current.air_quality?.['us-epa-index'] ?? 1;
    const aqiValue = epaIndex * 50; // Convert EPA 1-6 scale to 0-300+ scale
    const aqiInfo = getAQICategory(aqiValue);

    // Current weather
    const currentWeather: CurrentWeather = {
        temperature: current.temp_c,
        feelsLike: current.feelslike_c,
        humidity: current.humidity,
        cloudCover: current.cloud,
        windSpeed: current.wind_kph,
        windDirection: current.wind_degree,
        windGusts: current.gust_kph,
        pressure: current.pressure_mb,
        visibility: current.vis_km * 1000, // Convert km to m
        uvIndex: current.uv,
        precipitation: current.precip_mm,
        precipitationProbability: forecast?.forecastday[0]?.day.daily_chance_of_rain ?? 0,
        dewPoint: current.dewpoint_c,
        weatherCode: mapConditionCodeToWMO(current.condition.code),
        isDay: isDay,
        time: current.last_updated,
    };

    // Air quality
    const airQuality: AirQuality = {
        aqi: aqiValue,
        aqiCategory: aqiInfo.category,
        pm25: current.air_quality?.pm2_5 ?? 0,
        pm10: current.air_quality?.pm10 ?? 0,
        o3: current.air_quality?.o3 ?? 0,
        co: current.air_quality?.co ?? 0,
        so2: current.air_quality?.so2 ?? 0,
        no2: current.air_quality?.no2 ?? 0,
        time: now,
    };

    // Hourly forecast (combine all hours from forecast days)
    const hourlyForecast: HourlyForecast[] = [];
    if (forecast?.forecastday) {
        for (const day of forecast.forecastday) {
            for (const hour of day.hour) {
                const hourIsDay = hour.is_day === 1;
                hourlyForecast.push({
                    time: hour.time,
                    temperature: hour.temp_c,
                    feelsLike: hour.feelslike_c,
                    humidity: hour.humidity,
                    cloudCover: hour.cloud,
                    visibility: hour.vis_km * 1000,
                    dewPoint: hour.dewpoint_c,
                    pressure: hour.pressure_mb,
                    windSpeed: hour.wind_kph,
                    windDirection: hour.wind_degree,
                    windGusts: hour.gust_kph,
                    precipitation: hour.precip_mm,
                    precipitationProbability: hour.chance_of_rain,
                    weatherCode: mapConditionCodeToWMO(hour.condition.code),
                    uvIndex: hour.uv,
                    isDay: hourIsDay,
                });
            }
        }
    }

    // Daily forecast
    const dailyForecast: DailyForecast[] = [];
    if (forecast?.forecastday) {
        for (const day of forecast.forecastday) {
            dailyForecast.push({
                date: day.date,
                temperatureMax: day.day.maxtemp_c,
                temperatureMin: day.day.mintemp_c,
                apparentTemperatureMax: day.day.maxtemp_c, // WeatherAPI doesn't provide apparent for daily
                apparentTemperatureMin: day.day.mintemp_c,
                precipitationSum: day.day.totalprecip_mm,
                precipitationProbabilityMax: day.day.daily_chance_of_rain,
                windSpeedMax: day.day.maxwind_kph,
                windGustsMax: day.day.maxwind_kph * 1.3, // Estimate gusts
                windDirectionDominant: 0, // Not provided by WeatherAPI
                weatherCode: mapConditionCodeToWMO(day.day.condition.code),
                sunrise: `${day.date}T${convertTo24Hour(day.astro.sunrise)}`,
                sunset: `${day.date}T${convertTo24Hour(day.astro.sunset)}`,
                uvIndexMax: day.day.uv,
            });
        }
    }

    // Hourly air quality (use same value for all hours since real-time only)
    const hourlyAirQuality: HourlyAirQuality[] = hourlyForecast.slice(0, 24).map((hour) => ({
        time: hour.time,
        aqi: aqiValue,
        pm25: current.air_quality?.pm2_5 ?? 0,
        pm10: current.air_quality?.pm10 ?? 0,
        o3: current.air_quality?.o3 ?? 0,
        co: current.air_quality?.co ?? 0,
        so2: current.air_quality?.so2 ?? 0,
        no2: current.air_quality?.no2 ?? 0,
    }));

    // Location
    const locationData: Location = {
        name: location.name,
        lat: location.lat,
        lon: location.lon,
        country: location.country,
        admin1: location.region,
        timezone: location.tz_id,
    };

    return {
        location: locationData,
        current: currentWeather,
        hourly: hourlyForecast,
        daily: dailyForecast,
        airQuality: airQuality,
        hourlyAirQuality: hourlyAirQuality,
    };
}

// Convert 12-hour time format to 24-hour (e.g., "06:30 AM" -> "06:30")
function convertTo24Hour(time12h: string): string {
    const [time, modifier] = time12h.split(' ');
    let [hours, minutes] = time.split(':');

    if (hours === '12') {
        hours = modifier === 'AM' ? '00' : '12';
    } else if (modifier === 'PM') {
        hours = String(parseInt(hours, 10) + 12);
    }

    return `${hours.padStart(2, '0')}:${minutes}`;
}

// Check if WeatherAPI is available
export function isWeatherAPIAvailable(): boolean {
    return !!getApiKey();
}
