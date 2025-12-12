'use client';

import { useState, useRef, useEffect } from 'react';
import { Search, X, MapPin, Clock, Star, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Location } from '@/types/weather';
import { useLocationSearch, useCurrentLocation } from '@/hooks/useLocation';
import { useWeatherStore } from '@/store/weatherStore';
import { formatLocationName } from '@/lib/api/geocoding';

interface SearchBarProps {
    onSelect: (location: Location) => void;
    placeholder?: string;
}

export function SearchBar({ onSelect, placeholder = 'Search for a city...' }: SearchBarProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [inputValue, setInputValue] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const { results, isSearching, search, clearSearch } = useLocationSearch();
    const { getCurrentLocation, isLocating } = useCurrentLocation();
    const { recentSearches, favoriteLocations } = useWeatherStore();

    useEffect(() => {
        const timer = setTimeout(() => {
            if (inputValue.length >= 2) {
                search(inputValue);
            }
        }, 150); // Reduced from 300ms for faster response
        return () => clearTimeout(timer);
    }, [inputValue, search]);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (location: Location) => {
        onSelect(location);
        setInputValue('');
        setIsOpen(false);
        clearSearch();
    };

    const handleCurrentLocation = async () => {
        const location = await getCurrentLocation();
        if (location) handleSelect(location);
    };

    const handleClear = () => {
        setInputValue('');
        clearSearch();
        inputRef.current?.focus();
    };

    const showDropdown = isOpen && (inputValue.length >= 2 || recentSearches.length > 0 || favoriteLocations.length > 0);

    return (
        <div ref={containerRef} className="relative w-full">
            {/* Search Input */}
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onFocus={() => setIsOpen(true)}
                    placeholder={placeholder}
                    className="pl-10 pr-10 h-10 bg-secondary/50 border-border/50 rounded-xl
                     focus:bg-secondary focus:border-primary/50 transition-all"
                />
                {inputValue && (
                    <Button
                        onClick={handleClear}
                        variant="ghost"
                        size="icon"
                        className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg"
                    >
                        <X className="w-4 h-4" />
                    </Button>
                )}
                {isSearching && (
                    <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground animate-spin" />
                )}
            </div>

            {/* Dropdown */}
            {showDropdown && (
                <div className="absolute top-full left-0 right-0 mt-2 py-2
                        bg-popover border border-border rounded-xl
                        shadow-xl max-h-[400px] overflow-y-auto z-50
                        animate-in fade-in-0 slide-in-from-top-2">
                    {/* Current Location */}
                    <button
                        onClick={handleCurrentLocation}
                        disabled={isLocating}
                        className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-secondary/80 transition-colors text-left"
                    >
                        {isLocating ? (
                            <Loader2 className="w-4 h-4 text-primary animate-spin" />
                        ) : (
                            <div className="p-1.5 rounded-lg bg-primary/10">
                                <MapPin className="w-3.5 h-3.5 text-primary" />
                            </div>
                        )}
                        <span className="text-sm font-medium text-foreground">
                            {isLocating ? 'Getting location...' : 'Use current location'}
                        </span>
                    </button>

                    {/* Search Results - Shimmer Loading */}
                    {isSearching && inputValue.length >= 2 && (
                        <>
                            <div className="px-4 py-2 text-[10px] text-muted-foreground uppercase tracking-wider font-medium">
                                Searching...
                            </div>
                            {Array.from({ length: 3 }).map((_, index) => (
                                <div key={`shimmer-${index}`} className="w-full flex items-center gap-3 px-4 py-2.5">
                                    <div className="w-7 h-7 rounded-lg bg-muted animate-shimmer bg-gradient-to-r from-muted/50 via-muted to-muted/50 bg-[length:200%_100%]" />
                                    <div className="flex-1 min-w-0 space-y-1.5">
                                        <div className="h-4 w-24 rounded bg-muted animate-shimmer bg-gradient-to-r from-muted/50 via-muted to-muted/50 bg-[length:200%_100%]" />
                                        <div className="h-3 w-32 rounded bg-muted animate-shimmer bg-gradient-to-r from-muted/50 via-muted to-muted/50 bg-[length:200%_100%]" />
                                    </div>
                                </div>
                            ))}
                        </>
                    )}

                    {/* Search Results */}
                    {results.length > 0 && !isSearching && (
                        <>
                            <div className="px-4 py-2 text-[10px] text-muted-foreground uppercase tracking-wider font-medium">
                                Search Results
                            </div>
                            {results.map((location, index) => (
                                <button
                                    key={`${location.lat}-${location.lon}-${index}`}
                                    onClick={() => handleSelect(location)}
                                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-secondary/80 transition-colors text-left"
                                >
                                    <div className="p-1.5 rounded-lg bg-secondary">
                                        <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <span className="text-sm font-medium text-foreground block truncate">{location.name}</span>
                                        <span className="text-xs text-muted-foreground truncate">
                                            {location.admin1 && `${location.admin1}, `}{location.country}
                                        </span>
                                    </div>
                                </button>
                            ))}
                        </>
                    )}

                    {/* Favorites */}
                    {favoriteLocations.length > 0 && inputValue.length < 2 && (
                        <>
                            <div className="px-4 py-2 text-[10px] text-muted-foreground uppercase tracking-wider font-medium mt-2">
                                Favorites
                            </div>
                            {favoriteLocations.slice(0, 5).map((location, index) => (
                                <button
                                    key={`fav-${location.lat}-${location.lon}-${index}`}
                                    onClick={() => handleSelect(location)}
                                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-secondary/80 transition-colors text-left"
                                >
                                    <div className="p-1.5 rounded-lg bg-yellow-500/10">
                                        <Star className="w-3.5 h-3.5 text-yellow-500" />
                                    </div>
                                    <span className="text-sm font-medium text-foreground truncate">{formatLocationName(location)}</span>
                                </button>
                            ))}
                        </>
                    )}

                    {/* Recent Searches */}
                    {recentSearches.length > 0 && inputValue.length < 2 && (
                        <>
                            <div className="px-4 py-2 text-[10px] text-muted-foreground uppercase tracking-wider font-medium mt-2">
                                Recent
                            </div>
                            {recentSearches.slice(0, 5).map((location, index) => (
                                <button
                                    key={`recent-${location.lat}-${location.lon}-${index}`}
                                    onClick={() => handleSelect(location)}
                                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-secondary/80 transition-colors text-left"
                                >
                                    <div className="p-1.5 rounded-lg bg-secondary">
                                        <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                                    </div>
                                    <span className="text-sm font-medium text-foreground truncate">{formatLocationName(location)}</span>
                                </button>
                            ))}
                        </>
                    )}

                    {/* No Results */}
                    {inputValue.length >= 2 && results.length === 0 && !isSearching && (
                        <div className="px-4 py-8 text-center text-muted-foreground text-sm">
                            No locations found for "{inputValue}"
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
