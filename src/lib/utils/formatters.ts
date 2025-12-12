import { format, parseISO, isToday, isTomorrow } from 'date-fns';
import { AQICategory, AQICategoryInfo, UVCategory, UVCategoryInfo } from '@/types/weather';

// Temperature formatting
export function formatTemperature(temp: number, unit: 'C' | 'F' = 'C'): string {
    if (unit === 'F') {
        temp = (temp * 9 / 5) + 32;
    }
    return `${Math.round(temp)}°`;
}

// Wind direction to compass
export function getWindDirection(degrees: number): string {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(degrees / 22.5) % 16;
    return directions[index];
}

// Wind direction to full name
export function getWindDirectionFull(degrees: number): string {
    const direction = getWindDirection(degrees);
    const fullNames: Record<string, string> = {
        'N': 'North', 'NNE': 'North-Northeast', 'NE': 'Northeast', 'ENE': 'East-Northeast',
        'E': 'East', 'ESE': 'East-Southeast', 'SE': 'Southeast', 'SSE': 'South-Southeast',
        'S': 'South', 'SSW': 'South-Southwest', 'SW': 'Southwest', 'WSW': 'West-Southwest',
        'W': 'West', 'WNW': 'West-Northwest', 'NW': 'Northwest', 'NNW': 'North-Northwest'
    };
    return fullNames[direction] || direction;
}

// Format time from ISO string
export function formatTime(isoString: string): string {
    return format(parseISO(isoString), 'h:mm a');
}

// Format date
export function formatDate(isoString: string): string {
    const date = parseISO(isoString);
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    return format(date, 'EEE, MMM d');
}

// Format day name
export function formatDayName(isoString: string): string {
    const date = parseISO(isoString);
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tomorrow';
    return format(date, 'EEEE');
}

// Format short day name
export function formatShortDay(isoString: string): string {
    const date = parseISO(isoString);
    if (isToday(date)) return 'Today';
    if (isTomorrow(date)) return 'Tmrw';
    return format(date, 'EEE');
}

// Format hour
export function formatHour(isoString: string): string {
    const date = parseISO(isoString);
    const now = new Date();
    if (date.getHours() === now.getHours() && isToday(date)) {
        return 'Now';
    }
    return format(date, 'ha').toLowerCase();
}

// Visibility formatting
export function formatVisibility(meters: number): string {
    if (meters >= 10000) {
        return `${(meters / 1000).toFixed(0)} km`;
    }
    return `${(meters / 1000).toFixed(1)} km`;
}

// Pressure formatting
export function formatPressure(hPa: number): string {
    return `${Math.round(hPa)} hPa`;
}

// AQI Category (US EPA)
export function getAQICategory(aqi: number): AQICategoryInfo {
    if (aqi <= 50) {
        return {
            category: 'Good',
            color: '#10B981',
            bgColor: 'bg-emerald-500',
            textColor: 'text-emerald-500',
            advice: 'Air quality is satisfactory. Enjoy outdoor activities!'
        };
    }
    if (aqi <= 100) {
        return {
            category: 'Moderate',
            color: '#F59E0B',
            bgColor: 'bg-amber-500',
            textColor: 'text-amber-500',
            advice: 'Air quality is acceptable. Unusually sensitive people should consider reducing prolonged outdoor exertion.'
        };
    }
    if (aqi <= 150) {
        return {
            category: 'Unhealthy for Sensitive Groups',
            color: '#F97316',
            bgColor: 'bg-orange-500',
            textColor: 'text-orange-500',
            advice: 'Members of sensitive groups may experience health effects. General public is less likely to be affected.'
        };
    }
    if (aqi <= 200) {
        return {
            category: 'Unhealthy',
            color: '#EF4444',
            bgColor: 'bg-red-500',
            textColor: 'text-red-500',
            advice: 'Everyone may begin to experience health effects. Sensitive groups may experience more serious effects.'
        };
    }
    if (aqi <= 300) {
        return {
            category: 'Very Unhealthy',
            color: '#7C3AED',
            bgColor: 'bg-purple-600',
            textColor: 'text-purple-600',
            advice: 'Health alert: everyone may experience more serious health effects. Avoid outdoor activities.'
        };
    }
    return {
        category: 'Hazardous',
        color: '#991B1B',
        bgColor: 'bg-red-900',
        textColor: 'text-red-900',
        advice: 'Health warning of emergency conditions. Everyone should avoid all outdoor activities.'
    };
}

// UV Index Category
export function getUVCategory(uvIndex: number): UVCategoryInfo {
    if (uvIndex <= 2) {
        return {
            category: 'Low',
            color: '#10B981',
            bgColor: 'bg-emerald-500',
            maxExposure: 'No protection needed',
            advice: 'You can safely enjoy being outside!'
        };
    }
    if (uvIndex <= 5) {
        return {
            category: 'Moderate',
            color: '#F59E0B',
            bgColor: 'bg-amber-500',
            maxExposure: '30-60 minutes',
            advice: 'Wear sunscreen and protective clothing during midday.'
        };
    }
    if (uvIndex <= 7) {
        return {
            category: 'High',
            color: '#F97316',
            bgColor: 'bg-orange-500',
            maxExposure: '15-25 minutes',
            advice: 'Reduce sun exposure between 10am-4pm. Seek shade, wear protective clothing.'
        };
    }
    if (uvIndex <= 10) {
        return {
            category: 'Very High',
            color: '#EF4444',
            bgColor: 'bg-red-500',
            maxExposure: '10-15 minutes',
            advice: 'Minimize sun exposure during midday hours. Sunscreen SPF 30+ required.'
        };
    }
    return {
        category: 'Extreme',
        color: '#7C3AED',
        bgColor: 'bg-purple-600',
        maxExposure: '< 10 minutes',
        advice: 'Avoid sun exposure. If outside, seek shade and wear full protection.'
    };
}

// Beaufort Scale for wind
export function getBeaufortScale(windSpeed: number): { scale: number; description: string } {
    // windSpeed in km/h
    if (windSpeed < 1) return { scale: 0, description: 'Calm' };
    if (windSpeed < 6) return { scale: 1, description: 'Light air' };
    if (windSpeed < 12) return { scale: 2, description: 'Light breeze' };
    if (windSpeed < 20) return { scale: 3, description: 'Gentle breeze' };
    if (windSpeed < 29) return { scale: 4, description: 'Moderate breeze' };
    if (windSpeed < 39) return { scale: 5, description: 'Fresh breeze' };
    if (windSpeed < 50) return { scale: 6, description: 'Strong breeze' };
    if (windSpeed < 62) return { scale: 7, description: 'Near gale' };
    if (windSpeed < 75) return { scale: 8, description: 'Gale' };
    if (windSpeed < 89) return { scale: 9, description: 'Strong gale' };
    if (windSpeed < 103) return { scale: 10, description: 'Storm' };
    if (windSpeed < 118) return { scale: 11, description: 'Violent storm' };
    return { scale: 12, description: 'Hurricane' };
}

// Humidity comfort level
export function getHumidityComfort(humidity: number): { level: string; color: string } {
    if (humidity < 30) return { level: 'Too Dry', color: 'text-amber-500' };
    if (humidity < 60) return { level: 'Comfortable', color: 'text-emerald-500' };
    if (humidity < 70) return { level: 'Slightly Humid', color: 'text-blue-400' };
    return { level: 'Very Humid', color: 'text-blue-600' };
}
