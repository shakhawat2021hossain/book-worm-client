'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import {
    Star,
    BookOpen,
    Bookmark,
    BookmarkCheck,
    ChevronLeft,
    Share2,
    Heart,
    TrendingUp,
    Plus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { addToShelf } from '@/services/book/addToShelf';

import { Card, CardContent } from '@/components/ui/card';
import { IBook } from '@/types/book';
import { IReview } from '@/types/review';
import { ReadingStatus } from '@/types/shelf';
import { getBookDetails } from '@/services/book/getBook';
import { toast } from 'sonner';
import BookDetailsSkeleton from '@/components/modules/book/BookSkeleton';
import BookDetails from '@/components/modules/book/BookDetails';
import { getApprovedReviews } from '@/services/review/getReview';



export default function BookDetailsPage() {
    const [book, setBook] = useState<IBook | null>(null);
    const [reviews, setReviews] = useState<IReview[]>([]);
    const [loading, setLoading] = useState(true);
    const [shelfStatus, setShelfStatus] = useState<ReadingStatus | null>(null);
    const [showAddToShelfDialog, setShowAddToShelfDialog] = useState(false);
    const [isInLibrary, setIsInLibrary] = useState(false);
    const router = useRouter();
    const { id } = useParams();
    console.log(id)
    useEffect(() => {
        loadBookDetails();
    }, [id]);

    const loadBookDetails = async () => {
        try {
            setLoading(true);
            const [bookData, reviewsData] = await Promise.all([
                getBookDetails(id as string),
                getApprovedReviews(id as string),
            ]);

            setBook(bookData);
            setReviews(reviewsData || []);
        } catch (error) {
            console.error('Failed to load book details:', error);
            toast('Failed to load book details');
        } finally {
            setLoading(false);
        }
    };


    const handleAddToShelf = async (status: ReadingStatus) => {
        try {
            await addToShelf({
                bookId: id as string,
                status,
            });

            setShelfStatus(status);
            setIsInLibrary(true);

            // Update localStorage
            const userLibrary = JSON.parse(localStorage.getItem('userLibrary') || '[]');
            const updatedLibrary = userLibrary.filter((item: any) => item.bookId !== id);
            updatedLibrary.push({ bookId: id, status });
            localStorage.setItem('userLibrary', JSON.stringify(updatedLibrary));

            toast(`Book added to ${getStatusLabel(status)}`);
            setShowAddToShelfDialog(false);
        } catch (error) {
            console.error('Failed to add to shelf:', error);
            toast('Failed to add book to library');
        }
    };

    const getStatusLabel = (status: ReadingStatus) => {
        switch (status) {
            case ReadingStatus.WANT_TO_READ:
                return 'Want to Read';
            case ReadingStatus.CURRENTLY_READING:
                return 'Currently Reading';
            case ReadingStatus.READ:
                return 'Read';
            default:
                return 'Library';
        }
    };

    const getStatusIcon = (status: ReadingStatus) => {
        switch (status) {
            case ReadingStatus.WANT_TO_READ:
                return Bookmark;
            case ReadingStatus.CURRENTLY_READING:
                return BookOpen;
            case ReadingStatus.READ:
                return BookmarkCheck;
            default:
                return Bookmark;
        }
    };

    const getStatusColor = (status: ReadingStatus) => {
        switch (status) {
            case ReadingStatus.WANT_TO_READ:
                return 'bg-blue-100 text-blue-800 border-blue-200';
            case ReadingStatus.CURRENTLY_READING:
                return 'bg-amber-100 text-amber-800 border-amber-200';
            case ReadingStatus.READ:
                return 'bg-green-100 text-green-800 border-green-200';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const calculateReadTime = () => {
        if (!book?.totalPages) return 'N/A';
        const avgReadingSpeed = 200; // pages per hour
        const hours = Math.ceil(book.totalPages / avgReadingSpeed);
        if (hours <= 1) return '1 hour';
        if (hours <= 24) return `${hours} hours`;
        return `${Math.ceil(hours / 24)} days`;
    };

    if (loading) {
        return <BookDetailsSkeleton />;
    }

    if (!book) {
        return (
            <div className="container mx-auto px-4 py-16 text-center">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">
                    Book Not Found
                </h1>
                <p className="text-gray-600 mb-8">
                    The book you're looking for doesn't exist or has been removed.
                </p>
                <Button
                    onClick={() => router.push('/browse')}
                    className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Browse Books
                </Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <div className="px-4 py-8  max-w-7xl mx-auto">
                {/* Back Button */}
                <Button
                    variant="ghost"
                    onClick={() => router.back()}
                    className="mb-6 text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Back
                </Button>

                {/* Main Content */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-1">
                        <div className="sticky top-8 space-y-6">
                            {/* Book Cover */}
                            <div className="relative aspect-2/3 w-full overflow-hidden rounded-xl shadow-lg bg-linear-to-br from-blue-50 to-gray-100">
                                {book.coverImage ? (
                                    <Image
                                        src={book.coverImage}
                                        alt={book.title}
                                        fill
                                        className="object-cover"
                                        sizes="(max-width: 768px) 100vw, 400px"
                                    />
                                ) : (
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <BookOpen className="h-24 w-24 text-blue-400" />
                                    </div>
                                )}

                                {/* Best Seller Badge */}
                                {book.totalShelved > 100 && (
                                    <div className="absolute top-4 left-4">
                                        <Badge className="bg-blue-600 hover:bg-blue-700 text-white border-0">
                                            <TrendingUp className="h-3 w-3 mr-1" />
                                            Popular
                                        </Badge>
                                    </div>
                                )}

                                {/* Rating Badge */}
                                <div className="absolute bottom-4 right-4">
                                    <Badge className="bg-white/90 backdrop-blur-sm border-gray-300 text-gray-800">
                                        <Star className="h-3 w-3 mr-1 fill-amber-500 text-amber-500" />
                                        {book.averageRating?.toFixed(1) || '4.5'}
                                    </Badge>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="space-y-4">
                                {isInLibrary ? (
                                    <>
                                        <div className="flex items-center justify-between">
                                            <Badge className={getStatusColor(shelfStatus!)}>
                                                {(() => {
                                                    const Icon = getStatusIcon(shelfStatus!);
                                                    return (
                                                        <>
                                                            <Icon className="h-3 w-3 mr-1" />
                                                            {getStatusLabel(shelfStatus!)}
                                                        </>
                                                    );
                                                })()}
                                            </Badge>
                                            <Button
                                                variant="outline"
                                                onClick={() => setShowAddToShelfDialog(true)}
                                                className="border-gray-300 text-gray-700 hover:bg-gray-50"
                                            >
                                                Change Shelf
                                            </Button>
                                        </div>

                                        {shelfStatus === ReadingStatus.CURRENTLY_READING && (
                                            <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                                                <BookOpen className="mr-2 h-4 w-4" />
                                                Update Progress
                                            </Button>
                                        )}
                                    </>
                                ) : (
                                    <Dialog open={showAddToShelfDialog} onOpenChange={setShowAddToShelfDialog}>
                                        <DialogTrigger asChild>
                                            <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                                                <Plus className="mr-2 h-4 w-4" />
                                                Add to My Library
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="border-gray-200">
                                            <DialogHeader>
                                                <DialogTitle className="text-gray-900">
                                                    Add to Library
                                                </DialogTitle>
                                            </DialogHeader>
                                            <div className="space-y-3 py-4">
                                                {Object.values(ReadingStatus).map((status) => {
                                                    const Icon = getStatusIcon(status);
                                                    return (
                                                        <Button
                                                            key={status}
                                                            variant="outline"
                                                            onClick={() => handleAddToShelf(status)}
                                                            className="w-full justify-start border-gray-200 hover:border-blue-300 hover:bg-blue-50 text-gray-700"
                                                        >
                                                            <Icon className="mr-3 h-5 w-5" />
                                                            <div className="text-left">
                                                                <div className="font-medium">{getStatusLabel(status)}</div>
                                                                <div className="text-xs text-gray-600">
                                                                    {status === ReadingStatus.WANT_TO_READ && 'Save for later'}
                                                                    {status === ReadingStatus.CURRENTLY_READING && 'Start reading now'}
                                                                    {status === ReadingStatus.READ && 'Mark as completed'}
                                                                </div>
                                                            </div>
                                                        </Button>
                                                    );
                                                })}
                                            </div>
                                        </DialogContent>
                                    </Dialog>
                                )}

                                {/* Secondary Actions */}
                                <div className="grid grid-cols-2 gap-3">
                                    <Button
                                        variant="outline"
                                        className="border-gray-300 text-gray-700 hover:bg-gray-50"
                                    >
                                        <Heart className="mr-2 h-4 w-4" />
                                        Wishlist
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="border-gray-300 text-gray-700 hover:bg-gray-50"
                                    >
                                        <Share2 className="mr-2 h-4 w-4" />
                                        Share
                                    </Button>
                                </div>
                            </div>

                            {/* Quick Stats */}
                            <Card className="border-gray-200 bg-white">
                                <CardContent className="p-4">
                                    <h3 className="font-medium text-gray-900 mb-3">Book Stats</h3>
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600">Rating</span>
                                            <span className="font-medium text-gray-900">
                                                {book.averageRating?.toFixed(1) || 'N/A'}
                                                <span className="text-gray-500 text-sm ml-1">
                                                    ({book.totalReviews || 0} reviews)
                                                </span>
                                            </span>
                                        </div>
                                        <Separator className="bg-gray-200" />
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600">Readers</span>
                                            <span className="font-medium text-gray-900">
                                                {book.totalShelved || 0} saved
                                            </span>
                                        </div>
                                        <Separator className="bg-gray-200" />
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600">Pages</span>
                                            <span className="font-medium text-gray-900">
                                                {book.totalPages || 'N/A'}
                                            </span>
                                        </div>
                                        <Separator className="bg-gray-200" />
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-gray-600">Read Time</span>
                                            <span className="font-medium text-gray-900">
                                                {calculateReadTime()}
                                            </span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* Right Column - Book Details */}
                    <BookDetails book={book} reviews={reviews}/>
                </div>
            </div>
        </div>
    );
}