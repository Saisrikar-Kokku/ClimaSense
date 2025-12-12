import {
    Sun,
    Moon,
    Cloud,
    CloudSun,
    CloudMoon,
    CloudRain,
    CloudDrizzle,
    CloudSnow,
    CloudLightning,
    CloudFog,
    CloudSunRain,
    type LucideIcon,
} from 'lucide-react';

interface WeatherIconProps {
    code: number;
    isDay?: boolean;
    size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
    className?: string;
    animated?: boolean;
}

const iconMap: Record<string, LucideIcon> = {
    sun: Sun,
    moon: Moon,
    cloud: Cloud,
    'cloud-sun': CloudSun,
    'cloud-moon': CloudMoon,
    'cloud-rain': CloudRain,
    'cloud-drizzle': CloudDrizzle,
    'cloud-snow': CloudSnow,
    'cloud-lightning': CloudLightning,
    'cloud-fog': CloudFog,
    'cloud-sun-rain': CloudSunRain,
    'cloud-moon-rain': CloudMoon,
};

const sizeMap = {
    sm: 'w-5 h-5',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
    '2xl': 'w-24 h-24',
};

// Get icon name from weather code
function getIconName(code: number, isDay: boolean): string {
    // Clear
    if (code === 0 || code === 1) {
        return isDay ? 'sun' : 'moon';
    }
    // Partly cloudy
    if (code === 2) {
        return isDay ? 'cloud-sun' : 'cloud-moon';
    }
    // Cloudy
    if (code === 3) {
        return 'cloud';
    }
    // Fog
    if (code === 45 || code === 48) {
        return 'cloud-fog';
    }
    // Drizzle
    if (code >= 51 && code <= 57) {
        return 'cloud-drizzle';
    }
    // Rain
    if (code >= 61 && code <= 67) {
        return 'cloud-rain';
    }
    // Snow
    if (code >= 71 && code <= 77) {
        return 'cloud-snow';
    }
    // Rain showers
    if (code >= 80 && code <= 82) {
        return isDay ? 'cloud-sun-rain' : 'cloud-moon-rain';
    }
    // Snow showers
    if (code >= 85 && code <= 86) {
        return 'cloud-snow';
    }
    // Thunderstorm
    if (code >= 95) {
        return 'cloud-lightning';
    }

    return 'cloud';
}

// Color based on weather
function getIconColor(code: number, isDay: boolean): string {
    // Clear
    if (code === 0 || code === 1) {
        return isDay ? 'text-yellow-400' : 'text-blue-200';
    }
    // Partly cloudy
    if (code === 2) {
        return isDay ? 'text-yellow-300' : 'text-blue-300';
    }
    // Cloudy
    if (code === 3) {
        return 'text-gray-300';
    }
    // Fog
    if (code === 45 || code === 48) {
        return 'text-gray-400';
    }
    // Drizzle/Rain
    if (code >= 51 && code <= 67) {
        return 'text-blue-400';
    }
    // Snow
    if (code >= 71 && code <= 77) {
        return 'text-blue-100';
    }
    // Rain showers
    if (code >= 80 && code <= 82) {
        return 'text-blue-400';
    }
    // Snow showers
    if (code >= 85 && code <= 86) {
        return 'text-blue-100';
    }
    // Thunderstorm
    if (code >= 95) {
        return 'text-purple-400';
    }

    return 'text-white';
}

export function WeatherIcon({
    code,
    isDay = true,
    size = 'md',
    className = '',
    animated = false,
}: WeatherIconProps) {
    const iconName = getIconName(code, isDay);
    const IconComponent = iconMap[iconName] || Cloud;
    const color = getIconColor(code, isDay);
    const sizeClass = sizeMap[size];

    const animationClass = animated ? getAnimationClass(code) : '';

    return (
        <IconComponent
            className={`${sizeClass} ${color} ${animationClass} ${className}`}
        />
    );
}

function getAnimationClass(code: number): string {
    // Sun pulsing
    if (code === 0 || code === 1) {
        return 'animate-pulse';
    }
    // Rain bouncing
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
        return 'animate-bounce';
    }
    // Snow floating
    if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) {
        return 'animate-pulse';
    }
    // Thunderstorm flash
    if (code >= 95) {
        return 'animate-pulse';
    }
    return '';
}
