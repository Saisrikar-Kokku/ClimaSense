import { WeatherCondition } from '@/types/weather';

// WMO Weather interpretation codes
// https://open-meteo.com/en/docs
export const weatherCodes: Record<number, WeatherCondition> = {
    0: { code: 0, description: 'Clear sky', icon: 'sun', iconNight: 'moon' },
    1: { code: 1, description: 'Mainly clear', icon: 'sun', iconNight: 'moon' },
    2: { code: 2, description: 'Partly cloudy', icon: 'cloud-sun', iconNight: 'cloud-moon' },
    3: { code: 3, description: 'Overcast', icon: 'cloud', iconNight: 'cloud' },
    45: { code: 45, description: 'Foggy', icon: 'cloud-fog', iconNight: 'cloud-fog' },
    48: { code: 48, description: 'Depositing rime fog', icon: 'cloud-fog', iconNight: 'cloud-fog' },
    51: { code: 51, description: 'Light drizzle', icon: 'cloud-drizzle', iconNight: 'cloud-drizzle' },
    53: { code: 53, description: 'Moderate drizzle', icon: 'cloud-drizzle', iconNight: 'cloud-drizzle' },
    55: { code: 55, description: 'Dense drizzle', icon: 'cloud-drizzle', iconNight: 'cloud-drizzle' },
    56: { code: 56, description: 'Light freezing drizzle', icon: 'cloud-drizzle', iconNight: 'cloud-drizzle' },
    57: { code: 57, description: 'Dense freezing drizzle', icon: 'cloud-drizzle', iconNight: 'cloud-drizzle' },
    61: { code: 61, description: 'Slight rain', icon: 'cloud-rain', iconNight: 'cloud-rain' },
    63: { code: 63, description: 'Moderate rain', icon: 'cloud-rain', iconNight: 'cloud-rain' },
    65: { code: 65, description: 'Heavy rain', icon: 'cloud-rain', iconNight: 'cloud-rain' },
    66: { code: 66, description: 'Light freezing rain', icon: 'cloud-rain', iconNight: 'cloud-rain' },
    67: { code: 67, description: 'Heavy freezing rain', icon: 'cloud-rain', iconNight: 'cloud-rain' },
    71: { code: 71, description: 'Slight snow fall', icon: 'cloud-snow', iconNight: 'cloud-snow' },
    73: { code: 73, description: 'Moderate snow fall', icon: 'cloud-snow', iconNight: 'cloud-snow' },
    75: { code: 75, description: 'Heavy snow fall', icon: 'cloud-snow', iconNight: 'cloud-snow' },
    77: { code: 77, description: 'Snow grains', icon: 'cloud-snow', iconNight: 'cloud-snow' },
    80: { code: 80, description: 'Slight rain showers', icon: 'cloud-sun-rain', iconNight: 'cloud-moon-rain' },
    81: { code: 81, description: 'Moderate rain showers', icon: 'cloud-sun-rain', iconNight: 'cloud-moon-rain' },
    82: { code: 82, description: 'Violent rain showers', icon: 'cloud-sun-rain', iconNight: 'cloud-moon-rain' },
    85: { code: 85, description: 'Slight snow showers', icon: 'cloud-snow', iconNight: 'cloud-snow' },
    86: { code: 86, description: 'Heavy snow showers', icon: 'cloud-snow', iconNight: 'cloud-snow' },
    95: { code: 95, description: 'Thunderstorm', icon: 'cloud-lightning', iconNight: 'cloud-lightning' },
    96: { code: 96, description: 'Thunderstorm with slight hail', icon: 'cloud-lightning', iconNight: 'cloud-lightning' },
    99: { code: 99, description: 'Thunderstorm with heavy hail', icon: 'cloud-lightning', iconNight: 'cloud-lightning' },
};

export function getWeatherCondition(code: number): WeatherCondition {
    return weatherCodes[code] || {
        code,
        description: 'Unknown',
        icon: 'cloud',
        iconNight: 'cloud'
    };
}

export function getWeatherIcon(code: number, isDay: boolean): string {
    const condition = getWeatherCondition(code);
    return isDay ? condition.icon : (condition.iconNight || condition.icon);
}

export function getWeatherDescription(code: number): string {
    return getWeatherCondition(code).description;
}

// Background gradients based on weather
export function getWeatherGradient(code: number, isDay: boolean): string {
    // Clear
    if (code === 0 || code === 1) {
        return isDay
            ? 'from-sky-400 via-blue-500 to-indigo-600'
            : 'from-indigo-900 via-purple-900 to-slate-900';
    }
    // Partly cloudy
    if (code === 2) {
        return isDay
            ? 'from-blue-400 via-sky-500 to-slate-400'
            : 'from-slate-800 via-indigo-900 to-slate-900';
    }
    // Cloudy
    if (code === 3) {
        return 'from-slate-400 via-gray-500 to-slate-600';
    }
    // Fog
    if (code === 45 || code === 48) {
        return 'from-gray-400 via-slate-400 to-gray-500';
    }
    // Drizzle/Rain
    if (code >= 51 && code <= 67) {
        return 'from-slate-600 via-gray-700 to-slate-800';
    }
    // Snow
    if (code >= 71 && code <= 77) {
        return 'from-slate-300 via-blue-200 to-slate-400';
    }
    // Rain showers
    if (code >= 80 && code <= 82) {
        return isDay
            ? 'from-slate-500 via-blue-600 to-gray-700'
            : 'from-slate-700 via-gray-800 to-slate-900';
    }
    // Snow showers
    if (code >= 85 && code <= 86) {
        return 'from-blue-200 via-slate-300 to-white';
    }
    // Thunderstorm
    if (code >= 95) {
        return 'from-slate-800 via-gray-900 to-black';
    }

    return isDay
        ? 'from-blue-400 via-sky-500 to-indigo-600'
        : 'from-slate-800 via-indigo-900 to-slate-900';
}
