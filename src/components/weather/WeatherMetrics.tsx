'use client';

import {
    Droplets,
    Gauge,
    Eye,
    Thermometer,
    Cloud,
    Sunrise,
    Sunset,
} from 'lucide-react';
import { CurrentWeather, DailyForecast } from '@/types/weather';
import { Card, CardContent } from '@/components/ui/card';
import {
    formatTemperature,
    formatVisibility,
    formatPressure,
    getHumidityComfort,
} from '@/lib/utils/formatters';
import { format, parseISO } from 'date-fns';

interface WeatherMetricsProps {
    current: CurrentWeather;
    daily?: DailyForecast;
}

interface MetricCardProps {
    icon: React.ReactNode;
    label: string;
    value: string;
    subValue?: string;
    gradient: string;
}

function MetricCard({ icon, label, value, subValue, gradient }: MetricCardProps) {
    return (
        <Card className="glass-card border-0 card-hover overflow-hidden group relative">
            {/* Gradient accent */}
            <div className={`absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r ${gradient} opacity-60 group-hover:opacity-100 transition-opacity`} />

            <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                    <div className={`p-2.5 rounded-xl bg-gradient-to-br ${gradient} shadow-lg`}>
                        {icon}
                    </div>
                </div>
                <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-widest mb-1">
                    {label}
                </p>
                <p className="text-2xl font-bold text-foreground">{value}</p>
                {subValue && (
                    <p className="text-xs text-muted-foreground mt-0.5">{subValue}</p>
                )}
            </CardContent>
        </Card>
    );
}

export function WeatherMetrics({ current, daily }: WeatherMetricsProps) {
    const humidityComfort = getHumidityComfort(current.humidity);

    const metrics = [
        {
            icon: <Droplets className="w-5 h-5 text-white" />,
            label: 'Humidity',
            value: `${current.humidity}%`,
            subValue: humidityComfort.level,
            gradient: 'from-blue-500 to-cyan-400',
        },
        {
            icon: <Gauge className="w-5 h-5 text-white" />,
            label: 'Pressure',
            value: formatPressure(current.pressure),
            subValue: current.pressure > 1013 ? 'High' : current.pressure < 1013 ? 'Low' : 'Normal',
            gradient: 'from-purple-500 to-pink-400',
        },
        {
            icon: <Eye className="w-5 h-5 text-white" />,
            label: 'Visibility',
            value: formatVisibility(current.visibility),
            subValue: current.visibility >= 10000 ? 'Clear' : current.visibility >= 5000 ? 'Moderate' : 'Poor',
            gradient: 'from-cyan-500 to-teal-400',
        },
        {
            icon: <Thermometer className="w-5 h-5 text-white" />,
            label: 'Dew Point',
            value: formatTemperature(current.dewPoint),
            subValue: 'Moisture level',
            gradient: 'from-orange-500 to-amber-400',
        },
        {
            icon: <Cloud className="w-5 h-5 text-white" />,
            label: 'Cloud Cover',
            value: `${current.cloudCover}%`,
            subValue: current.cloudCover < 25 ? 'Clear' : current.cloudCover < 50 ? 'Partly Cloudy' : current.cloudCover < 75 ? 'Mostly Cloudy' : 'Overcast',
            gradient: 'from-slate-500 to-slate-400',
        },
    ];

    if (daily) {
        metrics.push(
            {
                icon: <Sunrise className="w-5 h-5 text-white" />,
                label: 'Sunrise',
                value: format(parseISO(daily.sunrise), 'h:mm a'),
                subValue: 'Morning',
                gradient: 'from-amber-500 to-yellow-400',
            },
            {
                icon: <Sunset className="w-5 h-5 text-white" />,
                label: 'Sunset',
                value: format(parseISO(daily.sunset), 'h:mm a'),
                subValue: 'Evening',
                gradient: 'from-orange-600 to-red-400',
            }
        );
    }

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-4">
            {metrics.map((metric, index) => (
                <MetricCard key={index} {...metric} />
            ))}
        </div>
    );
}
