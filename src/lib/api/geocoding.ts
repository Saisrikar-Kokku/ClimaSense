import { GeocodingResult, Location } from '@/types/weather';

const BASE_URL = 'https://geocoding-api.open-meteo.com/v1';

export async function searchLocations(query: string): Promise<Location[]> {
    if (!query || query.trim().length < 2) {
        return [];
    }

    try {
        const params = new URLSearchParams({
            name: query.trim(),
            count: '5', // Reduced from 10 for faster response
            language: 'en',
            format: 'json',
        });

        const response = await fetch(`${BASE_URL}/search?${params}`, {
            next: { revalidate: 3600 }, // Cache for 1 hour
        });

        if (!response.ok) {
            throw new Error('Failed to fetch locations');
        }

        const data = await response.json();

        if (!data.results) {
            return [];
        }

        return data.results.map((result: GeocodingResult) => ({
            id: result.id.toString(),
            name: result.name,
            lat: result.latitude,
            lon: result.longitude,
            country: result.country,
            admin1: result.admin1,
            timezone: result.timezone,
        }));
    } catch (error) {
        console.error('Geocoding error:', error);
        return [];
    }
}

// Reverse geocode using free Nominatim API (OpenStreetMap)
export async function reverseGeocode(lat: number, lon: number): Promise<Location | null> {
    try {
        // Use Nominatim (OpenStreetMap) for reverse geocoding - it's free
        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=14&addressdetails=1`,
            {
                headers: {
                    'User-Agent': 'ClimaSense Weather App',
                },
            }
        );

        if (!response.ok) {
            console.error('Nominatim API error:', response.status);
            return null;
        }

        const data = await response.json();

        if (!data || data.error) {
            console.error('Nominatim error:', data?.error);
            return null;
        }

        // Extract the best location name from address details
        const address = data.address || {};

        // Priority: village/town/city > suburb > municipality > county > state
        const placeName =
            address.village ||
            address.town ||
            address.city ||
            address.suburb ||
            address.municipality ||
            address.county ||
            address.state_district ||
            data.name ||
            'Current Location';

        // Get admin1 (state/region)
        const admin1 = address.state || address.region || address.state_district;

        // Get country
        const country = address.country || '';

        return {
            name: placeName,
            lat: parseFloat(data.lat),
            lon: parseFloat(data.lon),
            country: country,
            admin1: admin1,
        };
    } catch (error) {
        console.error('Reverse geocoding error:', error);
        return null;
    }
}

// Get user's current location using browser geolocation
export function getCurrentPosition(): Promise<GeolocationPosition> {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error('Geolocation is not supported by this browser'));
            return;
        }

        navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: false, // Faster but slightly less accurate
            timeout: 5000, // Reduced from 10s for faster fallback
            maximumAge: 600000, // Cache for 10 minutes
        });
    });
}

// Format location display name
export function formatLocationName(location: Location): string {
    const parts = [location.name];
    if (location.admin1 && location.admin1 !== location.name) {
        parts.push(location.admin1);
    }
    if (location.country) {
        parts.push(location.country);
    }
    return parts.join(', ');
}
