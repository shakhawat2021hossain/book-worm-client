import { Skeleton } from "@/components/ui/skeleton";

// Loading Skeleton
export default function LibrarySkeleton() {
    return (
        <div className="min-h-screen bg-linear-to-b from-amber-50 to-white">
            <div className="container mx-auto px-4 py-8 space-y-8">
                {/* Header Skeleton */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-2">
                        <Skeleton className="h-10 w-64" />
                        <Skeleton className="h-4 w-96" />
                    </div>
                    <Skeleton className="h-10 w-32" />
                </div>

                {/* Stats Cards Skeleton */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map((i) => (
                        <Skeleton key={i} className="h-32 rounded-xl" />
                    ))}
                </div>

                {/* Main Content Skeleton */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    <div className="lg:col-span-1 space-y-6">
                        <Skeleton className="h-48 rounded-xl" />
                        <Skeleton className="h-64 rounded-xl" />
                        <Skeleton className="h-40 rounded-xl" />
                    </div>
                    <div className="lg:col-span-3">
                        <Skeleton className="h-96 rounded-xl" />
                    </div>
                </div>
            </div>
        </div>
    );
}