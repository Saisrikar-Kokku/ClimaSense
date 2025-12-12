'use client';

import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Droplets, Clock } from 'lucide-react';
import { HourlyForecast as HourlyForecastType } from '@/types/weather';
import { WeatherIcon } from '@/components/ui/WeatherIcon';
import { Button } from '@/components/ui/button';
import { formatTemperature, formatHour } from '@/lib/utils/formatters';
import { useWeatherStore } from '@/store/weatherStore';

interface HourlyForecastProps {
    hourly: HourlyForecastType[];
}

export function HourlyForecast({ hourly }: HourlyForecastProps) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const { temperatureUnit } = useWeatherStore();

    const scroll = (direction: 'left' | 'right') => {
        if (scrollRef.current) {
            const scrollAmount = 300;
            scrollRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth',
            });
        }
    };

    const hourlyData = hourly.slice(0, 24);

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500">
                        <Clock className="w-4 h-4 text-white" />
                    </div>
                    <h3 className="text-lg font-bold text-foreground">24-Hour Forecast</h3>
                </div>
                <div className="flex gap-2">
                    <Button
                        onClick={() => scroll('left')}
                        variant="secondary"
                        size="icon"
                        className="h-8 w-8 rounded-full bg-secondary/50 hover:bg-secondary border border-border/50"
                    >
                        <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <Button
                        onClick={() => scroll('right')}
                        variant="secondary"
                        size="icon"
                        className="h-8 w-8 rounded-full bg-secondary/50 hover:bg-secondary border border-border/50"
                    >
                        <ChevronRight className="w-4 h-4" />
                    </Button>
                </div>
            </div>

            {/* Scrollable Forecast */}
            <div className="relative">
                <div
                    ref={scrollRef}
                    className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide snap-x snap-mandatory"
                >
                    {hourlyData.map((hour, index) => (
                        <div
                            key={index}
                            className={`flex-shrink-0 snap-start w-[85px] p-3 rounded-2xl
                         glass-card border border-border/30 card-hover
                         flex flex-col items-center gap-2.5 relative overflow-hidden
                         ${index === 0 ? 'ring-2 ring-primary/50' : ''}`}
                        >
                            {/* Now indicator */}
                            {index === 0 && (
                                <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-blue-500 to-purple-500" />
                            )}

                            {/* Time */}
                            <span className={`text-xs font-semibold ${index === 0 ? 'text-primary' : 'text-muted-foreground'}`}>
                                {index === 0 ? 'Now' : formatHour(hour.time)}
                            </span>

                            {/* Icon */}
                            <div className="relative">
                                <WeatherIcon code={hour.weatherCode} isDay={hour.isDay} size="md" />
                            </div>

                            {/* Temperature */}
                            <span className="text-lg font-bold text-foreground">
                                {formatTemperature(hour.temperature, temperatureUnit)}
                            </span>

                            {/* Precipitation */}
                            {hour.precipitationProbability > 0 && (
                                <div className="flex items-center gap-1 text-[10px] text-blue-400 font-medium">
                                    <Droplets className="w-3 h-3" />
                                    <span>{hour.precipitationProbability}%</span>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
