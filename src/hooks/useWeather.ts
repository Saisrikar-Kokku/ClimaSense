'use client';

import { useState, useCallback, useEffect } from 'react';
import { Location, WeatherData } from '@/types/weather';
import { getWeatherData } from '@/lib/api/weather';
import { useWeatherStore } from '@/store/weatherStore';

export function useWeather() {
    const {
        currentLocation,
        setCurrentLocation,
        weatherData,
        setWeatherData,
        dataSource,
        setDataSource,
        isLoading,
        setIsLoading,
        error,
        setError,
        addRecentSearch,
        setLastUpdated,
    } = useWeatherStore();

    const fetchWeather = useCallback(
        async (location: Location) => {
            setIsLoading(true);
            setError(null);

            try {
                const data = await getWeatherData(location);
                setWeatherData(data);
                setDataSource(data.dataSource);
                setCurrentLocation(location);
                addRecentSearch(location);
                setLastUpdated(new Date());
            } catch (err) {
                console.error('Failed to fetch weather:', err);
                setError(err instanceof Error ? err.message : 'Failed to fetch weather data');
            } finally {
                setIsLoading(false);
            }
        },
        [setIsLoading, setError, setWeatherData, setDataSource, setCurrentLocation, addRecentSearch, setLastUpdated]
    );

    const refreshWeather = useCallback(async () => {
        if (currentLocation) {
            await fetchWeather(currentLocation);
        }
    }, [currentLocation, fetchWeather]);

    return {
        currentLocation,
        weatherData,
        isLoading,
        error,
        fetchWeather,
        refreshWeather,
    };
}

// Hook for auto-refreshing weather data
export function useAutoRefresh(intervalMs: number = 900000) {
    // 15 minutes default
    const { refreshWeather } = useWeather();
    const { currentLocation } = useWeatherStore();

    useEffect(() => {
        if (!currentLocation) return;

        const interval = setInterval(() => {
            refreshWeather();
        }, intervalMs);

        return () => clearInterval(interval);
    }, [currentLocation, refreshWeather, intervalMs]);
}
