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

const BookDetails = ({ book, reviews }: { book: IBook; reviews: IReview[]; }) => {
    const formatDate = (dateString: string) => {
        return new Date(dateString).getFullYear();
    };

    return (
        <div className="lg:col-span-2 space-y-8">
            {/* Book Header */}
            <div className="space-y-4">
                <div className="flex items-start justify-between">
                    <div className="space-y-2">
                        <h1 className="text-4xl font-bold text-gray-900">
                            {book.title}
                        </h1>
                        <h2 className="text-2xl text-gray-700">{book.author}</h2>
                    </div>
                    <div className="flex items-center">
                        <Star className="h-6 w-6 text-amber-500 fill-amber-500" />
                        <span className="text-2xl font-bold text-gray-900 ml-2">
                            {book.averageRating?.toFixed(1) || '4.5'}
                        </span>
                    </div>
                </div>

                {/* Genre Badges */}
                <div className="flex flex-wrap gap-2">
                    <Badge className="bg-blue-600 hover:bg-blue-700 text-white">
                        {book.genre || 'Fiction'}
                    </Badge>
                </div>
            </div>

            {/* Book Details Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="border-gray-200 bg-white">
                    <CardContent className="p-2">
                        <div className="flex items-center text-gray-600 mb-2">
                            <BookOpen className="h-4 w-4 mr-2" />
                            <span className="text-sm">Pages</span>
                        </div>
                        <div className="text-2xl font-bold text-gray-900">{book.totalPages}</div>
                    </CardContent>
                </Card>
                <Card className="border-gray-200 bg-white">
                    <CardContent className="p-2">
                        <div className="flex items-center text-gray-600 mb-2">
                            <Globe className="h-4 w-4 mr-2" />
                            <span className="text-sm">Language</span>
                        </div>
                        <div className="text-2xl font-bold text-gray-900">{book.language || 'English'}</div>
                    </CardContent>
                </Card>
                <Card className="border-gray-200 bg-white">
                    <CardContent className="p-2">
                        <div className="flex items-center text-gray-600 mb-2">
                            <Calendar className="h-4 w-4 mr-2" />
                            <span className="text-sm">Published</span>
                        </div>
                        <div className="text-2xl font-bold text-gray-900">
                            {formatDate(book.publishedYear)}
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-gray-200 bg-white">
                    <CardContent className="p-2">
                        <div className="flex items-center text-gray-600 mb-2">
                            <Hash className="h-4 w-4 mr-2" />
                            <span className="text-sm">ISBN</span>
                        </div>
                        <div className="text-2xl font-bold text-gray-900">{book.isbn}</div>
                    </CardContent>
                </Card>
            </div>

            {/* Description */}
            <div className="space-y-4">
                <h3 className="text-2xl font-semibold text-gray-900">
                    About This Book
                </h3>
                <Card className="border-gray-200 bg-white">
                    <CardContent className="p-6">
                        <p className="text-gray-700 leading-relaxed">
                            {book.description || 'No description available for this book.'}
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Tabs for Reviews & Details */}
            <Tabs defaultValue="reviews" className="space-y-6">
                <TabsList className="bg-gray-100 p-1">
                    <TabsTrigger value="details" className="data-[state=active]:bg-white">
                        <BookOpen className="h-4 w-4 mr-2" />
                        Book Details
                    </TabsTrigger>
                    <TabsTrigger value="reviews" className="data-[state=active]:bg-white">
                        <Star className="h-4 w-4 mr-2" />
                        Reviews ({reviews.length})
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="details">
                    <Card className="border-gray-200 bg-white">
                        <CardContent className="p-6 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <h4 className="font-medium text-gray-900 mb-4">Publication Details</h4>
                                    <dl className="space-y-3">
                                        <div className="flex justify-between py-2 border-b border-gray-100">
                                            <dt className="text-gray-600">Publisher</dt>
                                            <dd className="text-gray-900">-</dd>
                                        </div>
                                        <div className="flex justify-between py-2 border-b border-gray-100">
                                            <dt className="text-gray-600">First Published</dt>
                                            <dd className="text-gray-900">{formatDate(book.publishedYear)}</dd>
                                        </div>
                                        <div className="flex justify-between py-2 border-b border-gray-100">
                                            <dt className="text-gray-600">Language</dt>
                                            <dd className="text-gray-900">{book.language}</dd>
                                        </div>
                                        <div className="flex justify-between py-2">
                                            <dt className="text-gray-600">ISBN</dt>
                                            <dd className="text-gray-900">{book.isbn}</dd>
                                        </div>
                                    </dl>
                                </div>
                                <div>
                                    <h4 className="font-medium text-gray-900 mb-4">Reading Stats</h4>
                                    <dl className="space-y-3">
                                        <div className="flex justify-between py-2 border-b border-gray-100">
                                            <dt className="text-gray-600">Average Rating</dt>
                                            <dd className="text-gray-900">{book.averageRating?.toFixed(1)}</dd>
                                        </div>
                                        <div className="flex justify-between py-2 border-b border-gray-100">
                                            <dt className="text-gray-600">Total Reviews</dt>
                                            <dd className="text-gray-900">{book.totalReviews}</dd>
                                        </div>
                                        <div className="flex justify-between py-2 border-b border-gray-100">
                                            <dt className="text-gray-600">Readers</dt>
                                            <dd className="text-gray-900">{book.totalShelved}</dd>
                                        </div>
                                        <div className="flex justify-between py-2">
                                            <dt className="text-gray-600">Pages</dt>
                                            <dd className="text-gray-900">{book.totalPages}</dd>
                                        </div>
                                    </dl>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="reviews" className="space-y-6">
                    {reviews.length > 0 ? (
                        reviews.map((review) => (
                            <Card key={review._id} className="border-gray-200 bg-white">
                                <CardContent className="p-4">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center space-x-3">
                                            <Avatar className="h-10 w-10">
                                                <AvatarImage src={review.user?.photo} alt={review.user?.name} />
                                                <AvatarFallback className="bg-blue-100 text-blue-700">
                                                    {review.user?.name?.charAt(0).toUpperCase() || 'U'}
                                                </AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <h4 className="font-medium text-gray-900">
                                                    {review.user?.name || 'Anonymous'}
                                                </h4>
                                                <div className="flex items-center">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star
                                                            key={i}
                                                            className={`h-4 w-4 ${i < review.rating
                                                                ? 'text-amber-500 fill-amber-500'
                                                                : 'text-gray-300'
                                                                }`}
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                        <span className="text-sm text-gray-600">
                                            {new Date(review.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <p className="text-gray-700">{review.comment}</p>
                                </CardContent>
                            </Card>
                        ))
                    ) : (
                        <Card className="border-gray-200 bg-white">
                            <CardContent className="py-12 text-center">
                                <Star className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                                <h4 className="text-xl font-semibold text-gray-800 mb-2">
                                    No Reviews Yet
                                </h4>
                                <p className="text-gray-600">
                                    Be the first to share your thoughts about this book!
                                </p>
                                <Button className="mt-6 bg-blue-600 hover:bg-blue-700 text-white">
                                    Write a Review
                                </Button>
                            </CardContent>
                        </Card>
                    )}
                </TabsContent>


            </Tabs>
        </div>
    );
};

export default BookDetails;