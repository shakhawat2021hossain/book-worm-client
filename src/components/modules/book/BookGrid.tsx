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

    if ( books.length === 0) {
        return null; // Loading skeletons are handled in the page
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {books.map((book) => (
                <Card
                    key={book._id}
                    className="border-amber-200 hover:border-amber-300 transition-all duration-300 hover:shadow-lg overflow-hidden group"
                >
                    {/* Book Cover */}
                    <div
                        className="h-64 bg-linear-to-br from-amber-100 to-amber-200 relative cursor-pointer overflow-hidden"
                        onClick={() => navigateToBook(book._id)}
                    >
                        <div className="absolute inset-0 flex items-center justify-center">
                            <Image src={book.coverImage} alt='book'  fill style={{ objectFit: 'cover' }}/>
                            {/* <BookOpen className="h-16 w-16 text-amber-400 group-hover:scale-110 transition-transform duration-300" /> */}
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/20 to-transparent p-4">
                            <Badge className="bg-amber-600 hover:bg-amber-700 text-amber-50">
                                {book.genre.name}
                            </Badge>
                        </div>
                    </div>

                    <CardContent className="p-4">
                        {/* Book Title & Author */}
                        <div className="space-y-2">
                            <h3
                                className="font-serif font-semibold text-lg text-amber-900 line-clamp-2 cursor-pointer hover:text-amber-800"
                                onClick={() => navigateToBook(book._id)}
                            >
                                {book.title}
                            </h3>
                            <div className="flex items-center text-amber-700">
                                <User className="h-3 w-3 mr-1" />
                                <span className="text-sm truncate">{book.author}</span>
                            </div>
                        </div>

                        {/* Book Details */}
                        <div className="flex items-center justify-between mt-4">
                            <div className="flex items-center gap-1">
                                <Star className="h-4 w-4 text-amber-500 fill-amber-500" />
                                <span className="text-amber-800 font-medium">
                                    {book.averageRating?.toFixed(1) || '4.5'}
                                </span>
                                <span className="text-amber-600 text-sm">
                                    ({book.totalReviews || 0})
                                </span>
                            </div>
                            <div className="text-sm text-amber-600">
                                {book.totalPages || 320} pages
                            </div>
                        </div>

                        {/* Description */}
                        <p className="text-sm text-amber-600 mt-3 line-clamp-2">
                            {book.description || 'A captivating read that will keep you engaged from start to finish.'}
                        </p>
                    </CardContent>

                    <CardFooter className="p-4 pt-0">
                        <div className="flex gap-2 w-full">
                            <Button
                                onClick={() => navigateToBook(book._id)}
                                variant="outline"
                                className="flex-1 border-amber-300 text-amber-700 hover:bg-amber-50"
                            >
                                View Details
                            </Button>
                            <Button
                                onClick={() => handleAddToLibrary(book._id, ReadingStatus.WANT_TO_READ)}
                                className="flex-1 bg-amber-700 hover:bg-amber-800 text-amber-50"
                            >
                                Add to Library
                            </Button>
                        </div>
                    </CardFooter>
                </Card>
            ))}
        </div>
    );
}