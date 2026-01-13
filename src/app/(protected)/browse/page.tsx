// src/app/(user)/browse/page.tsx
import { BookOpen } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { browseBooks } from '@/services/book/getBook';
import BookGrid from '@/components/modules/book/BookGrid';

export default async function BrowsePage() {
    const books = await browseBooks() || [];

 

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="text-center space-y-4">
                <h1 className="text-4xl font-serif font-bold text-amber-900">
                    Browse Our Collection
                </h1>
                <p className="text-amber-700 text-lg max-w-2xl mx-auto">
                    Discover your next favorite read from our carefully curated collection of books
                </p>
            </div>

            {/* Books Count */}
            <div className="flex items-center justify-center">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-amber-100 rounded-full">
                    <BookOpen className="h-4 w-4 text-amber-600" />
                    <span className="text-amber-800 font-medium">
                        {books.length} Books Available
                    </span>
                </div>
            </div>

            {/* Books Grid */}
            <div className="space-y-6 max-w-7xl mx-auto">
                <BookGrid books={books} />

                {/* Empty State */}
                {books.length === 0 && (
                    <Card className="border-amber-200">
                        <CardContent className="py-16 text-center">
                            <div className="mx-auto max-w-md space-y-6">
                                <div className="inline-flex items-center justify-center w-20 h-20 bg-amber-100 rounded-full">
                                    <BookOpen className="h-10 w-10 text-amber-400" />
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-2xl font-serif font-semibold text-amber-800">
                                        No Books Available
                                    </h3>
                                    <p className="text-amber-600">
                                        Our library is currently empty. Check back soon for new additions!
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}

                
            </div>

           
        </div>
    );
}