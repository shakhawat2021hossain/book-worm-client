'use client';

import { BookOpen, Star, User } from 'lucide-react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { ReadingStatus } from '@/types/shelf';
import { IBook } from '@/types/book';
import Image from 'next/image';

interface BookGridProps {
    books: IBook[];
}

export default function BookGrid({ books }: BookGridProps) {
    const router = useRouter();

    const handleAddToLibrary = async (bookId: string, status: ReadingStatus) => {
        try {
            // await addToLibrary(bookId, status);
            toast("Added To library");
        } catch (error) {
            toast('Failed to add book to library');
        }
    };

    const navigateToBook = (bookId: string) => {
        router.push(`/browse/${bookId}`);
    };

    if (books.length === 0) {
        return null; // Loading skeletons are handled in the page
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {books.map((book) => (
                <Card
                    key={book._id}
                    className="border-gray-200 hover:border-blue-300 transition-all duration-300 hover:shadow-lg overflow-hidden group bg-white"
                >
                    {/* Book Cover */}
                    <div
                        className="h-64 bg-linear-to-br from-blue-50 to-gray-100 relative cursor-pointer overflow-hidden"
                        onClick={() => navigateToBook(book._id)}
                    >
                        <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
                            <Image 
                                src={book.coverImage} 
                                alt={book.title}
                                fill 
                                style={{ objectFit: 'cover' }}
                                className="group-hover:scale-105 transition-transform duration-300"
                            />
                            {/* Fallback book icon */}
                            {!book.coverImage && (
                                <BookOpen className="h-16 w-16 text-blue-400 group-hover:scale-110 transition-transform duration-300" />
                            )}
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/40 to-transparent p-4">
                            <Badge className="bg-blue-600 hover:bg-blue-700 text-white border-0">
                                {book.genre.name}
                            </Badge>
                        </div>
                    </div>

                    <CardContent className="p-5">
                        {/* Book Title & Author */}
                        <div className="space-y-3">
                            <h3
                                className="font-semibold text-lg text-gray-900 line-clamp-2 cursor-pointer hover:text-blue-700 transition-colors"
                                onClick={() => navigateToBook(book._id)}
                            >
                                {book.title}
                            </h3>
                            <div className="flex items-center text-gray-600">
                                <User className="h-4 w-4 mr-2 text-gray-400" />
                                <span className="text-sm truncate">{book.author}</span>
                            </div>
                        </div>

                        {/* Book Details */}
                        <div className="flex items-center justify-between mt-5">
                            <div className="flex items-center gap-1">
                                <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                                <span className="text-gray-900 font-medium">
                                    {book.averageRating?.toFixed(1) || '4.5'}
                                </span>
                                <span className="text-gray-500 text-sm ml-1">
                                    ({book.totalReviews || 0})
                                </span>
                            </div>
                            <div className="text-sm text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
                                {book.totalPages || 320} pages
                            </div>
                        </div>

                        {/* Description */}
                        <p className="text-sm text-gray-600 mt-4 line-clamp-2 leading-relaxed">
                            {book.description || 'A captivating read that will keep you engaged from start to finish.'}
                        </p>
                    </CardContent>

                    <CardFooter className="p-5 pt-0">
    <div className="flex gap-3 w-full">
        <Button
            onClick={() => navigateToBook(book._id)}
            variant="secondary"
            className="flex-1 bg-blue-50 text-blue-700 hover:bg-blue-100 hover:text-blue-800 border border-blue-200 transition-all duration-200"
        >
            View Details
        </Button>
    </div>
</CardFooter>
                </Card>
            ))}
        </div>
    );
}