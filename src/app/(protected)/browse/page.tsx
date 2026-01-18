import { BookOpen, Search, Filter } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { browseBooks } from '@/services/book/getBook';
import BookGrid from '@/components/modules/book/BookGrid';

export default async function BrowsePage() {
    const books = await browseBooks() || [];

    return (
        <div className="min-h-screen bg-gray-50 py-8 ">
            <div className="container mx-auto px-4 space-y-8">
                {/* Header */}
                <div className="text-center space-y-4">
                    <h1 className="text-4xl font-bold text-gray-900">
                        Browse Our Collection
                    </h1>
                    <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                        Discover your next favorite read from our carefully curated collection of books
                    </p>
                </div>

                {/* Search and Filter Bar */}
                <div className="max-w-3xl mx-auto">
                    <div className="flex flex-col sm:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                placeholder="Search books by title, author, or genre..."
                                className="pl-10 border-gray-300 focus:border-blue-500"
                            />
                        </div>
                        <div className="flex gap-2">
                            <Button variant="outline" className="border-gray-300 text-gray-700">
                                <Filter className="mr-2 h-4 w-4" />
                                Filter
                            </Button>
                            <Button className="bg-blue-600 hover:bg-blue-700">
                                Search
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Books Count */}
                {/* <div className="flex items-center justify-center">
                    <div className="inline-flex items-center gap-3 px-6 py-3 bg-white rounded-lg border border-gray-200 shadow-sm">
                        <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <BookOpen className="h-5 w-5 text-blue-600" />
                        </div>
                        <div className="text-center">
                            <div className="text-2xl font-bold text-gray-900">{books.length}</div>
                            <div className="text-sm text-gray-600">Books Available</div>
                        </div>
                    </div>
                </div> */}

                {/* Books Grid */}
                <div className="space-y-8 max-w-7xl mx-auto">
                    <BookGrid books={books} />

                    {/* Empty State */}
                    {books.length === 0 && (
                        <Card className="border-gray-200 shadow-sm bg-white">
                            <CardContent className="py-16 text-center">
                                <div className="mx-auto max-w-md space-y-6">
                                    <div className="inline-flex items-center justify-center w-24 h-24 bg-gray-100 rounded-full">
                                        <BookOpen className="h-12 w-12 text-gray-400" />
                                    </div>
                                    <div className="space-y-3">
                                        <h3 className="text-2xl font-semibold text-gray-900">
                                            No Books Available
                                        </h3>
                                        <p className="text-gray-600">
                                            Our library is currently empty. Check back soon for new additions!
                                        </p>
                                    </div>
                                    <div className="pt-4">
                                        <Button
                                            className="bg-blue-600 hover:bg-blue-700"
                                            onClick={() => window.location.reload()}
                                        >
                                            Refresh Collection
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {/* Pagination (Placeholder) */}
                    {books.length > 0 && (
                        <div className="flex items-center justify-center pt-8">
                            <nav className="flex items-center gap-2">
                                <Button variant="outline" size="sm" className="border-gray-300">
                                    Previous
                                </Button>
                                <Button variant="outline" size="sm" className="border-gray-300 bg-blue-50 text-blue-700">
                                    1
                                </Button>
                                <Button variant="outline" size="sm" className="border-gray-300">
                                    2
                                </Button>
                                <Button variant="outline" size="sm" className="border-gray-300">
                                    3
                                </Button>
                                <Button variant="outline" size="sm" className="border-gray-300">
                                    Next
                                </Button>
                            </nav>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}