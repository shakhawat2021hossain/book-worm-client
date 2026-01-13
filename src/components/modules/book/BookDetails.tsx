'use client';


import {
    Star,
    BookOpen,
    Globe,
    Calendar,
    Hash,
    Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { IBook } from '@/types/book';
import { IReview } from '@/types/review';

const BookDetails = ({ book, reviews }: { book: IBook; reviews: IReview[] }) => {
    const formatDate = (dateString: string) => {
        return new Date(dateString).getFullYear();
    };

    return (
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
                                        {/* <div className="flex justify-between">
                                            <dt className="text-amber-600">Read Time</dt>
                                            <dd className="text-amber-900">{calculateReadTime()}</dd>
                                        </div> */}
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
                                    <div className="w-16 h-24 bg-linear-to-br from-amber-100 to-amber-200 rounded-lg flex items-center justify-center">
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
    );
};

export default BookDetails;