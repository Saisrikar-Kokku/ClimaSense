'use client';

import { Sun, AlertTriangle, Shield } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getUVCategory } from '@/lib/utils/formatters';
import { HourlyForecast } from '@/types/weather';

interface UVIndexProps {
    currentUV: number;
    hourlyData?: HourlyForecast[];
}

export function UVIndex({ currentUV, hourlyData }: UVIndexProps) {
    const uvInfo = getUVCategory(currentUV);

    const uvTimeline = hourlyData?.slice(0, 12).map((hour) => ({
        time: new Date(hour.time).getHours(),
        uv: hour.uvIndex,
    })) || [];

    const maxUV = Math.max(...uvTimeline.map((h) => h.uv), currentUV, 1);

    return (
        <Card className="glass-card border-0 overflow-hidden">
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-400 shadow-lg">
                            <Sun className="w-5 h-5 text-white" />
                        </div>
                        <CardTitle className="text-lg font-bold">UV Index</CardTitle>
                    </div>
                    <Badge
                        className="rounded-full font-semibold px-3"
                        style={{
                            backgroundColor: uvInfo.color + '20',
                            color: uvInfo.color,
                            borderColor: uvInfo.color + '40'
                        }}
                    >
                        {uvInfo.category}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Current UV Display */}
                <div className="flex items-center gap-4">
                    <div
                        className="w-20 h-20 rounded-2xl flex items-center justify-center relative overflow-hidden"
                        style={{ backgroundColor: uvInfo.color + '15' }}
                    >
                        {/* Glow effect */}
                        <div
                            className="absolute inset-0 blur-xl opacity-50"
                            style={{ backgroundColor: uvInfo.color }}
                        />
                        <span
                            className="text-3xl font-bold relative z-10"
                            style={{ color: uvInfo.color }}
                        >
                            {Math.round(currentUV)}
                        </span>
                    </div>
                    <div className="flex-1">
                        <p className="text-sm font-semibold text-foreground mb-1 flex items-center gap-2">
                            <Shield className="w-4 h-4" style={{ color: uvInfo.color }} />
                            {uvInfo.maxExposure}
                        </p>
                        <p className="text-sm text-muted-foreground">{uvInfo.advice}</p>
                    </div>
                </div>

                {/* UV Scale */}
                <div className="space-y-2">
                    <div className="relative h-2.5 rounded-full bg-gradient-to-r from-emerald-500 via-yellow-500 via-orange-500 via-red-500 to-purple-600 overflow-hidden shadow-inner">
                        <div
                            className="absolute w-4 h-4 bg-white rounded-full -top-0.5 shadow-lg border-2 transition-all duration-700"
                            style={{
                                left: `${Math.min((currentUV / 11) * 100, 100)}%`,
                                transform: 'translateX(-50%)',
                                borderColor: uvInfo.color
                            }}
                        />
                    </div>
                    <div className="flex justify-between text-[10px] text-muted-foreground font-medium">
                        <span>Low</span>
                        <span>Moderate</span>
                        <span>High</span>
                        <span>Very High</span>
                        <span>Extreme</span>
                    </div>
                </div>

                {/* UV Timeline */}
                {uvTimeline.length > 0 && (
                    <div>
                        <p className="text-xs text-muted-foreground mb-2 font-semibold">Today's Timeline</p>
                        <div className="flex items-end gap-1 h-16">
                            {uvTimeline.map((hour, index) => {
                                const height = maxUV > 0 ? (hour.uv / maxUV) * 100 : 0;
                                const uvCat = getUVCategory(hour.uv);
                                return (
                                    <div key={index} className="flex-1 flex flex-col items-center gap-1">
                                        <div
                                            className="w-full rounded-t transition-all duration-300 hover:opacity-80"
                                            style={{
                                                height: `${Math.max(height, 8)}%`,
                                                backgroundColor: uvCat.color + '80'
                                            }}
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

                {/* Warning */}
                {currentUV >= 8 && (
                    <div className="flex items-start gap-2 p-3 bg-destructive/10 rounded-xl border border-destructive/20">
                        <AlertTriangle className="w-4 h-4 text-destructive flex-shrink-0" />
                        <p className="text-xs text-destructive font-medium">
                            Very high UV! Wear SPF 30+ sunscreen and protective clothing.
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
