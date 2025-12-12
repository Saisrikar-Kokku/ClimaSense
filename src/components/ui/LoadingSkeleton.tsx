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
    const baseClasses = 'animate-pulse bg-white/10 dark:bg-white/5';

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

// Weather Dashboard Loading Skeleton
export function DashboardSkeleton() {
    return (
        <div className="space-y-6 p-4">
            {/* Current Weather Skeleton */}
            <div className="flex flex-col items-center gap-4 py-8">
                <LoadingSkeleton variant="circle" width="80px" height="80px" />
                <LoadingSkeleton variant="text" width="200px" height="48px" />
                <LoadingSkeleton variant="text" width="150px" height="24px" />
            </div>

            {/* Metrics Grid Skeleton */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Array.from({ length: 8 }).map((_, i) => (
                    <LoadingSkeleton key={i} variant="card" className="h-28" />
                ))}
            </div>

            {/* Hourly Forecast Skeleton */}
            <div className="flex gap-4 overflow-hidden">
                {Array.from({ length: 8 }).map((_, i) => (
                    <LoadingSkeleton key={i} width="80px" height="120px" className="flex-shrink-0" />
                ))}
            </div>

            {/* Daily Forecast Skeleton */}
            <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                    <LoadingSkeleton key={i} height="60px" />
                ))}
            </div>
        </div>
    );
}

// Card Loading Skeleton
export function CardSkeleton({ className = '' }: { className?: string }) {
    return (
        <div className={`bg-white/10 dark:bg-black/20 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-4 ${className}`}>
            <div className="flex items-center gap-2 mb-3">
                <LoadingSkeleton variant="circle" width="20px" height="20px" />
                <LoadingSkeleton variant="text" width="80px" />
            </div>
            <LoadingSkeleton variant="text" width="100%" height="32px" className="mb-2" />
            <LoadingSkeleton variant="text" width="60%" />
        </div>
    );
}
