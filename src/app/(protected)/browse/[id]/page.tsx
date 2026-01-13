'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import {
    Star,
    BookOpen,
    Clock,
    User,
    Globe,
    Calendar,
    Hash,
    Bookmark,
    BookmarkCheck,
    Eye,
    ChevronLeft,
    Share2,
    Heart,
    TrendingUp,
    Users,
    CheckCircle,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { addToShelf } from '@/services/book/addToShelf';

interface BookDetailsPageProps {
    params: Promise<{ id: string }>;
}

export default function BookDetailsPage({ params }: BookDetailsPageProps) {
    const [book, setBook] = useState<IBook | null>(null);
    const [reviews, setReviews] = useState<IReview[]>([]);
    const [loading, setLoading] = useState(true);
    const [shelfStatus, setShelfStatus] = useState<ReadingStatus | null>(null);
    const [showAddToShelfDialog, setShowAddToShelfDialog] = useState(false);
    const [isInLibrary, setIsInLibrary] = useState(false);
    const router = useRouter();
    const { id } = useParams();

    useEffect(() => {
        loadBookDetails();
    }, [id]);

    const loadBookDetails = async () => {
        try {
            setLoading(true);
            const [bookData] = await Promise.all([
                getBookDetails(id as string),
                // getBookReviews(id as string),
            ]);

            setBook(bookData);
            // setReviews(reviewsData || []);

            // Check if book is in user's library (this would come from user's shelf data)
            // For now, we'll check localStorage or make another API call
            const userLibrary = JSON.parse(localStorage.getItem('userLibrary') || '[]');
            const bookInLibrary = userLibrary.find((item: any) => item.bookId === id);
            if (bookInLibrary) {
                setShelfStatus(bookInLibrary.status);
                setIsInLibrary(true);
            }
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
                return 'bg-emerald-100 text-emerald-800 border-emerald-200';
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

    const formatDate = (dateString: string) => {
        return new Date(dateString).getFullYear();
    };

    if (loading) {
        return <BookDetailsSkeleton />;
    }

    if (!book) {
        return (
            <div className="container mx-auto px-4 py-16 text-center">
                <h1 className="text-3xl font-serif font-bold text-amber-900 mb-4">
                    Book Not Found
                </h1>
                <p className="text-amber-700 mb-8">
                    The book you're looking for doesn't exist or has been removed.
                </p>
                <Button
                    onClick={() => router.push('/browse')}
                    className="bg-amber-700 hover:bg-amber-800 text-amber-50"
                >
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Browse Books
                </Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
            <div className="container mx-auto px-4 py-8">
                {/* Back Button */}
                <Button
                    variant="ghost"
                    onClick={() => router.back()}
                    className="mb-6 text-amber-700 hover:text-amber-900 hover:bg-amber-100"
                >
                    <ChevronLeft className="mr-2 h-4 w-4" />
                    Back
                </Button>

                {/* Main Content */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Book Cover & Actions */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-8 space-y-6">
                            {/* Book Cover */}
                            <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl shadow-2xl bg-gradient-to-br from-amber-100 to-amber-200">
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
                                        <BookOpen className="h-24 w-24 text-amber-400" />
                                    </div>
                                )}

                                {/* Best Seller Badge */}
                                {book.totalShelved > 100 && (
                                    <div className="absolute top-4 left-4">
                                        <Badge className="bg-amber-500 hover:bg-amber-600 text-amber-50 border-0">
                                            <TrendingUp className="h-3 w-3 mr-1" />
                                            Popular
                                        </Badge>
                                    </div>
                                )}

                                {/* Rating Badge */}
                                <div className="absolute bottom-4 right-4">
                                    <Badge className="bg-white/90 backdrop-blur-sm border-amber-300 text-amber-800">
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
                                                className="border-amber-300 text-amber-700 hover:bg-amber-50"
                                            >
                                                Change Shelf
                                            </Button>
                                        </div>

                                        {shelfStatus === ReadingStatus.CURRENTLY_READING && (
                                            <Button className="w-full bg-amber-700 hover:bg-amber-800 text-amber-50">
                                                <BookOpen className="mr-2 h-4 w-4" />
                                                Update Progress
                                            </Button>
                                        )}
                                    </>
                                ) : (
                                    <Dialog open={showAddToShelfDialog} onOpenChange={setShowAddToShelfDialog}>
                                        <DialogTrigger asChild>
                                            <Button className="w-full bg-amber-700 hover:bg-amber-800 text-amber-50">
                                                <Plus className="mr-2 h-4 w-4" />
                                                Add to My Library
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="border-amber-200">
                                            <DialogHeader>
                                                <DialogTitle className="text-amber-900">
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
                                                            className="w-full justify-start border-amber-200 hover:border-amber-300 hover:bg-amber-50 text-amber-800"
                                                        >
                                                            <Icon className="mr-3 h-5 w-5" />
                                                            <div className="text-left">
                                                                <div className="font-medium">{getStatusLabel(status)}</div>
                                                                <div className="text-xs text-amber-600">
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
                                        className="border-amber-300 text-amber-700 hover:bg-amber-50"
                                    >
                                        <Heart className="mr-2 h-4 w-4" />
                                        Wishlist
                                    </Button>
                                    <Button
                                        variant="outline"
                                        className="border-amber-300 text-amber-700 hover:bg-amber-50"
                                    >
                                        <Share2 className="mr-2 h-4 w-4" />
                                        Share
                                    </Button>
                                </div>
                            </div>

                            {/* Quick Stats */}
                            <Card className="border-amber-200">
                                <CardContent className="p-4">
                                    <h3 className="font-medium text-amber-900 mb-3">Book Stats</h3>
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-amber-700">Rating</span>
                                            <span className="font-medium text-amber-900">
                                                {book.averageRating?.toFixed(1) || 'N/A'}
                                                <span className="text-amber-600 text-sm ml-1">
                                                    ({book.totalReviews || 0} reviews)
                                                </span>
                                            </span>
                                        </div>
                                        <Separator className="bg-amber-200" />
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-amber-700">Readers</span>
                                            <span className="font-medium text-amber-900">
                                                {book.totalShelved || 0} saved
                                            </span>
                                        </div>
                                        <Separator className="bg-amber-200" />
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-amber-700">Pages</span>
                                            <span className="font-medium text-amber-900">
                                                {book.totalPages || 'N/A'}
                                            </span>
                                        </div>
                                        <Separator className="bg-amber-200" />
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm text-amber-700">Read Time</span>
                                            <span className="font-medium text-amber-900">
                                                {calculateReadTime()}
                                            </span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>

                    {/* Right Column - Book Details */}
                    <div className="lg:col-span-2 space-y-8">
                        {/* Book Header */}
                        <div className="space-y-4">
                            <div className="flex items-start justify-between">
                                <div className="space-y-2">
                                    <h1 className="text-4xl font-serif font-bold text-amber-900">
                                        {book.title}
                                    </h1>
                                    <h2 className="text-2xl text-amber-700">{book.author}</h2>
                                </div>
                                <div className="flex items-center">
                                    <Star className="h-6 w-6 text-amber-500 fill-amber-500" />
                                    <span className="text-2xl font-bold text-amber-900 ml-2">
                                        {book.averageRating?.toFixed(1) || '4.5'}
                                    </span>
                                </div>
                            </div>

                            {/* Genre Badges */}
                            <div className="flex flex-wrap gap-2">
                                <Badge className="bg-amber-600 hover:bg-amber-700 text-amber-50">
                                    {book.genre?.name || 'Fiction'}
                                </Badge>
                                {book.genre?.slug && (
                                    <Badge variant="outline" className="border-amber-300 text-amber-700">
                                        {book.genre.slug}
                                    </Badge>
                                )}
                            </div>
                        </div>

                        {/* Book Details Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="space-y-1">
                                <div className="flex items-center text-amber-600">
                                    <BookOpen className="h-4 w-4 mr-2" />
                                    <span className="text-sm">Pages</span>
                                </div>
                                <div className="font-medium text-amber-900">{book.totalPages}</div>
                            </div>
                            <div className="space-y-1">
                                <div className="flex items-center text-amber-600">
                                    <Globe className="h-4 w-4 mr-2" />
                                    <span className="text-sm">Language</span>
                                </div>
                                <div className="font-medium text-amber-900">{book.language || 'English'}</div>
                            </div>
                            <div className="space-y-1">
                                <div className="flex items-center text-amber-600">
                                    <Calendar className="h-4 w-4 mr-2" />
                                    <span className="text-sm">Published</span>
                                </div>
                                <div className="font-medium text-amber-900">
                                    {formatDate(book.publishedYear)}
                                </div>
                            </div>
                            <div className="space-y-1">
                                <div className="flex items-center text-amber-600">
                                    <Hash className="h-4 w-4 mr-2" />
                                    <span className="text-sm">ISBN</span>
                                </div>
                                <div className="font-medium text-amber-900">{book.isbn}</div>
                            </div>
                        </div>

                        {/* Description */}
                        <div className="space-y-4">
                            <h3 className="text-2xl font-serif font-semibold text-amber-900">
                                About This Book
                            </h3>
                            <div className="prose prose-amber max-w-none">
                                <p className="text-amber-700 leading-relaxed">
                                    {book.description || 'No description available for this book.'}
                                </p>
                            </div>
                        </div>

                        {/* Tabs for Reviews & Details */}
                        <Tabs defaultValue="reviews" className="space-y-6">
                            <TabsList className="bg-amber-100 p-1">
                                <TabsTrigger value="reviews" className="data-[state=active]:bg-amber-50">
                                    <Star className="h-4 w-4 mr-2" />
                                    Reviews ({reviews.length})
                                </TabsTrigger>
                                <TabsTrigger value="details" className="data-[state=active]:bg-amber-50">
                                    <BookOpen className="h-4 w-4 mr-2" />
                                    Book Details
                                </TabsTrigger>
                                <TabsTrigger value="similar" className="data-[state=active]:bg-amber-50">
                                    <Users className="h-4 w-4 mr-2" />
                                    Similar Books
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="reviews" className="space-y-6">
                                {reviews.length > 0 ? (
                                    reviews.map((review) => (
                                        <Card key={review._id} className="border-amber-200">
                                            <CardContent className="p-6">
                                                <div className="flex items-start justify-between mb-4">
                                                    <div className="flex items-center space-x-3">
                                                        <Avatar className="h-10 w-10">
                                                            <AvatarImage src={review.user?.photo} alt={review.user?.name} />
                                                            <AvatarFallback className="bg-amber-600 text-amber-50">
                                                                {review.user?.name?.charAt(0).toUpperCase() || 'U'}
                                                            </AvatarFallback>
                                                        </Avatar>
                                                        <div>
                                                            <h4 className="font-medium text-amber-900">
                                                                {review.user?.name || 'Anonymous'}
                                                            </h4>
                                                            <div className="flex items-center">
                                                                {[...Array(5)].map((_, i) => (
                                                                    <Star
                                                                        key={i}
                                                                        className={`h-3 w-3 ${i < review.rating
                                                                                ? 'text-amber-500 fill-amber-500'
                                                                                : 'text-amber-300'
                                                                            }`}
                                                                    />
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <span className="text-sm text-amber-600">
                                                        {new Date(review.createdAt).toLocaleDateString()}
                                                    </span>
                                                </div>
                                                <p className="text-amber-700">{review.comment}</p>
                                            </CardContent>
                                        </Card>
                                    ))
                                ) : (
                                    <Card className="border-amber-200">
                                        <CardContent className="py-12 text-center">
                                            <Star className="h-12 w-12 text-amber-300 mx-auto mb-4" />
                                            <h4 className="text-xl font-serif font-semibold text-amber-800 mb-2">
                                                No Reviews Yet
                                            </h4>
                                            <p className="text-amber-600">
                                                Be the first to share your thoughts about this book!
                                            </p>
                                            <Button className="mt-6 bg-amber-700 hover:bg-amber-800 text-amber-50">
                                                Write a Review
                                            </Button>
                                        </CardContent>
                                    </Card>
                                )}
                            </TabsContent>

                            <TabsContent value="details">
                                <Card className="border-amber-200">
                                    <CardContent className="p-6 space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div>
                                                <h4 className="font-medium text-amber-900 mb-3">Publication Details</h4>
                                                <dl className="space-y-2">
                                                    <div className="flex justify-between">
                                                        <dt className="text-amber-600">Publisher</dt>
                                                        <dd className="text-amber-900">-</dd>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <dt className="text-amber-600">First Published</dt>
                                                        <dd className="text-amber-900">{formatDate(book.publishedYear)}</dd>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <dt className="text-amber-600">Language</dt>
                                                        <dd className="text-amber-900">{book.language}</dd>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <dt className="text-amber-600">ISBN</dt>
                                                        <dd className="text-amber-900">{book.isbn}</dd>
                                                    </div>
                                                </dl>
                                            </div>
                                            <div>
                                                <h4 className="font-medium text-amber-900 mb-3">Reading Stats</h4>
                                                <dl className="space-y-2">
                                                    <div className="flex justify-between">
                                                        <dt className="text-amber-600">Average Rating</dt>
                                                        <dd className="text-amber-900">{book.averageRating?.toFixed(1)}</dd>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <dt className="text-amber-600">Total Reviews</dt>
                                                        <dd className="text-amber-900">{book.totalReviews}</dd>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <dt className="text-amber-600">Readers</dt>
                                                        <dd className="text-amber-900">{book.totalShelved}</dd>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <dt className="text-amber-600">Read Time</dt>
                                                        <dd className="text-amber-900">{calculateReadTime()}</dd>
                                                    </div>
                                                </dl>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent value="similar">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <Card className="border-amber-200">
                                        <CardContent className="p-6">
                                            <div className="flex items-center space-x-4">
                                                <div className="w-16 h-24 bg-gradient-to-br from-amber-100 to-amber-200 rounded-lg flex items-center justify-center">
                                                    <BookOpen className="h-8 w-8 text-amber-400" />
                                                </div>
                                                <div className="flex-1">
                                                    <h4 className="font-medium text-amber-900 line-clamp-1">
                                                        Similar Book Title
                                                    </h4>
                                                    <p className="text-sm text-amber-600">by Author Name</p>
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        className="mt-2 border-amber-300 text-amber-700"
                                                    >
                                                        View Details
                                                    </Button>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                    {/* Add more similar books here */}
                                </div>
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Import these components at the top of the file:
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { IBook } from '@/types/book';
import { IReview } from '@/types/review';
import { ReadingStatus } from '@/types/shelf';
import { getBookDetails } from '@/services/book/getBook';
import { toast } from 'sonner';

// Skeleton Loader
function BookDetailsSkeleton() {
    return (
        <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
            <div className="container mx-auto px-4 py-8">
                <div className="animate-pulse space-y-8">
                    {/* Back Button Skeleton */}
                    <div className="h-10 w-24 bg-amber-200 rounded-lg" />

                    {/* Main Content Skeleton */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Left Column Skeleton */}
                        <div className="space-y-6">
                            <div className="aspect-[2/3] w-full bg-amber-200 rounded-2xl" />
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