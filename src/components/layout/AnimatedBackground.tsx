'use client';

import { useEffect, useState } from 'react';
import { getWeatherGradient } from '@/lib/utils/weatherCodes';

interface AnimatedBackgroundProps {
    weatherCode: number;
    isDay: boolean;
}

export function AnimatedBackground({ weatherCode, isDay }: AnimatedBackgroundProps) {
    const [mounted, setMounted] = useState(false);
    const gradient = getWeatherGradient(weatherCode, isDay);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) {
        return (
            <div className="fixed inset-0 -z-10 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-900" />
        );
    }

    // Determine weather effects
    const isRainy = (weatherCode >= 51 && weatherCode <= 67) || (weatherCode >= 80 && weatherCode <= 82);
    const isSnowy = (weatherCode >= 71 && weatherCode <= 77) || (weatherCode >= 85 && weatherCode <= 86);
    const isStormy = weatherCode >= 95;
    const isCloudy = weatherCode === 3 || (weatherCode >= 45 && weatherCode <= 48);
    const isClear = weatherCode <= 1;

    return (
        <div className="fixed inset-0 -z-10 overflow-hidden">
            {/* Base Gradient */}
            <div
                className={`absolute inset-0 bg-gradient-to-br ${gradient} transition-all duration-1000`}
            />

            {/* Animated gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

            {/* Sun/Moon glow for clear weather */}
            {isClear && (
                <div
                    className={`absolute top-20 right-20 w-32 h-32 rounded-full blur-3xl
                      ${isDay ? 'bg-yellow-300/30' : 'bg-blue-200/20'}
                      animate-pulse`}
                />
            )}

            {/* Cloud layers for cloudy weather */}
            {(isCloudy || isRainy) && (
                <>
                    <div className="absolute -top-20 -left-20 w-96 h-48 bg-white/10 rounded-full blur-3xl animate-cloud-slow" />
                    <div className="absolute top-10 right-1/4 w-72 h-36 bg-white/5 rounded-full blur-2xl animate-cloud-medium" />
                    <div className="absolute top-40 left-1/3 w-80 h-40 bg-white/10 rounded-full blur-3xl animate-cloud-fast" />
                </>
            )}

            {/* Rain effect */}
            {isRainy && (
                <div className="absolute inset-0 pointer-events-none">
                    {Array.from({ length: 50 }).map((_, i) => (
                        <div
                            key={i}
                            className="rain-drop absolute bg-blue-200/40"
                            style={{
                                left: `${Math.random() * 100}%`,
                                animationDelay: `${Math.random() * 2}s`,
                                animationDuration: `${0.5 + Math.random() * 0.5}s`,
                            }}
                        />
                    ))}
                </div>
            )}

            {/* Snow effect */}
            {isSnowy && (
                <div className="absolute inset-0 pointer-events-none">
                    {Array.from({ length: 40 }).map((_, i) => (
                        <div
                            key={i}
                            className="snow-flake absolute w-2 h-2 bg-white/60 rounded-full"
                            style={{
                                left: `${Math.random() * 100}%`,
                                animationDelay: `${Math.random() * 5}s`,
                                animationDuration: `${3 + Math.random() * 2}s`,
                            }}
                        />
                    ))}
                </div>
            )}

            {/* Lightning effect for storms */}
            {isStormy && (
                <div className="absolute inset-0 animate-lightning pointer-events-none" />
            )}

            {/* Stars for night */}
            {!isDay && isClear && (
                <div className="absolute inset-0 pointer-events-none">
                    {Array.from({ length: 30 }).map((_, i) => (
                        <div
                            key={i}
                            className="absolute w-1 h-1 bg-white rounded-full animate-twinkle"
                            style={{
                                left: `${Math.random() * 100}%`,
                                top: `${Math.random() * 60}%`,
                                animationDelay: `${Math.random() * 3}s`,
                            }}
                        />
                    ))}
                </div>
            )}

            {/* Gradient overlay for depth */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/40" />
        </div>
    );
}
