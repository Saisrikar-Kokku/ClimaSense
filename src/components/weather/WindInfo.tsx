'use client';

import { Wind, Navigation, Gauge } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getWindDirection, getBeaufortScale } from '@/lib/utils/formatters';

interface WindInfoProps {
    speed: number;
    direction: number;
    gusts: number;
}

export function WindInfo({ speed, direction, gusts }: WindInfoProps) {
    const windDir = getWindDirection(direction);
    const beaufort = getBeaufortScale(speed);

    return (
        <Card className="glass-card border-0 overflow-hidden">
            <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-sky-500 to-blue-500 shadow-lg">
                        <Wind className="w-5 h-5 text-white" />
                    </div>
                    <CardTitle className="text-lg font-bold">Wind</CardTitle>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Main Wind Display */}
                <div className="flex items-center gap-6">
                    {/* Animated Compass */}
                    <div className="relative w-24 h-24">
                        {/* Compass background */}
                        <div className="absolute inset-0 rounded-full bg-secondary/30 border-2 border-border/30" />

                        {/* Compass markings */}
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="absolute inset-2 rounded-full border border-border/20" />
                        </div>

                        {/* Direction labels */}
                        <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[10px] font-bold text-primary">N</span>
                        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[10px] font-semibold text-muted-foreground">S</span>
                        <span className="absolute left-1 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-muted-foreground">W</span>
                        <span className="absolute right-1 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-muted-foreground">E</span>

                        {/* Direction Arrow with glow */}
                        <div
                            className="absolute inset-0 flex items-center justify-center transition-transform duration-1000 ease-out"
                            style={{ transform: `rotate(${direction}deg)` }}
                        >
                            <div className="relative">
                                <div className="absolute inset-0 blur-md bg-sky-400 rounded-full opacity-50" />
                                <Navigation className="w-8 h-8 text-sky-400 fill-sky-400 drop-shadow-lg relative z-10" />
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 space-y-2">
                        <p className="text-4xl font-bold text-foreground tracking-tight">
                            {Math.round(speed)}
                            <span className="text-lg font-normal text-muted-foreground ml-1">km/h</span>
                        </p>
                        <p className="text-sm text-muted-foreground">
                            from <span className="font-semibold text-foreground">{windDir}</span> ({direction}°)
                        </p>
                    </div>
                </div>

                {/* Wind Stats Grid */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-secondary/30 rounded-xl p-3 hover:bg-secondary/50 transition-colors border border-border/30">
                        <div className="flex items-center gap-2 mb-1">
                            <Gauge className="w-4 h-4 text-muted-foreground" />
                            <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">
                                Gusts
                            </p>
                        </div>
                        <p className="text-xl font-bold text-foreground">
                            {Math.round(gusts)}
                            <span className="text-xs font-normal text-muted-foreground ml-1">km/h</span>
                        </p>
                    </div>
                    <div className="bg-secondary/30 rounded-xl p-3 hover:bg-secondary/50 transition-colors border border-border/30">
                        <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider mb-1">
                            Beaufort
                        </p>
                        <p className="text-xl font-bold text-foreground">
                            {beaufort.scale}
                        </p>
                        <p className="text-[10px] text-muted-foreground">{beaufort.description}</p>
                    </div>
                </div>

                {/* Wind Speed Bar */}
                <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] text-muted-foreground font-medium">
                        <span>Calm</span>
                        <span>Storm</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-secondary/50 overflow-hidden shadow-inner">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-sky-400 via-blue-500 to-purple-600 transition-all duration-700 shadow-sm"
                            style={{ width: `${Math.min((speed / 100) * 100, 100)}%` }}
                        />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
