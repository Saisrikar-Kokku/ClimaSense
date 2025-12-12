'use client';

import Link from 'next/link';
import { CloudSun, Sparkles, History } from 'lucide-react';
import { SearchBar } from '@/components/ui/SearchBar';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { Button } from '@/components/ui/button';
import { Location } from '@/types/weather';

interface HeaderProps {
    onLocationSelect: (location: Location) => void;
}

export function Header({ onLocationSelect }: HeaderProps) {
    return (
        <header className="sticky top-0 z-50 w-full">
            <div className="glass-card border-0 border-b border-border/50">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <div className="flex items-center justify-between gap-4">
                        {/* Logo */}
                        <div className="flex items-center gap-3">
                            <div className="relative group">
                                {/* Glow effect */}
                                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl blur-lg opacity-50 group-hover:opacity-75 transition-opacity" />
                                {/* Logo container */}
                                <div className="relative w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 
                              flex items-center justify-center shadow-xl animate-gradient">
                                    <CloudSun className="w-7 h-7 text-white" />
                                </div>
                            </div>
                            <div className="hidden sm:block">
                                <div className="flex items-center gap-1">
                                    <h1 className="text-xl font-bold text-gradient">ClimaSense</h1>
                                    <Sparkles className="w-4 h-4 text-yellow-400" />
                                </div>
                                <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-medium">Weather Intelligence</p>
                            </div>
                        </div>

                        {/* Search */}
                        <div className="flex-1 max-w-xl">
                            <SearchBar onSelect={onLocationSelect} />
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-2">
                            <Link href="/history">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="gap-2 text-muted-foreground hover:text-foreground"
                                >
                                    <History className="w-4 h-4" />
                                    <span className="hidden md:inline">History</span>
                                </Button>
                            </Link>
                            <ThemeToggle />
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}
