import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Location, WeatherData } from '@/types/weather';

interface WeatherState {
    // Current location
    currentLocation: Location | null;
    setCurrentLocation: (location: Location | null) => void;

    // Weather data
    weatherData: WeatherData | null;
    setWeatherData: (data: WeatherData | null) => void;

    // Data source indicator
    dataSource: 'weatherapi' | 'openmeteo' | null;
    setDataSource: (source: 'weatherapi' | 'openmeteo' | null) => void;

    // Loading states
    isLoading: boolean;
    setIsLoading: (loading: boolean) => void;

    // Error state
    error: string | null;
    setError: (error: string | null) => void;

    // Favorite locations
    favoriteLocations: Location[];
    addFavoriteLocation: (location: Location) => void;
    removeFavoriteLocation: (locationId: string) => void;

    // Recent searches
    recentSearches: Location[];
    addRecentSearch: (location: Location) => void;
    clearRecentSearches: () => void;

    // Temperature unit
    temperatureUnit: 'C' | 'F';
    setTemperatureUnit: (unit: 'C' | 'F') => void;

    // Theme
    theme: 'light' | 'dark' | 'system';
    setTheme: (theme: 'light' | 'dark' | 'system') => void;

    // Last update time
    lastUpdated: Date | null;
    setLastUpdated: (date: Date | null) => void;
}

export const useWeatherStore = create<WeatherState>()(
    persist(
        (set, get) => ({
            // Current location
            currentLocation: null,
            setCurrentLocation: (location) => set({ currentLocation: location }),

            // Weather data
            weatherData: null,
            setWeatherData: (data) => set({ weatherData: data }),

            // Data source indicator
            dataSource: null,
            setDataSource: (source) => set({ dataSource: source }),

            // Loading states
            isLoading: false,
            setIsLoading: (loading) => set({ isLoading: loading }),

            // Error state
            error: null,
            setError: (error) => set({ error }),

            // Favorite locations
            favoriteLocations: [],
            addFavoriteLocation: (location) => {
                const favorites = get().favoriteLocations;
                // Check if already in favorites
                if (!favorites.find((l) => l.lat === location.lat && l.lon === location.lon)) {
                    set({ favoriteLocations: [...favorites, location] });
                }
            },
            removeFavoriteLocation: (locationId) => {
                const favorites = get().favoriteLocations;
                set({ favoriteLocations: favorites.filter((l) => l.id !== locationId) });
            },

            // Recent searches
            recentSearches: [],
            addRecentSearch: (location) => {
                const recent = get().recentSearches;
                // Remove if already exists
                const filtered = recent.filter(
                    (l) => !(l.lat === location.lat && l.lon === location.lon)
                );
                // Add to beginning, keep max 10
                set({ recentSearches: [location, ...filtered].slice(0, 10) });
            },
            clearRecentSearches: () => set({ recentSearches: [] }),

            // Temperature unit
            temperatureUnit: 'C',
            setTemperatureUnit: (unit) => set({ temperatureUnit: unit }),

            // Theme
            theme: 'system',
            setTheme: (theme) => set({ theme }),

            // Last update time
            lastUpdated: null,
            setLastUpdated: (date) => set({ lastUpdated: date }),
        }),
        {
            name: 'climasense-storage',
            partialize: (state) => ({
                favoriteLocations: state.favoriteLocations,
                recentSearches: state.recentSearches,
                temperatureUnit: state.temperatureUnit,
                theme: state.theme,
                currentLocation: state.currentLocation,
            }),
        }
    )
);
