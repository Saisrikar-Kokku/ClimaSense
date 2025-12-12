'use client';

import { format } from 'date-fns';
import { MapPin, RefreshCw, Star, StarOff, ArrowUp, ArrowDown, Sparkles, CheckCircle, Globe } from 'lucide-react';
import { CurrentWeather as CurrentWeatherType, Location, DailyForecast } from '@/types/weather';
import { WeatherIcon } from '@/components/ui/WeatherIcon';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatTemperature } from '@/lib/utils/formatters';
import { getWeatherDescription } from '@/lib/utils/weatherCodes';
import { formatLocationName } from '@/lib/api/geocoding';
import { useWeatherStore } from '@/store/weatherStore';

interface CurrentWeatherProps {
    weather: CurrentWeatherType;
    location: Location;
    daily?: DailyForecast;
    onRefresh?: () => void;
    isRefreshing?: boolean;
}

export function CurrentWeather({
    weather,
    location,
    daily,
    onRefresh,
    isRefreshing = false,
}: CurrentWeatherProps) {
    const { temperatureUnit, favoriteLocations, addFavoriteLocation, removeFavoriteLocation, dataSource } = useWeatherStore();

    const isFavorite = favoriteLocations.some(
        (l) => l.lat === location.lat && l.lon === location.lon
    );

    const toggleFavorite = () => {
        if (isFavorite) {
            const fav = favoriteLocations.find(
                (l) => l.lat === location.lat && l.lon === location.lon
            );
            if (fav?.id) removeFavoriteLocation(fav.id);
        } else {
            addFavoriteLocation({ ...location, id: `${location.lat}-${location.lon}` });
        }
    };

    const currentTime = format(new Date(), 'EEEE, MMMM d');
    const currentTimeShort = format(new Date(), 'h:mm a');

    return (
        <div className="relative overflow-hidden rounded-3xl glass-card gradient-border">
            {/* Animated background orbs */}
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute -top-32 -right-32 w-96 h-96 bg-blue-500/20 rounded-full blur-[100px] animate-pulse" />
                <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-purple-500/20 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }} />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-cyan-500/10 rounded-full blur-[80px] animate-pulse" style={{ animationDelay: '2s' }} />
            </div>

            <div className="relative z-10 p-8 md:p-12">
                <div className="flex flex-col lg:flex-row items-center lg:items-start lg:justify-between gap-8">
                    {/* Left side - Location & Icon */}
                    <div className="text-center lg:text-left flex-1">
                        {/* Location */}
                        <div className="flex items-center justify-center lg:justify-start gap-2 mb-1">
                            <div className="p-1.5 rounded-lg bg-primary/20">
                                <MapPin className="w-4 h-4 text-primary" />
                            </div>
                            <h1 className="text-xl font-bold text-foreground">{formatLocationName(location)}</h1>
                            <button
                                onClick={toggleFavorite}
                                className="p-1.5 rounded-lg hover:bg-secondary/50 transition-all hover:scale-110"
                            >
                                {isFavorite ? (
                                    <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                ) : (
                                    <StarOff className="w-4 h-4 text-muted-foreground hover:text-yellow-400" />
                                )}
                            </button>
                        </div>

                        {/* Date & Time */}
                        <p className="text-sm text-muted-foreground mb-8">{currentTime} • {currentTimeShort}</p>

                        {/* Weather Icon - Large with glow */}
                        <div className="flex justify-center lg:justify-start mb-6">
                            <div className="relative">
                                {/* Glow effect */}
                                <div className="absolute inset-0 scale-150 blur-3xl opacity-30">
                                    <WeatherIcon code={weather.weatherCode} isDay={weather.isDay} size="2xl" />
                                </div>
                                {/* Main icon */}
                                <WeatherIcon
                                    code={weather.weatherCode}
                                    isDay={weather.isDay}
                                    size="2xl"
                                    className="relative z-10 animate-float drop-shadow-2xl"
                                />
                            </div>
                        </div>

                        {/* Weather Description */}
                        <div className="flex items-center justify-center lg:justify-start gap-2">
                            <Badge className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 border-blue-500/30 text-foreground px-4 py-1.5 rounded-full font-medium">
                                <Sparkles className="w-3 h-3 mr-1.5" />
                                {getWeatherDescription(weather.weatherCode)}
                            </Badge>
                        </div>
                    </div>

                    {/* Center - Temperature Display */}
                    <div className="text-center flex-1">
                        {/* Main Temperature with gradient */}
                        <div className="relative inline-block">
                            <span className="text-[120px] md:text-[150px] font-extralight leading-none tracking-tighter text-gradient">
                                {Math.round(weather.temperature)}
                            </span>
                            <span className="absolute top-4 -right-8 text-4xl md:text-5xl font-light text-muted-foreground">
                                °{temperatureUnit}
                            </span>
                        </div>

                        {/* Feels Like */}
                        <p className="text-lg text-muted-foreground mt-4">
                            Feels like{' '}
                            <span className="font-semibold text-foreground">
                                {formatTemperature(weather.feelsLike, temperatureUnit)}
                            </span>
                        </p>

                        {/* High/Low with animated bars */}
                        {daily && (
                            <div className="flex items-center justify-center gap-6 mt-6">
                                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500/10 border border-orange-500/20">
                                    <ArrowUp className="w-4 h-4 text-orange-400" />
                                    <span className="font-bold text-foreground">
                                        {formatTemperature(daily.temperatureMax, temperatureUnit)}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-500/10 border border-blue-500/20">
                                    <ArrowDown className="w-4 h-4 text-blue-400" />
                                    <span className="font-bold text-foreground">
                                        {formatTemperature(daily.temperatureMin, temperatureUnit)}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right side - Refresh & Data Source */}
                    <div className="flex flex-col items-center lg:items-end gap-4">
                        {onRefresh && (
                            <Button
                                onClick={onRefresh}
                                disabled={isRefreshing}
                                variant="secondary"
                                size="sm"
                                className="rounded-full gap-2 bg-secondary/50 hover:bg-secondary border border-border/50"
                            >
                                <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                                {isRefreshing ? 'Updating...' : 'Refresh'}
                            </Button>
                        )}

                        {/* Data Source Indicator */}
                        {dataSource && (
                            <div
                                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${dataSource === 'weatherapi'
                                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                        : 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                                    }`}
                                title={dataSource === 'weatherapi' ? 'Data from WeatherAPI.com (Real-time station data)' : 'Data from Open-Meteo (Model forecast)'}
                            >
                                {dataSource === 'weatherapi' ? (
                                    <>
                                        <CheckCircle className="w-3 h-3" />
                                        <span>Accurate</span>
                                    </>
                                ) : (
                                    <>
                                        <Globe className="w-3 h-3" />
                                        <span>Model</span>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
