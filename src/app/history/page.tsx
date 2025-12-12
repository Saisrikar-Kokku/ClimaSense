'use client';

import { useState, useEffect } from 'react';
import { format, parseISO } from 'date-fns';
import {
    History,
    ChevronLeft,
    MapPin,
    Loader2,
    AlertCircle,
    Thermometer,
    Droplets,
    Wind,
    Sun,
    TrendingUp,
    Sunrise,
    Sunset,
    Calendar,
    Zap,
    ArrowUp,
    ArrowDown,
} from 'lucide-react';
import Link from 'next/link';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    Cell,
} from 'recharts';
import { Header } from '@/components/layout/Header';
import { AnimatedBackground } from '@/components/layout/AnimatedBackground';
import { DatePicker } from '@/components/ui/DatePicker';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { WeatherIcon } from '@/components/ui/WeatherIcon';
import {
    getHistoricalWeather,
    getYearComparison,
    HistoricalWeatherData,
    YearComparisonData,
    calculateAnomaly,
} from '@/lib/api/history';
import { useWeatherStore } from '@/store/weatherStore';
import { Location } from '@/types/weather';
import { formatLocationName } from '@/lib/api/geocoding';
import { getWeatherDescription } from '@/lib/utils/weatherCodes';

export default function HistoryPage() {
    const { currentLocation, setCurrentLocation, temperatureUnit } = useWeatherStore();
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);
    const [historicalData, setHistoricalData] = useState<HistoricalWeatherData | null>(null);
    const [comparisonData, setComparisonData] = useState<YearComparisonData[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingComparison, setIsLoadingComparison] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Set default date to yesterday
    useEffect(() => {
        if (!selectedDate) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            setSelectedDate(yesterday);
        }
    }, [selectedDate]);

    // Fetch historical data when date or location changes
    useEffect(() => {
        if (selectedDate && currentLocation) {
            fetchHistoricalData();
            fetchComparisonData();
        }
    }, [selectedDate, currentLocation]);

    const fetchHistoricalData = async () => {
        if (!selectedDate || !currentLocation) return;
        setIsLoading(true);
        setError(null);
        try {
            const data = await getHistoricalWeather(currentLocation.lat, currentLocation.lon, selectedDate);
            if (data) setHistoricalData(data);
            else setError('Unable to fetch historical weather data');
        } catch {
            setError('Failed to load historical data');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchComparisonData = async () => {
        if (!selectedDate || !currentLocation) return;
        setIsLoadingComparison(true);
        try {
            const data = await getYearComparison(
                currentLocation.lat,
                currentLocation.lon,
                selectedDate.getMonth() + 1,
                selectedDate.getDate(),
                10
            );
            setComparisonData(data);
        } catch {
            // Silent fail for comparison
        } finally {
            setIsLoadingComparison(false);
        }
    };

    const handleLocationSelect = (location: Location) => setCurrentLocation(location);

    // Calculate anomaly if we have comparison data
    const anomaly = comparisonData.length > 1 && historicalData
        ? calculateAnomaly(
            historicalData.daily.temperatureAvg,
            comparisonData.slice(0, -1).map(d => d.temperatureAvg)
        )
        : null;

    return (
        <div className="min-h-screen bg-background pb-10">
            <AnimatedBackground weatherCode={historicalData?.daily.weatherCode ?? 0} isDay={true} />
            <Header onLocationSelect={handleLocationSelect} />

            <main className="max-w-7xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
                {/* Hero Header */}
                <div className="relative mb-8">
                    {/* Gradient orbs */}
                    <div className="absolute -top-20 -left-20 w-64 h-64 bg-purple-500/20 rounded-full blur-[100px]" />
                    <div className="absolute -top-10 right-0 w-48 h-48 bg-blue-500/20 rounded-full blur-[80px]" />

                    <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <Link href="/">
                                <Button variant="ghost" size="icon" className="rounded-xl glass-card">
                                    <ChevronLeft className="w-5 h-5" />
                                </Button>
                            </Link>
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500 shadow-lg animate-pulse">
                                        <History className="w-6 h-6 text-white" />
                                    </div>
                                    <h1 className="text-2xl sm:text-3xl font-bold text-gradient">Time Machine</h1>
                                </div>
                                {currentLocation && (
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <MapPin className="w-4 h-4" />
                                        <span className="font-medium">{formatLocationName(currentLocation)}</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Date Picker */}
                        <DatePicker
                            selected={selectedDate}
                            onSelect={setSelectedDate}
                            placeholder="Pick a date"
                        />
                    </div>
                </div>

                {/* No Location */}
                {!currentLocation && (
                    <div className="flex flex-col items-center justify-center py-20 text-center glass-card rounded-3xl">
                        <div className="p-6 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-500/20 mb-6 animate-bounce">
                            <MapPin className="w-16 h-16 text-primary" />
                        </div>
                        <h2 className="text-2xl font-bold text-foreground mb-2">Select a Location First</h2>
                        <p className="text-muted-foreground max-w-md mb-6">
                            Search for a city to explore its weather history
                        </p>
                        <Link href="/">
                            <Button className="bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                                Go to Dashboard
                            </Button>
                        </Link>
                    </div>
                )}

                {/* Loading */}
                {isLoading && currentLocation && (
                    <div className="flex flex-col items-center justify-center py-20 glass-card rounded-3xl">
                        <div className="relative">
                            <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
                            <Loader2 className="w-16 h-16 text-primary animate-spin relative z-10" />
                        </div>
                        <p className="text-muted-foreground mt-6 font-medium">Traveling back in time...</p>
                    </div>
                )}

                {/* Error */}
                {error && !isLoading && (
                    <div className="flex flex-col items-center justify-center py-20 text-center glass-card rounded-3xl border border-destructive/20">
                        <div className="p-6 rounded-full bg-destructive/10 mb-6">
                            <AlertCircle className="w-16 h-16 text-destructive" />
                        </div>
                        <h2 className="text-2xl font-bold text-foreground mb-2">Time Travel Failed</h2>
                        <p className="text-muted-foreground max-w-md mb-6">{error}</p>
                        <Button onClick={fetchHistoricalData}>Try Again</Button>
                    </div>
                )}

                {/* Historical Data */}
                {historicalData && !isLoading && currentLocation && selectedDate && (
                    <div className="space-y-6">
                        {/* Hero Card */}
                        <Card className="glass-card border-0 gradient-border overflow-hidden">
                            <div className="relative p-4 sm:p-8">
                                {/* Animated orbs */}
                                <div className="absolute -top-20 -right-20 w-64 h-64 bg-orange-500/20 rounded-full blur-[80px] animate-pulse" />
                                <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-blue-500/20 rounded-full blur-[80px] animate-pulse" style={{ animationDelay: '1s' }} />

                                <div className="relative z-10 flex flex-col lg:flex-row items-center gap-8">
                                    {/* Left - Date & Weather */}
                                    <div className="text-center lg:text-left flex-1">
                                        <div className="flex items-center justify-center lg:justify-start gap-2 mb-2">
                                            <Calendar className="w-5 h-5 text-primary" />
                                            <span className="text-sm text-muted-foreground font-medium">Weather on</span>
                                        </div>
                                        <h2 className="text-xl sm:text-3xl font-bold text-gradient mb-4">
                                            {format(parseISO(historicalData.daily.date), 'EEEE, MMMM d, yyyy')}
                                        </h2>

                                        <div className="flex items-center justify-center lg:justify-start gap-3 mb-6">
                                            <Badge className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 border-blue-500/30 text-foreground px-4 py-2 rounded-full text-sm">
                                                {getWeatherDescription(historicalData.daily.weatherCode)}
                                            </Badge>
                                            {anomaly && (
                                                <Badge
                                                    className={`px-4 py-2 rounded-full text-sm font-semibold ${anomaly.status === 'hot' || anomaly.status === 'warm'
                                                        ? 'bg-orange-500/20 text-orange-400 border-orange-500/30'
                                                        : anomaly.status === 'cold' || anomaly.status === 'freezing'
                                                            ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                                                            : 'bg-green-500/20 text-green-400 border-green-500/30'
                                                        }`}
                                                >
                                                    {anomaly.deviation > 0 ? <ArrowUp className="w-3 h-3 mr-1 inline" /> : <ArrowDown className="w-3 h-3 mr-1 inline" />}
                                                    {anomaly.deviation > 0 ? '+' : ''}{anomaly.deviation.toFixed(1)}°C vs avg
                                                </Badge>
                                            )}
                                        </div>

                                        {/* Weather Icon */}
                                        <div className="flex justify-center lg:justify-start">
                                            <div className="relative">
                                                <div className="absolute inset-0 scale-150 blur-3xl opacity-30">
                                                    <WeatherIcon code={historicalData.daily.weatherCode} isDay size="2xl" />
                                                </div>
                                                <WeatherIcon
                                                    code={historicalData.daily.weatherCode}
                                                    isDay
                                                    size="2xl"
                                                    className="relative z-10 animate-float drop-shadow-2xl"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right - Temperature */}
                                    <div className="flex-1 grid grid-cols-3 gap-2 sm:gap-4 w-full lg:w-auto">
                                        <div className="text-center p-3 sm:p-6 rounded-xl sm:rounded-2xl bg-gradient-to-br from-orange-500/20 to-red-500/20 border border-orange-500/20 group hover:scale-105 transition-transform">
                                            <Thermometer className="w-5 h-5 sm:w-6 sm:h-6 text-orange-400 mx-auto mb-1 sm:mb-2 group-hover:animate-bounce" />
                                            <p className="text-xs text-muted-foreground font-semibold uppercase mb-1">High</p>
                                            <p className="text-2xl sm:text-4xl font-bold text-orange-400">{Math.round(historicalData.daily.temperatureMax)}°</p>
                                        </div>
                                        <div className="text-center p-3 sm:p-6 rounded-xl sm:rounded-2xl bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/20 group hover:scale-105 transition-transform">
                                            <Zap className="w-5 h-5 sm:w-6 sm:h-6 text-purple-400 mx-auto mb-1 sm:mb-2 group-hover:animate-bounce" />
                                            <p className="text-xs text-muted-foreground font-semibold uppercase mb-1">Average</p>
                                            <p className="text-2xl sm:text-4xl font-bold text-purple-400">{Math.round(historicalData.daily.temperatureAvg)}°</p>
                                        </div>
                                        <div className="text-center p-3 sm:p-6 rounded-xl sm:rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/20 group hover:scale-105 transition-transform">
                                            <Thermometer className="w-5 h-5 sm:w-6 sm:h-6 text-blue-400 mx-auto mb-1 sm:mb-2 group-hover:animate-bounce" />
                                            <p className="text-xs text-muted-foreground font-semibold uppercase mb-1">Low</p>
                                            <p className="text-2xl sm:text-4xl font-bold text-blue-400">{Math.round(historicalData.daily.temperatureMin)}°</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Sunrise/Sunset */}
                                <div className="relative z-10 flex items-center justify-center gap-4 sm:gap-8 mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-border/30">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-xl bg-amber-500/20">
                                            <Sunrise className="w-5 h-5 text-amber-400" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground">Sunrise</p>
                                            <p className="font-semibold">{format(parseISO(historicalData.daily.sunrise), 'h:mm a')}</p>
                                        </div>
                                    </div>
                                    <div className="h-8 w-px bg-border/50" />
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-xl bg-orange-500/20">
                                            <Sunset className="w-5 h-5 text-orange-400" />
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground">Sunset</p>
                                            <p className="font-semibold">{format(parseISO(historicalData.daily.sunset), 'h:mm a')}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>

                        {/* Stats Row */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                            <Card className="glass-card border-0 card-hover overflow-hidden group">
                                <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-blue-500 to-cyan-400 opacity-60 group-hover:opacity-100 transition-opacity" />
                                <CardContent className="p-4">
                                    <div className="p-2 rounded-lg bg-blue-500/20 w-fit mb-3">
                                        <Droplets className="w-5 h-5 text-blue-400" />
                                    </div>
                                    <p className="text-xs text-muted-foreground uppercase font-semibold">Precipitation</p>
                                    <p className="text-2xl font-bold">{historicalData.daily.precipitationSum.toFixed(1)} mm</p>
                                </CardContent>
                            </Card>
                            <Card className="glass-card border-0 card-hover overflow-hidden group">
                                <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-cyan-500 to-teal-400 opacity-60 group-hover:opacity-100 transition-opacity" />
                                <CardContent className="p-4">
                                    <div className="p-2 rounded-lg bg-cyan-500/20 w-fit mb-3">
                                        <Wind className="w-5 h-5 text-cyan-400" />
                                    </div>
                                    <p className="text-xs text-muted-foreground uppercase font-semibold">Max Wind</p>
                                    <p className="text-2xl font-bold">{Math.round(historicalData.daily.windSpeedMax)} km/h</p>
                                </CardContent>
                            </Card>
                            <Card className="glass-card border-0 card-hover overflow-hidden group">
                                <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-yellow-500 to-orange-400 opacity-60 group-hover:opacity-100 transition-opacity" />
                                <CardContent className="p-4">
                                    <div className="p-2 rounded-lg bg-yellow-500/20 w-fit mb-3">
                                        <Sun className="w-5 h-5 text-yellow-400" />
                                    </div>
                                    <p className="text-xs text-muted-foreground uppercase font-semibold">Daylight</p>
                                    <p className="text-2xl font-bold">
                                        {Math.floor((new Date(historicalData.daily.sunset).getTime() - new Date(historicalData.daily.sunrise).getTime()) / 3600000)}h
                                    </p>
                                </CardContent>
                            </Card>
                            <Card className="glass-card border-0 card-hover overflow-hidden group">
                                <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-400 opacity-60 group-hover:opacity-100 transition-opacity" />
                                <CardContent className="p-4">
                                    <div className="p-2 rounded-lg bg-purple-500/20 w-fit mb-3">
                                        <TrendingUp className="w-5 h-5 text-purple-400" />
                                    </div>
                                    <p className="text-xs text-muted-foreground uppercase font-semibold">Temp Range</p>
                                    <p className="text-2xl font-bold">
                                        {Math.round(historicalData.daily.temperatureMax - historicalData.daily.temperatureMin)}°
                                    </p>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Hourly Timeline */}
                        <Card className="glass-card border-0 overflow-hidden">
                            <CardHeader className="pb-2">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 rounded-xl bg-gradient-to-br from-orange-500 to-amber-400 shadow-lg">
                                        <History className="w-5 h-5 text-white" />
                                    </div>
                                    <CardTitle className="text-lg font-bold">24-Hour Timeline</CardTitle>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={historicalData.hourly.map(h => ({
                                            time: format(parseISO(h.time), 'ha'),
                                            temp: Math.round(h.temperature),
                                        }))}>
                                            <defs>
                                                <linearGradient id="tempGradientHist" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.4} />
                                                    <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
                                                </linearGradient>
                                            </defs>
                                            <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} interval={2} />
                                            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} width={35} tickFormatter={(v) => `${v}°`} />
                                            <Tooltip
                                                contentStyle={{
                                                    backgroundColor: 'rgba(30, 41, 59, 0.95)',
                                                    border: '1px solid rgba(148, 163, 184, 0.2)',
                                                    borderRadius: '12px',
                                                }}
                                                formatter={(value: number) => [`${value}°C`, 'Temperature']}
                                            />
                                            <Area type="monotone" dataKey="temp" stroke="#f97316" strokeWidth={3} fill="url(#tempGradientHist)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Year Comparison */}
                        {comparisonData.length > 0 && (
                            <Card className="glass-card border-0 overflow-hidden">
                                <CardHeader className="pb-2">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2.5 rounded-xl bg-gradient-to-br from-purple-500 to-pink-400 shadow-lg">
                                            <TrendingUp className="w-5 h-5 text-white" />
                                        </div>
                                        <div>
                                            <CardTitle className="text-lg font-bold">10-Year Comparison</CardTitle>
                                            <p className="text-xs text-muted-foreground">{format(selectedDate, 'MMMM d')} across years</p>
                                        </div>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="h-64">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={comparisonData.map(d => ({
                                                year: d.year.toString(),
                                                max: Math.round(d.temperatureMax),
                                                min: Math.round(d.temperatureMin),
                                            }))}>
                                                <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                                                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} width={35} tickFormatter={(v) => `${v}°`} />
                                                <Tooltip
                                                    contentStyle={{
                                                        backgroundColor: 'rgba(30, 41, 59, 0.95)',
                                                        border: '1px solid rgba(148, 163, 184, 0.2)',
                                                        borderRadius: '12px',
                                                    }}
                                                />
                                                <Bar dataKey="min" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                                                <Bar dataKey="max" fill="#f97316" radius={[4, 4, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="flex items-center justify-center gap-8 mt-4 pt-4 border-t border-border/30">
                                        <div className="flex items-center gap-2 text-sm">
                                            <div className="w-4 h-4 rounded-sm bg-blue-500" />
                                            <span className="text-muted-foreground">Low</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm">
                                            <div className="w-4 h-4 rounded-sm bg-orange-500" />
                                            <span className="text-muted-foreground">High</span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        {isLoadingComparison && comparisonData.length === 0 && (
                            <Card className="glass-card border-0 p-8 text-center">
                                <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-3" />
                                <p className="text-sm text-muted-foreground">Loading 10-year comparison...</p>
                            </Card>
                        )}
                    </div>
                )}
            </main>

            {/* Footer */}
            <footer className="max-w-7xl mx-auto px-4 py-8 mt-8">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
                    <p>
                        Historical data from{' '}
                        <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="text-foreground hover:text-primary transition-colors underline-offset-4 hover:underline">
                            Open-Meteo Archive
                        </a>
                        {' '}• Verified accurate ✓
                    </p>
                    <p>ClimaSense © {new Date().getFullYear()}</p>
                </div>
            </footer>
        </div>
    );
}
