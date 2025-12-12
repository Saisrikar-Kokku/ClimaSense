'use client';

import { useEffect, useState } from 'react';
import { MapPin, CloudOff, RefreshCw } from 'lucide-react';
import { Header, AnimatedBackground } from '@/components/layout';
import {
  CurrentWeather,
  WeatherMetrics,
  AirQuality,
  UVIndex,
  WindInfo,
  Precipitation,
  HourlyForecast,
  DailyForecast,
} from '@/components/weather';
import { DashboardSkeleton } from '@/components/ui/LoadingSkeleton';
import { Button } from '@/components/ui/button';
import { useWeather, useAutoRefresh } from '@/hooks/useWeather';
import { useCurrentLocation } from '@/hooks/useLocation';
import { Location } from '@/types/weather';

export default function Home() {
  const { weatherData, isLoading, error, fetchWeather, refreshWeather } = useWeather();
  const { getCurrentLocation, isLocating } = useCurrentLocation();
  const [isRefreshing, setIsRefreshing] = useState(false);

  useAutoRefresh(900000);

  useEffect(() => {
    const initLocation = async () => {
      const location = await getCurrentLocation();
      if (location) {
        fetchWeather(location);
      } else {
        fetchWeather({
          name: 'London',
          lat: 51.5074,
          lon: -0.1278,
          country: 'United Kingdom',
        });
      }
    };
    initLocation();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLocationSelect = (location: Location) => {
    fetchWeather(location);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshWeather();
    setIsRefreshing(false);
  };

  // Loading state
  if (isLoading || isLocating) {
    return (
      <div className="min-h-screen bg-background">
        <AnimatedBackground weatherCode={0} isDay={true} />
        <Header onLocationSelect={handleLocationSelect} />
        <main className="max-w-7xl mx-auto px-4">
          <DashboardSkeleton />
        </main>
      </div>
    );
  }

  // Error state
  if (error && !weatherData) {
    return (
      <div className="min-h-screen bg-background">
        <AnimatedBackground weatherCode={0} isDay={true} />
        <Header onLocationSelect={handleLocationSelect} />
        <main className="max-w-7xl mx-auto px-4 py-20">
          <div className="flex flex-col items-center justify-center text-center">
            <div className="p-6 rounded-full bg-muted mb-6">
              <CloudOff className="w-12 h-12 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">
              Unable to load weather data
            </h2>
            <p className="text-muted-foreground mb-6 max-w-md">{error}</p>
            <Button onClick={() => window.location.reload()} variant="outline" className="gap-2">
              <RefreshCw className="w-4 h-4" />
              Try Again
            </Button>
          </div>
        </main>
      </div>
    );
  }

  // No data state
  if (!weatherData) {
    return (
      <div className="min-h-screen bg-background">
        <AnimatedBackground weatherCode={0} isDay={true} />
        <Header onLocationSelect={handleLocationSelect} />
        <main className="max-w-7xl mx-auto px-4 py-20">
          <div className="flex flex-col items-center justify-center text-center">
            <div className="p-6 rounded-full bg-muted mb-6">
              <MapPin className="w-12 h-12 text-muted-foreground" />
            </div>
            <h2 className="text-2xl font-semibold text-foreground mb-2">
              Search for a location
            </h2>
            <p className="text-muted-foreground max-w-md">
              Enter a city name in the search bar above or allow location access
              to see the weather for your area.
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-10">
      {/* Animated Background */}
      <AnimatedBackground
        weatherCode={weatherData.current.weatherCode}
        isDay={weatherData.current.isDay}
      />

      {/* Header */}
      <Header onLocationSelect={handleLocationSelect} />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Current Weather Hero */}
        <CurrentWeather
          weather={weatherData.current}
          location={weatherData.location}
          daily={weatherData.daily[0]}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
        />

        {/* Weather Metrics Grid */}
        <section>
          <WeatherMetrics
            current={weatherData.current}
            daily={weatherData.daily[0]}
          />
        </section>

        {/* Hourly Forecast */}
        <section className="glass-card rounded-2xl p-4">
          <HourlyForecast hourly={weatherData.hourly} />
        </section>

        {/* Two Column Layout */}
        <div className="grid lg:grid-cols-2 gap-6">
          <AirQuality airQuality={weatherData.airQuality} />
          <UVIndex
            currentUV={weatherData.current.uvIndex}
            hourlyData={weatherData.hourly}
          />
        </div>

        {/* Wind and Precipitation */}
        <div className="grid lg:grid-cols-2 gap-6">
          <WindInfo
            speed={weatherData.current.windSpeed}
            direction={weatherData.current.windDirection}
            gusts={weatherData.current.windGusts}
          />
          <Precipitation
            probability={weatherData.current.precipitationProbability}
            amount={weatherData.current.precipitation}
            hourlyData={weatherData.hourly}
          />
        </div>

        {/* 7-Day Forecast */}
        <section>
          <DailyForecast daily={weatherData.daily} />
        </section>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 py-8 mt-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>
            Powered by{' '}
            <a
              href="https://open-meteo.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground hover:text-primary transition-colors underline-offset-4 hover:underline"
            >
              Open-Meteo
            </a>
          </p>
          <p>ClimaSense © {new Date().getFullYear()}</p>
        </div>
      </footer>
    </div>
  );
}
