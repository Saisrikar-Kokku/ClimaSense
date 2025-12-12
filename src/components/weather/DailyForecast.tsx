'use client';

import { Droplets, ChevronRight, Calendar } from 'lucide-react';
import { DailyForecast as DailyForecastType } from '@/types/weather';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { WeatherIcon } from '@/components/ui/WeatherIcon';
import { formatTemperature, formatShortDay } from '@/lib/utils/formatters';
import { useWeatherStore } from '@/store/weatherStore';

interface DailyForecastProps {
    daily: DailyForecastType[];
    onDayClick?: (day: DailyForecastType) => void;
}

export function DailyForecast({ daily, onDayClick }: DailyForecastProps) {
    const { temperatureUnit } = useWeatherStore();

    const weekForecast = daily.slice(0, 7);

    const minTemp = Math.min(...weekForecast.map((d) => d.temperatureMin));
    const maxTemp = Math.max(...weekForecast.map((d) => d.temperatureMax));
    const tempRange = maxTemp - minTemp;

    return (
        <Card className="glass-card border-0 overflow-hidden">
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 shadow-lg">
                            <Calendar className="w-5 h-5 text-white" />
                        </div>
                        <CardTitle className="text-lg font-bold">7-Day Forecast</CardTitle>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-0">
                <div className="divide-y divide-border/30">
                    {weekForecast.map((day, index) => {
                        const lowPercent = tempRange > 0 ? ((day.temperatureMin - minTemp) / tempRange) * 100 : 0;
                        const highPercent = tempRange > 0 ? ((day.temperatureMax - minTemp) / tempRange) * 100 : 100;

                        return (
                            <div
                                key={index}
                                onClick={() => onDayClick?.(day)}
                                className={`flex items-center gap-4 px-5 py-4
                           hover:bg-secondary/30 transition-colors
                           ${onDayClick ? 'cursor-pointer' : ''}
                           ${index === 0 ? 'bg-primary/5' : ''}`}
                            >
                                {/* Day */}
                                <div className="w-20 flex-shrink-0">
                                    <span className={`text-sm font-bold ${index === 0 ? 'text-primary' : 'text-foreground'}`}>
                                        {index === 0 ? 'Today' : formatShortDay(day.date)}
                                    </span>
                                </div>

                                {/* Icon */}
                                <div className="w-12 flex-shrink-0 flex justify-center">
                                    <WeatherIcon code={day.weatherCode} isDay size="sm" />
                                </div>

                                {/* Precipitation */}
                                <div className="w-14 flex-shrink-0">
                                    {day.precipitationProbabilityMax > 0 ? (
                                        <div className="flex items-center gap-1 text-xs text-blue-400 font-medium">
                                            <Droplets className="w-3.5 h-3.5" />
                                            <span>{day.precipitationProbabilityMax}%</span>
                                        </div>
                                    ) : (
                                        <span className="text-xs text-muted-foreground/30">—</span>
                                    )}
                                </div>

                                {/* Temperature Range Bar */}
                                <div className="flex-1 flex items-center gap-3">
                                    <span className="text-sm text-muted-foreground w-12 text-right tabular-nums font-medium">
                                        {formatTemperature(day.temperatureMin, temperatureUnit)}
                                    </span>

                                    <div className="flex-1 h-2 bg-secondary/50 rounded-full relative overflow-hidden">
                                        <div
                                            className="absolute h-full rounded-full bg-gradient-to-r from-blue-500 via-yellow-400 to-orange-500 shadow-sm"
                                            style={{
                                                left: `${lowPercent}%`,
                                                right: `${100 - highPercent}%`,
                                            }}
                                        />
                                    </div>

                                    <span className="text-sm font-bold text-foreground w-12 tabular-nums">
                                        {formatTemperature(day.temperatureMax, temperatureUnit)}
                                    </span>
                                </div>

                                {/* Arrow */}
                                {onDayClick && (
                                    <ChevronRight className="w-4 h-4 text-muted-foreground/40" />
                                )}
                            </div>
                        );
                    })}
                </div>
            </CardContent>
        </Card>
    );
}
