'use client';

import * as React from 'react';
import { format, subDays, subMonths, subYears, setMonth, setYear } from 'date-fns';
import { Calendar as CalendarIcon, Clock, CalendarDays, Sparkles, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

interface DatePickerProps {
    selected: Date | null;
    onSelect: (date: Date) => void;
    placeholder?: string;
}

const quickSelects = [
    { label: 'Yesterday', icon: Clock, getDate: () => subDays(new Date(), 1) },
    { label: 'Last Week', icon: CalendarDays, getDate: () => subDays(new Date(), 7) },
    { label: 'Last Month', icon: CalendarIcon, getDate: () => subMonths(new Date(), 1) },
    { label: 'Same Day Last Year', icon: Sparkles, getDate: () => subYears(new Date(), 1) },
];

const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

// Generate years from 1940 to current year
const currentYear = new Date().getFullYear();
const years = Array.from({ length: currentYear - 1940 + 1 }, (_, i) => currentYear - i);

export function DatePicker({
    selected,
    onSelect,
    placeholder = 'Pick a date',
}: DatePickerProps) {
    const [open, setOpen] = React.useState(false);
    const [calendarDate, setCalendarDate] = React.useState<Date>(selected || new Date());

    const minDate = new Date('1940-01-01');
    const maxDate = subDays(new Date(), 1); // Yesterday

    // Update calendar view when selected changes
    React.useEffect(() => {
        if (selected) {
            setCalendarDate(selected);
        }
    }, [selected]);

    const handleSelect = (date: Date | undefined) => {
        if (date) {
            onSelect(date);
            setOpen(false);
        }
    };

    const handleQuickSelect = (getDate: () => Date) => {
        const date = getDate();
        onSelect(date);
        setCalendarDate(date);
        setOpen(false);
    };

    const handleMonthChange = (monthIndex: string) => {
        const newDate = setMonth(calendarDate, parseInt(monthIndex));
        setCalendarDate(newDate);
    };

    const handleYearChange = (year: string) => {
        const newDate = setYear(calendarDate, parseInt(year));
        setCalendarDate(newDate);
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    className={cn(
                        'w-full sm:w-[280px] justify-start text-left font-normal',
                        'bg-card/80 backdrop-blur-sm border-border/50 hover:bg-secondary/80',
                        'transition-all duration-300 group shadow-lg',
                        !selected && 'text-muted-foreground'
                    )}
                >
                    <CalendarIcon className="mr-2 h-4 w-4 text-primary group-hover:scale-110 transition-transform shrink-0" />
                    {selected ? (
                        <span className="font-medium truncate">{format(selected, 'PPP')}</span>
                    ) : (
                        <span>{placeholder}</span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent
                className="w-[calc(100vw-24px)] sm:w-auto max-w-[340px] p-0 bg-popover border border-border shadow-2xl animate-in fade-in-0 zoom-in-95"
                align="center"
                sideOffset={8}
            >
                {/* Quick Selects */}
                <div className="p-2 sm:p-3 border-b border-border bg-muted/30">
                    <p className="text-[10px] sm:text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-2">
                        Quick Select
                    </p>
                    <div className="grid grid-cols-2 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
                        {quickSelects.map((item) => (
                            <button
                                key={item.label}
                                onClick={() => handleQuickSelect(item.getDate)}
                                className="flex items-center justify-center sm:justify-start gap-1 sm:gap-1.5 px-2 sm:px-3 py-1.5 text-[10px] sm:text-xs font-medium rounded-full
                                           bg-secondary hover:bg-primary/20 hover:text-primary
                                           border border-border hover:border-primary/30
                                           transition-all duration-200"
                            >
                                <item.icon className="w-3 h-3" />
                                <span className="truncate">{item.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Month/Year Selectors */}
                <div className="p-2 sm:p-3 border-b border-border bg-muted/20">
                    <p className="text-[10px] sm:text-xs text-muted-foreground font-semibold uppercase tracking-wider mb-2">
                        Jump to Date
                    </p>
                    <div className="flex gap-2">
                        {/* Month Selector */}
                        <Select
                            value={calendarDate.getMonth().toString()}
                            onValueChange={handleMonthChange}
                        >
                            <SelectTrigger className="flex-1 h-8 sm:h-9 text-xs sm:text-sm bg-background border-border">
                                <SelectValue placeholder="Month" />
                            </SelectTrigger>
                            <SelectContent className="bg-popover border-border shadow-xl max-h-[250px]">
                                {months.map((month, index) => (
                                    <SelectItem
                                        key={month}
                                        value={index.toString()}
                                        className="text-sm cursor-pointer hover:bg-accent"
                                    >
                                        {month}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {/* Year Selector */}
                        <Select
                            value={calendarDate.getFullYear().toString()}
                            onValueChange={handleYearChange}
                        >
                            <SelectTrigger className="w-[80px] sm:w-[100px] h-8 sm:h-9 text-xs sm:text-sm bg-background border-border">
                                <SelectValue placeholder="Year" />
                            </SelectTrigger>
                            <SelectContent className="bg-popover border-border shadow-xl max-h-[250px]">
                                {years.map((year) => (
                                    <SelectItem
                                        key={year}
                                        value={year.toString()}
                                        className="text-sm cursor-pointer hover:bg-accent"
                                    >
                                        {year}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {/* Calendar */}
                <div className="bg-background">
                    <Calendar
                        mode="single"
                        selected={selected || undefined}
                        onSelect={handleSelect}
                        month={calendarDate}
                        onMonthChange={setCalendarDate}
                        disabled={(date) => date > maxDate || date < minDate}
                        initialFocus
                        className="p-3"
                    />
                </div>

                {/* Footer */}
                <div className="p-3 border-t border-border bg-muted/30 text-center">
                    <p className="text-[10px] text-muted-foreground">
                        📅 Data available from Jan 1940 to yesterday
                    </p>
                </div>
            </PopoverContent>
        </Popover>
    );
}
