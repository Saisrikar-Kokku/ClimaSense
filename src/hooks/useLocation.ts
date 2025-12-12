'use client';

import { useState, useCallback, useEffect } from 'react';
import { Location } from '@/types/weather';
import { searchLocations, getCurrentPosition, reverseGeocode } from '@/lib/api/geocoding';

export function useLocationSearch() {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<Location[]>([]);
    const [isSearching, setIsSearching] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const search = useCallback(async (searchQuery: string) => {
        setQuery(searchQuery);

        if (searchQuery.trim().length < 2) {
            setResults([]);
            return;
        }

        setIsSearching(true);
        setError(null);

        try {
            const locations = await searchLocations(searchQuery);
            setResults(locations);
        } catch (err) {
            console.error('Search error:', err);
            setError('Failed to search locations');
            setResults([]);
        } finally {
            setIsSearching(false);
        }
    }, []);

    const clearSearch = useCallback(() => {
        setQuery('');
        setResults([]);
        setError(null);
    }, []);

    return {
        query,
        results,
        isSearching,
        error,
        search,
        clearSearch,
    };
}

export function useCurrentLocation() {
    const [isLocating, setIsLocating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const getCurrentLocation = useCallback(async (): Promise<Location | null> => {
        setIsLocating(true);
        setError(null);

        try {
            const position = await getCurrentPosition();
            const { latitude, longitude } = position.coords;

            // Try to get the actual place name via reverse geocoding
            const location = await reverseGeocode(latitude, longitude);

            if (location) {
                // Use the actual place name from reverse geocoding
                return location;
            }

            // Fallback if reverse geocoding fails
            return {
                name: 'Current Location',
                lat: latitude,
                lon: longitude,
            };
        } catch (err) {
            console.error('Geolocation error:', err);
            if (err instanceof GeolocationPositionError) {
                switch (err.code) {
                    case err.PERMISSION_DENIED:
                        setError('Location access denied. Please enable location services.');
                        break;
                    case err.POSITION_UNAVAILABLE:
                        setError('Location unavailable. Please try again.');
                        break;
                    case err.TIMEOUT:
                        setError('Location request timed out. Please try again.');
                        break;
                    default:
                        setError('Failed to get current location.');
                }
            } else {
                setError('Failed to get current location.');
            }
            return null;
        } finally {
            setIsLocating(false);
        }
    }, []);

    return {
        isLocating,
        error,
        getCurrentLocation,
    };
}
