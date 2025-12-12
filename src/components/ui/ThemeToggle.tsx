'use client';

import { Sun, Moon, Monitor } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/hooks/useTheme';

export function ThemeToggle() {
    const { theme, setTheme, mounted } = useTheme();

    if (!mounted) {
        return (
            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl">
                <div className="w-4 h-4" />
            </Button>
        );
    }

    const getIcon = () => {
        switch (theme) {
            case 'light':
                return <Sun className="w-4 h-4 text-yellow-500" />;
            case 'dark':
                return <Moon className="w-4 h-4 text-blue-400" />;
            default:
                return <Monitor className="w-4 h-4 text-muted-foreground" />;
        }
    };

    const nextTheme = () => {
        if (theme === 'light') setTheme('dark');
        else if (theme === 'dark') setTheme('system');
        else setTheme('light');
    };

    return (
        <Button
            onClick={nextTheme}
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-xl hover:bg-secondary"
            title={`Theme: ${theme}`}
        >
            {getIcon()}
        </Button>
    );
}
