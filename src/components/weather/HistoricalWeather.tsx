'use client';

import { useState, useEffect, useMemo } from 'react';
import { format, parseISO } from 'date-fns';
import {
    Sun,
    Sunrise,
    Sunset,
    Thermometer,
    Droplets,
    Wind,
    Cloud,
    History,
    TrendingUp,
    TrendingDown,
    Minus,
} from 'lucide-react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    ReferenceLine,
    Area,
    AreaChart,
    BarChart,
    Bar,
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { WeatherIcon } from '@/components/ui/WeatherIcon';
import { HistoricalWeatherData, HistoricalHourly, YearComparisonData, calculateAnomaly } from '@/lib/api/history';
import { formatTemperature } from '@/lib/utils/formatters';
import { getWeatherDescription } from '@/lib/utils/weatherCodes';

interface HourlyTimelineProps {
    data: HistoricalHourly[];
    sunrise?: string;
    sunset?: string;
}

export function HourlyTimeline({ data, sunrise, sunset }: HourlyTimelineProps) {
    const chartData = data.map((hour) => ({
        time: format(parseISO(hour.time), 'HH:mm'),
        hour: format(parseISO(hour.time), 'ha'),
        temperature: Math.round(hour.temperature),
        humidity: hour.humidity,
        precipitation: hour.precipitation,
        windSpeed: Math.round(hour.windSpeed),
        weatherCode: hour.weatherCode,
    }));

    // Extract sunrise/sunset hours for reference lines
    const sunriseHour = sunrise ? format(parseISO(sunrise), 'HH:mm') : null;
    const sunsetHour = sunset ? format(parseISO(sunset), 'HH:mm') : null;

    return (
        <Card className="glass-card border-0">
            <CardHeader className="pb-2">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 shadow-lg">
                        <History className="w-5 h-5 text-white" />
                    </div>
                    <CardTitle className="text-lg font-bold">Hourly Timeline</CardTitle>
                </div>
            </CardHeader>
            <CardContent>
                {/* Temperature Chart */}
                <div className="h-48 mb-4">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <XAxis
                                dataKey="hour"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 10, fill: '#94a3b8' }}
                                interval={2}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 10, fill: '#94a3b8' }}
                                width={30}
                                domain={['auto', 'auto']}
                                tickFormatter={(v) => `${v}°`}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(30, 41, 59, 0.95)',
                                    border: '1px solid rgba(148, 163, 184, 0.2)',
                                    borderRadius: '12px',
                                    padding: '12px',
                                }}
                                labelStyle={{ color: '#f8fafc', fontWeight: 600 }}
                                itemStyle={{ color: '#94a3b8' }}
                                formatter={(value: number) => [`${value}°C`, 'Temperature']}
                            />
                            {sunriseHour && (
                                <ReferenceLine
                                    x={sunriseHour.replace(':', '')}
                                    stroke="#fbbf24"
                                    strokeDasharray="5 5"
                                    label={{ value: '🌅', position: 'top' }}
                                />
                            )}
                            {sunsetHour && (
                                <ReferenceLine
                                    x={sunsetHour.replace(':', '')}
                                    stroke="#f97316"
                                    strokeDasharray="5 5"
                                    label={{ value: '🌇', position: 'top' }}
                                />
                            )}
                            <Area
                                type="monotone"
                                dataKey="temperature"
                                stroke="#f97316"
                                strokeWidth={2}
                                fill="url(#tempGradient)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* Sunrise/Sunset Info */}
                {(sunrise || sunset) && (
                    <div className="flex items-center justify-center gap-6 py-3 border-t border-border/30">
                        {sunrise && (
                            <div className="flex items-center gap-2 text-sm">
                                <Sunrise className="w-4 h-4 text-amber-400" />
                                <span className="text-muted-foreground">Sunrise</span>
                                <span className="font-semibold text-foreground">
                                    {format(parseISO(sunrise), 'h:mm a')}
                                </span>
                            </div>
                        )}
                        {sunset && (
                            <div className="flex items-center gap-2 text-sm">
                                <Sunset className="w-4 h-4 text-orange-400" />
                                <span className="text-muted-foreground">Sunset</span>
                                <span className="font-semibold text-foreground">
                                    {format(parseISO(sunset), 'h:mm a')}
                                </span>
                            </div>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}

interface YearComparisonChartProps {
    data: YearComparisonData[];
    selectedDate: Date;
}

export function YearComparisonChart({ data, selectedDate }: YearComparisonChartProps) {
    const chartData = data.map((item) => ({
        year: item.year.toString(),
        max: Math.round(item.temperatureMax),
        min: Math.round(item.temperatureMin),
        avg: Math.round(item.temperatureAvg),
        precipitation: item.precipitationSum,
    }));

    // Calculate anomaly for the most recent year
    const avgTemps = data.slice(0, -1).map((d) => d.temperatureAvg);
    const latestTemp = data[data.length - 1]?.temperatureAvg ?? 0;
    const anomaly = calculateAnomaly(latestTemp, avgTemps);

    const getAnomalyColor = () => {
        switch (anomaly.status) {
            case 'hot': return 'text-red-500';
            case 'warm': return 'text-orange-400';
            case 'cold': return 'text-blue-400';
            case 'freezing': return 'text-cyan-400';
            default: return 'text-green-400';
        }
    };

    const getAnomalyIcon = () => {
        if (anomaly.deviation > 0) return <TrendingUp className="w-4 h-4" />;
        if (anomaly.deviation < 0) return <TrendingDown className="w-4 h-4" />;
        return <Minus className="w-4 h-4" />;
    };

    return (
        <Card className="glass-card border-0">
            <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-500 to-pink-400 shadow-lg">
                            <TrendingUp className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <CardTitle className="text-lg font-bold">10-Year Comparison</CardTitle>
                            <p className="text-xs text-muted-foreground">
                                {format(selectedDate, 'MMMM d')} across years
                            </p>
                        </div>
                    </div>
                    {/* Anomaly Badge */}
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${getAnomalyColor()} bg-secondary/50`}>
                        {getAnomalyIcon()}
                        <span>
                            {anomaly.deviation > 0 ? '+' : ''}
                            {anomaly.deviation.toFixed(1)}°C
                        </span>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {/* Temperature Range Chart */}
                <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData} barGap={-20}>
                            <XAxis
                                dataKey="year"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 10, fill: '#94a3b8' }}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 10, fill: '#94a3b8' }}
                                width={30}
                                tickFormatter={(v) => `${v}°`}
                            />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: 'rgba(30, 41, 59, 0.95)',
                                    border: '1px solid rgba(148, 163, 184, 0.2)',
                                    borderRadius: '12px',
                                    padding: '12px',
                                }}
                                labelStyle={{ color: '#f8fafc', fontWeight: 600 }}
                                formatter={(value: number, name: string) => {
                                    const labels: Record<string, string> = {
                                        max: 'High',
                                        min: 'Low',
                                        avg: 'Average',
                                    };
                                    return [`${value}°C`, labels[name] || name];
                                }}
                            />
                            <Bar dataKey="min" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                            <Bar dataKey="max" fill="#f97316" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Legend */}
                <div className="flex items-center justify-center gap-6 mt-4 pt-4 border-t border-border/30">
                    <div className="flex items-center gap-2 text-xs">
                        <div className="w-3 h-3 rounded bg-blue-500" />
                        <span className="text-muted-foreground">Low</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                        <div className="w-3 h-3 rounded bg-orange-500" />
                        <span className="text-muted-foreground">High</span>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

interface HistoricalDaySummaryProps {
    data: HistoricalWeatherData;
}

export function HistoricalDaySummary({ data }: HistoricalDaySummaryProps) {
    const { daily, hourly } = data;

    // Find peak temperature hour
    const peakHour = hourly.reduce((peak, hour) =>
        hour.temperature > peak.temperature ? hour : peak
        , hourly[0]);

    return (
        <Card className="glass-card border-0 gradient-border overflow-hidden">
            <div className="relative p-6">
                {/* Background orbs */}
                <div className="absolute -top-20 -right-20 w-48 h-48 bg-orange-500/20 rounded-full blur-[80px]" />
                <div className="absolute -bottom-20 -left-20 w-48 h-48 bg-blue-500/20 rounded-full blur-[80px]" />

                <div className="relative z-10">
                    {/* Date & Weather */}
                    <div className="flex items-start justify-between mb-6">
                        <div>
                            <p className="text-sm text-muted-foreground mb-1">Weather on</p>
                            <h2 className="text-2xl font-bold text-gradient">
                                {format(parseISO(daily.date), 'EEEE, MMMM d, yyyy')}
                            </h2>
                        </div>
                        <WeatherIcon code={daily.weatherCode} isDay size="lg" className="animate-float" />
                    </div>

                    {/* Weather Description */}
                    <Badge className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 border-blue-500/30 text-foreground px-4 py-1.5 rounded-full font-medium mb-6">
                        {getWeatherDescription(daily.weatherCode)}
                    </Badge>

                    {/* Temperature Display */}
                    <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="text-center p-4 rounded-2xl bg-orange-500/10 border border-orange-500/20">
                            <p className="text-xs text-muted-foreground font-medium mb-1">High</p>
                            <p className="text-3xl font-bold text-orange-400">
                                {Math.round(daily.temperatureMax)}°
                            </p>
                        </div>
                        <div className="text-center p-4 rounded-2xl bg-purple-500/10 border border-purple-500/20">
                            <p className="text-xs text-muted-foreground font-medium mb-1">Average</p>
                            <p className="text-3xl font-bold text-purple-400">
                                {Math.round(daily.temperatureAvg)}°
                            </p>
                        </div>
                        <div className="text-center p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20">
                            <p className="text-xs text-muted-foreground font-medium mb-1">Low</p>
                            <p className="text-3xl font-bold text-blue-400">
                                {Math.round(daily.temperatureMin)}°
                            </p>
                        </div>
                    </div>

                    {/* Additional Metrics */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/30">
                            <Droplets className="w-5 h-5 text-blue-400" />
                            <div>
                                <p className="text-xs text-muted-foreground">Precipitation</p>
                                <p className="text-sm font-semibold">{daily.precipitationSum.toFixed(1)} mm</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/30">
                            <Wind className="w-5 h-5 text-cyan-400" />
                            <div>
                                <p className="text-xs text-muted-foreground">Max Wind</p>
                                <p className="text-sm font-semibold">{Math.round(daily.windSpeedMax)} km/h</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    );
}
