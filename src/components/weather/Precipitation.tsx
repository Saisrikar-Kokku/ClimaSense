'use client';

import { CloudRain, Droplet, Umbrella } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { HourlyForecast } from '@/types/weather';

interface PrecipitationProps {
    probability: number;
    amount: number;
    hourlyData?: HourlyForecast[];
}

export function Precipitation({ probability, amount, hourlyData }: PrecipitationProps) {
    const precipTimeline = hourlyData?.slice(0, 12).map((hour) => ({
        time: new Date(hour.time).getHours(),
        probability: hour.precipitationProbability,
        amount: hour.precipitation,
    })) || [];

    const maxProb = Math.max(...precipTimeline.map((h) => h.probability), probability, 1);

    const getIntensityLabel = (mm: number): string => {
        if (mm === 0) return 'None';
        if (mm < 0.5) return 'Trace';
        if (mm < 2.5) return 'Light';
        if (mm < 7.5) return 'Moderate';
        if (mm < 15) return 'Heavy';
        return 'Intense';
    };

    const intensityLabel = getIntensityLabel(amount);

    const getProbColor = () => {
        if (probability === 0) return '#94a3b8';
        if (probability < 40) return '#3b82f6';
        if (probability < 70) return '#f59e0b';
        return '#ef4444';
    };

    const probColor = getProbColor();

    return (
        <Card className="glass-card border-0 overflow-hidden">
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 shadow-lg">
                            <CloudRain className="w-5 h-5 text-white" />
                        </div>
                        <CardTitle className="text-lg font-bold">Precipitation</CardTitle>
                    </div>
                    <Badge
                        className="rounded-full font-semibold px-3"
                        style={{
                            backgroundColor: probColor + '20',
                            color: probColor,
                            borderColor: probColor + '40'
                        }}
                    >
                        {probability}% chance
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Current Precipitation */}
                <div className="flex items-center gap-4">
                    <div
                        className="w-20 h-20 rounded-2xl flex items-center justify-center relative overflow-hidden"
                        style={{ backgroundColor: probColor + '15' }}
                    >
                        {/* Glow effect */}
                        <div
                            className="absolute inset-0 blur-xl opacity-40"
                            style={{ backgroundColor: probColor }}
                        />
                        <div className="text-center relative z-10">
                            <span className="text-2xl font-bold" style={{ color: probColor }}>{probability}</span>
                            <span className="text-sm" style={{ color: probColor }}>%</span>
                        </div>
                    </div>
                    <div className="flex-1">
                        <p className="text-sm font-semibold text-foreground flex items-center gap-2">
                            <Umbrella className="w-4 h-4" style={{ color: probColor }} />
                            {probability === 0 ? 'No rain expected' : `${probability}% chance of rain`}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {amount > 0 ? `${amount.toFixed(1)} mm • ${intensityLabel}` : 'Currently dry'}
                        </p>
                    </div>
                </div>

                {/* Hourly Probability Chart */}
                {precipTimeline.length > 0 && (
                    <div>
                        <p className="text-xs text-muted-foreground mb-2 font-semibold">Next 12 Hours</p>
                        <div className="flex items-end gap-1 h-20">
                            {precipTimeline.map((hour, index) => {
                                const height = maxProb > 0 ? (hour.probability / maxProb) * 100 : 0;
                                return (
                                    <div key={index} className="flex-1 flex flex-col items-center gap-1 group">
                                        {hour.probability > 0 && (
                                            <span className="text-[8px] text-blue-400 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                                                {hour.probability}%
                                            </span>
                                        )}
                                        <div
                                            className="w-full rounded-t bg-gradient-to-t from-blue-600 to-cyan-400 transition-all duration-300 hover:scale-105 shadow-sm"
                                            style={{ height: `${Math.max(height, 4)}%`, minHeight: '3px' }}
                                        />
                                        <span className="text-[9px] text-muted-foreground font-medium">
                                            {hour.time.toString().padStart(2, '0')}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Precipitation Amount Display */}
                {amount > 0 && (
                    <div className="flex items-center gap-3 p-3 bg-blue-500/10 rounded-xl border border-blue-500/20">
                        <Droplet className="w-5 h-5 text-blue-400" />
                        <div>
                            <p className="text-sm font-semibold text-foreground">
                                Current: {amount.toFixed(1)} mm
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {intensityLabel} precipitation
                            </p>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
