'use client';

interface LoadingSkeletonProps {
    className?: string;
    variant?: 'text' | 'card' | 'circle' | 'rect';
    width?: string;
    height?: string;
}

export function LoadingSkeleton({
    className = '',
    variant = 'rect',
    width,
    height,
}: LoadingSkeletonProps) {
    const baseClasses = 'animate-shimmer bg-gradient-to-r from-muted/50 via-muted to-muted/50 bg-[length:200%_100%]';

    const variantClasses = {
        text: 'h-4 rounded',
        card: 'h-32 rounded-2xl',
        circle: 'rounded-full',
        rect: 'rounded-xl',
    };

    const style: React.CSSProperties = {};
    if (width) style.width = width;
    if (height) style.height = height;

    return (
        <div
            className={`${baseClasses} ${variantClasses[variant]} ${className}`}
            style={style}
        />
    );
}

// Premium Weather Dashboard Loading Skeleton
export function DashboardSkeleton() {
    return (
        <div className="space-y-6 p-4 sm:p-6 max-w-7xl mx-auto">
            {/* Hero Current Weather Skeleton */}
            <div className="glass-card rounded-3xl p-6 sm:p-8">
                <div className="flex flex-col lg:flex-row items-center gap-6 lg:gap-8">
                    {/* Left side - Location & Temp */}
                    <div className="flex-1 text-center lg:text-left w-full">
                        <LoadingSkeleton variant="text" width="180px" height="20px" className="mb-4 mx-auto lg:mx-0" />
                        <LoadingSkeleton variant="text" width="120px" height="80px" className="mb-4 mx-auto lg:mx-0" />
                        <LoadingSkeleton variant="text" width="200px" height="24px" className="mx-auto lg:mx-0" />
                    </div>
                    {/* Right side - Weather Icon */}
                    <div className="flex-shrink-0">
                        <LoadingSkeleton variant="circle" width="120px" height="120px" />
                    </div>
                </div>
            </div>

            {/* Metrics Grid Skeleton */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="glass-card rounded-2xl p-4">
                        <div className="flex items-center gap-2 mb-3">
                            <LoadingSkeleton variant="circle" width="32px" height="32px" />
                            <LoadingSkeleton variant="text" width="60px" />
                        </div>
                        <LoadingSkeleton variant="text" width="80px" height="28px" className="mb-1" />
                        <LoadingSkeleton variant="text" width="50px" height="16px" />
                    </div>
                ))}
            </div>

            {/* Hourly Forecast Skeleton */}
            <div className="glass-card rounded-2xl p-4 sm:p-6">
                <div className="flex items-center gap-3 mb-4">
                    <LoadingSkeleton variant="circle" width="40px" height="40px" />
                    <LoadingSkeleton variant="text" width="150px" height="24px" />
                </div>
                <div className="flex gap-3 overflow-x-auto pb-2">
                    {Array.from({ length: 8 }).map((_, i) => (
                        <div key={i} className="flex-shrink-0 w-16 sm:w-20 flex flex-col items-center gap-2">
                            <LoadingSkeleton variant="text" width="40px" height="14px" />
                            <LoadingSkeleton variant="circle" width="36px" height="36px" />
                            <LoadingSkeleton variant="text" width="30px" height="20px" />
                        </div>
                    ))}
                </div>
            </div>

            {/* Daily Forecast Skeleton */}
            <div className="glass-card rounded-2xl p-4 sm:p-6">
                <div className="flex items-center gap-3 mb-4">
                    <LoadingSkeleton variant="circle" width="40px" height="40px" />
                    <LoadingSkeleton variant="text" width="130px" height="24px" />
                </div>
                <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="flex items-center gap-4">
                            <LoadingSkeleton variant="text" width="60px" height="16px" />
                            <LoadingSkeleton variant="circle" width="32px" height="32px" />
                            <div className="flex-1">
                                <LoadingSkeleton variant="text" width="100%" height="8px" className="rounded-full" />
                            </div>
                            <LoadingSkeleton variant="text" width="70px" height="16px" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

// Card Loading Skeleton
export function CardSkeleton({ className = '' }: { className?: string }) {
    return (
        <div className={`glass-card rounded-2xl p-4 ${className}`}>
            <div className="flex items-center gap-2 mb-3">
                <LoadingSkeleton variant="circle" width="20px" height="20px" />
                <LoadingSkeleton variant="text" width="80px" />
            </div>
            <LoadingSkeleton variant="text" width="100%" height="32px" className="mb-2" />
            <LoadingSkeleton variant="text" width="60%" />
        </div>
    );
}
