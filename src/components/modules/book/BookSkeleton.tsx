

// Skeleton Loader
export default function BookDetailsSkeleton() {
    return (
        <div className="min-h-screen bg-linear-to-b from-amber-50 to-white">
            <div className="container mx-auto px-4 py-8">
                <div className="animate-pulse space-y-8">
                    {/* Back Button Skeleton */}
                    <div className="h-10 w-24 bg-amber-200 rounded-lg" />

                    {/* Main Content Skeleton */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Left Column Skeleton */}
                        <div className="space-y-6">
                            <div className="aspect-2/3 w-full bg-amber-200 rounded-2xl" />
                            <div className="space-y-4">
                                <div className="h-12 bg-amber-200 rounded-lg" />
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="h-10 bg-amber-200 rounded-lg" />
                                    <div className="h-10 bg-amber-200 rounded-lg" />
                                </div>
                            </div>
                            <div className="h-48 bg-amber-200 rounded-xl" />
                        </div>

                        {/* Right Column Skeleton */}
                        <div className="lg:col-span-2 space-y-6">
                            <div className="space-y-4">
                                <div className="h-12 bg-amber-200 rounded-lg" />
                                <div className="h-8 bg-amber-200 rounded-lg w-3/4" />
                                <div className="h-6 bg-amber-200 rounded-lg w-1/4" />
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {[1, 2, 3, 4].map((i) => (
                                    <div key={i} className="space-y-2">
                                        <div className="h-4 bg-amber-200 rounded w-3/4" />
                                        <div className="h-6 bg-amber-200 rounded" />
                                    </div>
                                ))}
                            </div>
                            <div className="space-y-4">
                                <div className="h-8 bg-amber-200 rounded-lg w-1/3" />
                                <div className="space-y-2">
                                    <div className="h-4 bg-amber-200 rounded" />
                                    <div className="h-4 bg-amber-200 rounded" />
                                    <div className="h-4 bg-amber-200 rounded w-5/6" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}