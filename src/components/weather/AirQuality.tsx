'use client';

import { Wind, AlertCircle, Leaf } from 'lucide-react';
import { AirQuality as AirQualityType } from '@/types/weather';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { getAQICategory } from '@/lib/utils/formatters';
import { getPollutantInfo } from '@/lib/api/airQuality';

interface AirQualityProps {
    airQuality: AirQualityType;
}

export function AirQuality({ airQuality }: AirQualityProps) {
    const aqiInfo = getAQICategory(airQuality.aqi);

    const pollutants = [
        { key: 'pm25', value: airQuality.pm25 },
        { key: 'pm10', value: airQuality.pm10 },
        { key: 'o3', value: airQuality.o3 },
        { key: 'co', value: airQuality.co },
        { key: 'so2', value: airQuality.so2 },
        { key: 'no2', value: airQuality.no2 },
    ];

    return (
        <Card className="glass-card border-0 overflow-hidden">
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-green-400 shadow-lg">
                            <Leaf className="w-5 h-5 text-white" />
                        </div>
                        <CardTitle className="text-lg font-bold">Air Quality</CardTitle>
                    </div>
                    <Badge
                        className="rounded-full font-semibold px-3"
                        style={{
                            backgroundColor: aqiInfo.color + '20',
                            color: aqiInfo.color,
                            borderColor: aqiInfo.color + '40'
                        }}
                    >
                        {aqiInfo.category}
                    </Badge>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Main AQI Display */}
                <div className="flex items-center gap-4">
                    <div
                        className="w-20 h-20 rounded-2xl flex items-center justify-center relative overflow-hidden"
                        style={{ backgroundColor: aqiInfo.color + '15' }}
                    >
                        {/* Glow effect */}
                        <div
                            className="absolute inset-0 blur-xl opacity-50"
                            style={{ backgroundColor: aqiInfo.color }}
                        />
                        <span
                            className="text-3xl font-bold relative z-10"
                            style={{ color: aqiInfo.color }}
                        >
                            {Math.round(airQuality.aqi)}
                        </span>
                    </div>
                    <div className="flex-1">
                        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                            {aqiInfo.advice}
                        </p>
                    </div>
                </div>

                {/* AQI Scale */}
                <div className="space-y-2">
                    <div className="h-2.5 rounded-full bg-gradient-to-r from-emerald-500 via-yellow-500 via-orange-500 via-red-500 to-purple-600 relative overflow-hidden shadow-inner">
                        <div
                            className="absolute w-4 h-4 bg-white rounded-full -top-0.5 shadow-lg border-2 transition-all duration-700"
                            style={{
                                left: `${Math.min(airQuality.aqi / 5, 100)}%`,
                                transform: 'translateX(-50%)',
                                borderColor: aqiInfo.color
                            }}
                        />
                    </div>
                    <div className="flex justify-between text-[10px] text-muted-foreground font-medium">
                        <span>Good</span>
                        <span>Moderate</span>
                        <span>Unhealthy</span>
                        <span>Hazardous</span>
                    </div>
                </div>

                {/* Pollutant Breakdown */}
                <div className="grid grid-cols-3 gap-2">
                    {pollutants.map((pollutant) => {
                        const info = getPollutantInfo(pollutant.key);
                        return (
                            <div
                                key={pollutant.key}
                                className="bg-secondary/30 rounded-xl p-2.5 text-center hover:bg-secondary/50 transition-colors border border-border/30"
                            >
                                <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-0.5">
                                    {info.name}
                                </p>
                                <p className="text-sm font-bold text-foreground">
                                    {pollutant.value.toFixed(1)}
                                </p>
                            </div>
                        );
                    })}
                </div>

                {/* Health Alert */}
                {airQuality.aqi > 100 && (
                    <div className="flex items-start gap-2 p-3 bg-destructive/10 rounded-xl border border-destructive/20">
                        <AlertCircle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-destructive font-medium">
                            Air quality is{' '}
                            {airQuality.aqi > 150 ? 'unhealthy' : 'unhealthy for sensitive groups'}.
                            Consider limiting outdoor activities.
                        </p>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
