// src/app/library/page.tsx
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
    BookOpen,
    Bookmark,
    CheckCircle,
    Clock,
    Edit2,
    Eye,
    Grid3x3,
    List,
    Plus,
    Search,
    TrendingUp,
    Filter,
    X,
    Calendar,
    Star,
    Target,
} from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { IUser } from "@/types/user";
import { IUserBookShelf, ReadingStatus } from "@/types/shelf";
import { getUser } from "@/services/user/getUser";
import { updateProgress } from "@/services/book/updateProgress";
import { addToShelf } from "@/services/book/addToShelf";
import ReviewModal from "@/components/modules/review/ReviewModal";

export default function LibraryPage() {
    const [user, setUser] = useState<IUser | null>(null);
    const [loading, setLoading] = useState(true);
    const [editingShelfId, setEditingShelfId] = useState<string | null>(null);
    const [pagesInput, setPagesInput] = useState<number>(0);
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
    const [searchQuery, setSearchQuery] = useState("");
    const [activeTab, setActiveTab] = useState<ReadingStatus>(
        ReadingStatus.CURRENTLY_READING
    );
    const [showAddBookModal, setShowAddBookModal] = useState(false);
    const [reviewModalState, setReviewModalState] = useState<{
        open: boolean;
        bookId: string;
        bookTitle: string;
    }>({
        open: false,
        bookId: "",
        bookTitle: "",
    });

    useEffect(() => {
        async function loadUser() {
            try {
                setLoading(true);
                const res = await getUser();
                setUser(res);
            } catch (error) {
                console.error("Failed to load user:", error);
            } finally {
                setLoading(false);
            }
        }
        loadUser();
    }, []);

    const shelves = user?.shelves ?? [];

    const filterByStatus = (status: ReadingStatus) =>
        shelves.filter((s) => s.status === status && s.book);

    const getFilteredBooks = (status: ReadingStatus) => {
        let filtered = filterByStatus(status);

        if (searchQuery) {
            filtered = filtered.filter(
                (shelf) =>
                    shelf.book?.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    shelf.book?.author.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }

        return filtered;
    };

    // Update progress locally and send to backend
    const handleSaveProgress = async (
        shelfId: string,
        bookId: string,
        totalPages: number
    ) => {
        try {
            // Call backend
            await updateProgress({ bookId, pagesRead: pagesInput });

            // Update UI optimistically
            setUser((prev: IUser | null) => {
                if (!prev) return prev;
                return {
                    ...prev,
                    shelves: prev.shelves?.map((shelf) =>
                        shelf._id === shelfId && shelf.progress
                            ? {
                                ...shelf,
                                progress: {
                                    pagesRead: pagesInput,
                                    percentage: Math.min(
                                        100,
                                        Math.floor((pagesInput / totalPages) * 100)
                                    ),
                                    lastUpdated: new Date(),
                                },
                            }
                            : shelf
                    ),
                };
            });

            setEditingShelfId(null);
        } catch (error) {
            console.error("Failed to update progress:", error);
        }
    };

    // Update book status
    const handleStatusChange = async (bookId: string, newStatus: ReadingStatus) => {
        try {
            await addToShelf({ bookId, status: newStatus });

            setUser((prev: IUser | null) => {
                if (!prev) return prev;
                return {
                    ...prev,
                    shelves: prev.shelves?.map((shelf) =>
                        shelf.book?._id === bookId
                            ? { ...shelf, status: newStatus }
                            : shelf
                    ),
                };
            });
        } catch (error) {
            console.error("Failed to update status:", error);
        }
    };

    // Open review modal
    const handleOpenReview = (bookId: string, bookTitle: string) => {
        setReviewModalState({
            open: true,
            bookId,
            bookTitle,
        });
    };

    // Refresh reviews after submission
    const handleReviewSubmitted = () => {
        // You could refresh the book data here if needed
        console.log("Review submitted successfully");
    };

    // Calculate library statistics
    const libraryStats = {
        totalBooks: shelves.length,
        wantToRead: filterByStatus(ReadingStatus.WANT_TO_READ).length,
        currentlyReading: filterByStatus(ReadingStatus.CURRENTLY_READING).length,
        read: filterByStatus(ReadingStatus.READ).length,
        totalPages: shelves.reduce((sum, shelf) => sum + (shelf.book?.totalPages || 0), 0),
        readingGoal: user?.readingGoal || 0,
        completionRate: Math.round(
            (filterByStatus(ReadingStatus.READ).length / shelves.length) * 100
        ) || 0,
        currentStreak: 7, // This would come from backend
    };

    // Get status color
    const getStatusColor = (status: ReadingStatus) => {
        switch (status) {
            case ReadingStatus.WANT_TO_READ:
                return "bg-blue-100 text-blue-800 border-blue-200";
            case ReadingStatus.CURRENTLY_READING:
                return "bg-amber-100 text-amber-800 border-amber-200";
            case ReadingStatus.READ:
                return "bg-emerald-100 text-emerald-800 border-emerald-200";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    // Get status icon
    const getStatusIcon = (status: ReadingStatus) => {
        switch (status) {
            case ReadingStatus.WANT_TO_READ:
                return Bookmark;
            case ReadingStatus.CURRENTLY_READING:
                return BookOpen;
            case ReadingStatus.READ:
                return CheckCircle;
        }
    };

    // Book Card Component
    const BookCard = ({ shelf }: { shelf: IUserBookShelf }) => {
        if (!shelf.book) return null;
        const { book, progress } = shelf;
        const StatusIcon = getStatusIcon(shelf.status);

        return (
            <Card className="group border-amber-200 hover:border-amber-300 hover:shadow-xl transition-all duration-300 overflow-hidden">
                {/* Book Cover with Overlay */}
                <div className="relative h-48 overflow-hidden bg-gradient-to-br from-amber-100 to-amber-200">
                    {book.coverImage ? (
                        <Image
                            src={book.coverImage}
                            alt={book.title}
                            fill
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                    ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <BookOpen className="h-16 w-16 text-amber-400 group-hover:scale-110 transition-transform duration-300" />
                        </div>
                    )}

                    {/* Status Badge */}
                    <Badge className={`absolute top-3 left-3 ${getStatusColor(shelf.status)}`}>
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {shelf.status.replace("_", " ")}
                    </Badge>

                    {/* Genre Tag */}
                    <Badge variant="outline" className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm">
                        {book.genre?.name || "Friction"}
                    </Badge>

                    {/* Quick Actions Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="absolute bottom-3 right-3 flex gap-2">
                            <Button
                                size="sm"
                                variant="secondary"
                                className="bg-white/90 backdrop-blur-sm hover:bg-white"
                                onClick={() => {
                                    // Navigate to book details
                                    window.location.href = `/books/${book._id}`;
                                }}
                            >
                                <Eye className="h-3 w-3 mr-1" />
                                View
                            </Button>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button size="sm" variant="secondary" className="bg-white/90 backdrop-blur-sm hover:bg-white">
                                        <Edit2 className="h-3 w-3" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="border-amber-200">
                                    <DropdownMenuLabel className="text-amber-900">
                                        Move to...
                                    </DropdownMenuLabel>
                                    {Object.values(ReadingStatus).map((status) => (
                                        <DropdownMenuItem
                                            key={status}
                                            onClick={() => handleStatusChange(book._id, status)}
                                            className="text-amber-700 hover:text-amber-900 cursor-pointer"
                                        >
                                            {status.replace("_", " ")}
                                        </DropdownMenuItem>
                                    ))}
                                    {/* Add Review Button for READ books */}
                                    {shelf.status === ReadingStatus.READ && (
                                        <>
                                            <Separator className="my-1" />
                                            <DropdownMenuItem
                                                onClick={() => handleOpenReview(book._id, book.title)}
                                                className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
                                            >
                                                <Star className="h-3 w-3 mr-2" />
                                                Write a Review
                                            </DropdownMenuItem>
                                        </>
                                    )}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </div>

                <CardContent className="p-4">
                    {/* Book Info */}
                    <div className="space-y-2">
                        <h3 className="font-serif font-semibold text-lg text-amber-900 line-clamp-2">
                            {book.title}
                        </h3>
                        <div className="flex items-center text-amber-700">
                            <span className="text-sm truncate">{book.author}</span>
                        </div>
                    </div>

                    {/* Book Details */}
                    <div className="flex items-center justify-between mt-3 pt-3 border-t border-amber-100">
                        <div className="flex items-center gap-1">
                            <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                            <span className="text-sm font-medium text-amber-800">
                                {book.averageRating?.toFixed(1) || "N/A"}
                            </span>
                        </div>
                        <div className="text-sm text-amber-600">
                            {book.totalPages} pages
                        </div>
                    </div>

                    {/* Progress Section */}
                    {shelf.status === ReadingStatus.CURRENTLY_READING && progress && (
                        <div className="mt-4 space-y-3">
                            <div className="flex items-center justify-between text-sm">
                                <span className="text-amber-700">Reading Progress</span>
                                <span className="font-medium text-amber-800">
                                    {progress.percentage}%
                                </span>
                            </div>
                            <Progress value={progress.percentage} className="h-2 [&>div]:bg-amber-500" />
                            <div className="text-xs text-amber-600 text-center">
                                {progress.pagesRead} of {book.totalPages} pages
                            </div>

                            {/* Update Progress */}
                            <div className="pt-2">
                                {editingShelfId === shelf._id ? (
                                    <div className="flex gap-2 items-center">
                                        <Input
                                            type="number"
                                            min={0}
                                            max={book.totalPages}
                                            value={pagesInput}
                                            onChange={(e) => setPagesInput(Number(e.target.value))}
                                            className="flex-1 bg-amber-50 border-amber-200"
                                            placeholder="Pages read"
                                        />
                                        <Button
                                            size="sm"
                                            onClick={() => handleSaveProgress(shelf._id, book._id, book.totalPages)}
                                            className="bg-amber-700 hover:bg-amber-800 text-amber-50"
                                        >
                                            Save
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => setEditingShelfId(null)}
                                            className="border-amber-300 text-amber-700"
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                ) : (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => {
                                            setEditingShelfId(shelf._id);
                                            setPagesInput(progress.pagesRead);
                                        }}
                                        className="w-full border-amber-300 text-amber-700 hover:bg-amber-50"
                                    >
                                        Update Progress
                                    </Button>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Finished Date & Review Button */}
                    {shelf.status === ReadingStatus.READ && (
                        <div className="mt-3 space-y-3">
                            {shelf.finishedAt && (
                                <div className="flex items-center text-xs text-amber-600">
                                    <Calendar className="h-3 w-3 mr-1" />
                                    Finished on {new Date(shelf.finishedAt).toLocaleDateString()}
                                </div>
                            )}

                            {/* Review Button for READ books */}
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleOpenReview(book._id, book.title)}
                                className="w-full border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                            >
                                <Star className="h-3 w-3 mr-1" />
                                Write a Review
                            </Button>
                        </div>
                    )}
                </CardContent>
            </Card>
        );
    };

    // List View Book Item
    const ListViewBook = ({ shelf }: { shelf: IUserBookShelf }) => {
        if (!shelf.book) return null;
        const { book, progress } = shelf;
        const StatusIcon = getStatusIcon(shelf.status);

        return (
            <div className="flex flex-col sm:flex-row gap-4 p-4 bg-amber-50 rounded-xl border border-amber-200">
                <div className="w-full sm:w-32 flex-shrink-0">
                    <div className="aspect-[2/3] w-full relative overflow-hidden rounded-lg bg-gradient-to-br from-amber-100 to-amber-200">
                        {book.coverImage ? (
                            <Image
                                src={book.coverImage}
                                alt={book.title}
                                fill
                                className="object-cover"
                            />
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <BookOpen className="h-8 w-8 text-amber-400" />
                            </div>
                        )}
                    </div>
                </div>
                <div className="flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div>
                            <h3 className="font-serif font-semibold text-lg text-amber-900">
                                {book.title}
                            </h3>
                            <p className="text-amber-700">{book.author}</p>
                            <div className="flex items-center gap-2 mt-2">
                                <Badge className={getStatusColor(shelf.status)}>
                                    <StatusIcon className="h-3 w-3 mr-1" />
                                    {shelf.status.replace("_", " ")}
                                </Badge>
                                <Badge variant="outline" className="border-amber-300 text-amber-700">
                                    {book.genre?.name || "Fiction"}
                                </Badge>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="sm">
                                        Actions
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="border-amber-200">
                                    {Object.values(ReadingStatus).map((status) => (
                                        <DropdownMenuItem
                                            key={status}
                                            onClick={() => handleStatusChange(book._id, status)}
                                            className="text-amber-700 hover:text-amber-900 cursor-pointer"
                                        >
                                            Move to {status.replace("_", " ")}
                                        </DropdownMenuItem>
                                    ))}
                                    <Separator className="bg-amber-200" />
                                    <DropdownMenuItem
                                        onClick={() => {
                                            window.location.href = `/books/${book._id}`;
                                        }}
                                        className="text-amber-700 hover:text-amber-900 cursor-pointer"
                                    >
                                        View Details
                                    </DropdownMenuItem>
                                    {/* Review Button for READ books in list view */}
                                    {shelf.status === ReadingStatus.READ && (
                                        <>
                                            <Separator className="bg-amber-200" />
                                            <DropdownMenuItem
                                                onClick={() => handleOpenReview(book._id, book.title)}
                                                className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
                                            >
                                                <Star className="h-3 w-3 mr-2" />
                                                Write a Review
                                            </DropdownMenuItem>
                                        </>
                                    )}
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>

                    <div className="mt-4 space-y-3">
                        <p className="text-sm text-amber-600 line-clamp-2">
                            {book.description}
                        </p>

                        {shelf.status === ReadingStatus.CURRENTLY_READING && progress && (
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-amber-700">Progress</span>
                                    <span className="font-medium text-amber-800">
                                        {progress.percentage}%
                                    </span>
                                </div>
                                <Progress value={progress.percentage} className="h-2 [&>div]:bg-amber-500" />
                                <div className="text-xs text-amber-600">
                                    {progress.pagesRead} of {book.totalPages} pages read
                                </div>
                            </div>
                        )}

                        <div className="flex items-center justify-between text-sm text-amber-600">
                            <div className="flex items-center gap-4">
                                <span>{book.totalPages} pages</span>
                                <span>⭐ {book.averageRating?.toFixed(1) || "N/A"}</span>
                            </div>
                            {shelf.finishedAt && (
                                <span className="text-xs">
                                    Finished on {new Date(shelf.finishedAt).toLocaleDateString()}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Review Button for READ books in list view */}
                    {shelf.status === ReadingStatus.READ && (
                        <div className="mt-4 pt-3 border-t border-amber-200">
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleOpenReview(book._id, book.title)}
                                className="border-emerald-300 text-emerald-700 hover:bg-emerald-50"
                            >
                                <Star className="h-3 w-3 mr-1" />
                                Write a Review
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    if (loading) {
        return <LibrarySkeleton />;
    }

    return (
        <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
            <div className="container mx-auto px-4 py-8 space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-2">
                        <h1 className="text-4xl font-serif font-bold text-amber-900">
                            My Library
                        </h1>
                        <p className="text-amber-700">
                            Your personal collection of books and reading journey
                        </p>
                    </div>
                    <Button
                        onClick={() => setShowAddBookModal(true)}
                        className="bg-amber-700 hover:bg-amber-800 text-amber-50"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Books
                    </Button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card className="border-amber-200">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-amber-700">
                                Total Books
                            </CardTitle>
                            <BookOpen className="h-4 w-4 text-amber-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-amber-900">
                                {libraryStats.totalBooks}
                            </div>
                            <p className="text-xs text-amber-600 mt-1">
                                Across all shelves
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-amber-200">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-amber-700">
                                Currently Reading
                            </CardTitle>
                            <Clock className="h-4 w-4 text-amber-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-amber-900">
                                {libraryStats.currentlyReading}
                            </div>
                            <div className="flex items-center space-x-2 mt-1">
                                <div className="flex-1">
                                    <Progress
                                        value={libraryStats.currentlyReading ? (libraryStats.currentlyReading / libraryStats.totalBooks) * 100 : 0}
                                        className="h-1.5 [&>div]:bg-amber-500"
                                    />
                                </div>
                                <span className="text-xs text-amber-600">
                                    {libraryStats.currentlyReading} active
                                </span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-amber-200">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-amber-700">
                                Reading Streak
                            </CardTitle>
                            <TrendingUp className="h-4 w-4 text-amber-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-amber-900">
                                {libraryStats.currentStreak} days
                            </div>
                            <p className="text-xs text-emerald-600 mt-1">
                                Keep the streak going!
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-amber-200">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-amber-700">
                                Completion Rate
                            </CardTitle>
                            <Target className="h-4 w-4 text-amber-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-amber-900">
                                {libraryStats.completionRate}%
                            </div>
                            <p className="text-xs text-amber-600 mt-1">
                                {libraryStats.read} books finished
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Main Content */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        {/* Search */}
                        <Card className="border-amber-200">
                            <CardHeader>
                                <CardTitle className="text-lg text-amber-900">Search</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-amber-400" />
                                    <Input
                                        placeholder="Search books..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="pl-10 bg-amber-50 border-amber-200"
                                    />
                                    {searchQuery && (
                                        <button
                                            onClick={() => setSearchQuery("")}
                                            className="absolute right-3 top-1/2 transform -translate-y-1/2"
                                        >
                                            <X className="h-4 w-4 text-amber-500" />
                                        </button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Shelves */}
                        <Card className="border-amber-200">
                            <CardHeader>
                                <CardTitle className="text-lg text-amber-900">Your Shelves</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                {[ReadingStatus.WANT_TO_READ, ReadingStatus.CURRENTLY_READING, ReadingStatus.READ].map(
                                    (status) => {
                                        const Icon = getStatusIcon(status);
                                        const count = filterByStatus(status).length;
                                        return (
                                            <button
                                                key={status}
                                                onClick={() => setActiveTab(status)}
                                                className={`w-full flex items-center justify-between p-3 rounded-lg transition-colors ${activeTab === status
                                                    ? "bg-amber-100 text-amber-900"
                                                    : "hover:bg-amber-50 text-amber-700"
                                                    }`}
                                            >
                                                <div className="flex items-center space-x-3">
                                                    <Icon className="h-5 w-5" />
                                                    <span className="font-medium">
                                                        {status.replace("_", " ")}
                                                    </span>
                                                </div>
                                                <Badge className={getStatusColor(status)}>
                                                    {count}
                                                </Badge>
                                            </button>
                                        );
                                    }
                                )}
                            </CardContent>
                        </Card>

                        {/* Reading Goal */}
                        <Card className="border-amber-200">
                            <CardHeader>
                                <CardTitle className="text-lg text-amber-900">Reading Goal</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-amber-700">
                                            {libraryStats.read} of {libraryStats.readingGoal} books
                                        </span>
                                        <span className="font-medium text-emerald-700">
                                            {Math.round((libraryStats.read / libraryStats.readingGoal) * 100)}%
                                        </span>
                                    </div>
                                    <Progress
                                        value={(libraryStats.read / libraryStats.readingGoal) * 100}
                                        className="h-2 bg-amber-100 [&>div]:bg-emerald-500"
                                    />
                                </div>
                                <Button
                                    variant="outline"
                                    className="w-full border-amber-300 text-amber-700 hover:bg-amber-50"
                                >
                                    Update Goal
                                </Button>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Books Content */}
                    <div className="lg:col-span-3">
                        <Card className="border-amber-200">
                            <CardHeader>
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <CardTitle className="text-xl text-amber-900">
                                        {activeTab.replace("_", " ")}
                                        <span className="text-amber-600 font-normal ml-2">
                                            ({getFilteredBooks(activeTab).length} books)
                                        </span>
                                    </CardTitle>
                                    <div className="flex items-center space-x-2">
                                        {/* View Toggle */}
                                        <div className="flex items-center border border-amber-200 rounded-lg overflow-hidden">
                                            <button
                                                onClick={() => setViewMode("grid")}
                                                className={`p-2 ${viewMode === "grid" ? "bg-amber-100 text-amber-900" : "text-amber-600"}`}
                                            >
                                                <Grid3x3 className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => setViewMode("list")}
                                                className={`p-2 ${viewMode === "list" ? "bg-amber-100 text-amber-900" : "text-amber-600"}`}
                                            >
                                                <List className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {/* Books Grid/List */}
                                {getFilteredBooks(activeTab).length === 0 ? (
                                    <div className="text-center py-12">
                                        <BookOpen className="h-12 w-12 text-amber-300 mx-auto mb-4" />
                                        <h3 className="text-xl font-serif font-semibold text-amber-800 mb-2">
                                            {searchQuery
                                                ? "No books match your search"
                                                : `No books in ${activeTab.replace("_", " ").toLowerCase()}`}
                                        </h3>
                                        <p className="text-amber-600 mb-6">
                                            {searchQuery
                                                ? "Try adjusting your search terms"
                                                : "Start by adding books to this shelf"}
                                        </p>
                                        <Button
                                            onClick={() => setShowAddBookModal(true)}
                                            className="bg-amber-700 hover:bg-amber-800 text-amber-50"
                                        >
                                            <Plus className="mr-2 h-4 w-4" />
                                            Add Books
                                        </Button>
                                    </div>
                                ) : viewMode === "grid" ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {getFilteredBooks(activeTab).map((shelf) => (
                                            <BookCard key={shelf._id} shelf={shelf} />
                                        ))}
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {getFilteredBooks(activeTab).map((shelf) => (
                                            <ListViewBook key={shelf._id} shelf={shelf} />
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>

            {/* Add Book Modal */}
            <Dialog open={showAddBookModal} onOpenChange={setShowAddBookModal}>
                <DialogContent className="sm:max-w-lg border-amber-200">
                    <DialogHeader>
                        <DialogTitle className="text-amber-900">Add Books to Your Library</DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                        <p className="text-amber-600 mb-4">
                            Browse our collection to add books to your library shelves.
                        </p>
                        <Button
                            onClick={() => {
                                setShowAddBookModal(false);
                                window.location.href = "/browse";
                            }}
                            className="w-full bg-amber-700 hover:bg-amber-800 text-amber-50"
                        >
                            Browse Books
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Review Modal */}
            <ReviewModal
                bookId={reviewModalState.bookId}
                bookTitle={reviewModalState.bookTitle as string}
                open={reviewModalState.open}
                onOpenChange={(open: any) => setReviewModalState(prev => ({ ...prev, open }))}
                onReviewSubmitted={handleReviewSubmitted}
                userId={user?._id || ""}
            />
        </div>
    );
}

// Loading Skeleton
function LibrarySkeleton() {
    return (
        <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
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