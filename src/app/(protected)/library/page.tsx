// src/app/library/page.tsx
"use client";

import { useEffect, useState } from "react";
import {
    Bookmark,
    BookOpen,
    CheckCircle,
    Clock,
    Grid3x3,
    List,
    Plus,
    Search,
    TrendingUp,
    X,
    Calendar,
    Star,
    Target,
    Library as LibraryIcon,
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
import { IUser } from "@/types/user";
import { IUserBookShelf, ReadingStatus } from "@/types/shelf";
import { getUser } from "@/services/user/getUser";
import { updateProgress } from "@/services/book/updateProgress";
import { addToShelf } from "@/services/book/addToShelf";
import ReviewModal from "@/components/modules/review/ReviewModal";
import LibrarySkeleton from "@/components/modules/book/LibrarySkeleton";
import { useRouter } from "next/navigation";
import BookCard from "@/components/modules/library/BookCard";

export default function LibraryPage() {
    const router = useRouter();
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

    const handleSaveProgress = async (
        shelfId: string,
        bookId: string,
        totalPages: number
    ) => {
        const shelf = shelves.find(s => s._id === shelfId);
        if (!shelf?.progress) return;

        const newPagesRead = Math.min(
            shelf.progress.pagesRead + pagesInput,
            totalPages
        );

        try {
            await updateProgress({
                bookId,
                pagesRead: newPagesRead, // ✅ total pages read
            });

            setUser((prev) => {
                if (!prev) return prev;
                return {
                    ...prev,
                    shelves: prev.shelves?.map((s) =>
                        s._id === shelfId
                            ? {
                                ...s,
                                progress: {
                                    pagesRead: newPagesRead,
                                    percentage: Math.round((newPagesRead / totalPages) * 100),
                                    lastUpdated: new Date(),
                                },
                            }
                            : s
                    ),
                };
            });

            setEditingShelfId(null);
            setPagesInput(0);
        } catch (error) {
            console.error("Failed to update progress:", error);
        }
    };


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

    const handleOpenReview = (bookId: string, bookTitle: string) => {
        setReviewModalState({
            open: true,
            bookId,
            bookTitle,
        });
    };

    const handleReviewSubmitted = () => {
        console.log("Review submitted successfully");
    };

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
        currentStreak: 7,
    };

    const getStatusColor = (status: ReadingStatus) => {
        switch (status) {
            case ReadingStatus.WANT_TO_READ:
                return "bg-blue-100 text-blue-800 border-blue-200";
            case ReadingStatus.CURRENTLY_READING:
                return "bg-amber-100 text-amber-800 border-amber-200";
            case ReadingStatus.READ:
                return "bg-green-100 text-green-800 border-green-200";
            default:
                return "bg-gray-100 text-gray-800";
        }
    };

    const getStatusIcon = (status: ReadingStatus) => {
        switch (status) {
            case ReadingStatus.WANT_TO_READ:
                return Bookmark;
            case ReadingStatus.CURRENTLY_READING:
                return BookOpen;
            case ReadingStatus.READ:
                return CheckCircle;
            default:
                return BookOpen;
        }
    };

    // List View Book Item (remains in page.tsx since it's only used here)
    const ListViewBook = ({ shelf }: { shelf: IUserBookShelf }) => {
        if (!shelf.book) return null;
        const { book, progress } = shelf;
        const StatusIcon = getStatusIcon(shelf.status);

        return (
            <div className="flex flex-col sm:flex-row gap-4 p-4 bg-white rounded-xl border border-gray-200 hover:border-blue-300 transition-colors">
                <div className="w-full sm:w-32 shrink-0">
                    <div className="aspect-2/3s w-full relative overflow-hidden rounded-lg bg-linear-to-br from-blue-50 to-gray-100">
                        {book.coverImage ? (
                            <img
                                src={book.coverImage}
                                alt={book.title}
                                className="object-cover w-full h-full"
                            />
                        ) : (
                            <div className="absolute inset-0 flex items-center justify-center">
                                <BookOpen className="h-8 w-8 text-blue-400" />
                            </div>
                        )}
                    </div>
                </div>
                <div className="flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                        <div>
                            <h3 className="font-semibold text-lg text-gray-900">
                                {book.title}
                            </h3>
                            <p className="text-gray-700">{book.author}</p>
                            <div className="flex items-center gap-2 mt-2">
                                <Badge className={getStatusColor(shelf.status)}>
                                    <StatusIcon className="h-3 w-3 mr-1" />
                                    {shelf.status.replace("_", " ")}
                                </Badge>
                                <Badge variant="outline" className="border-gray-300 text-gray-700">
                                    {book.genre || "Fiction"}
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
                                <DropdownMenuContent align="end" className="border-gray-200">
                                    {Object.values(ReadingStatus).map((status) => (
                                        <DropdownMenuItem
                                            key={status}
                                            onClick={() => handleStatusChange(book._id, status)}
                                            className="text-gray-700 hover:text-gray-900 cursor-pointer"
                                        >
                                            Move to {status.replace("_", " ")}
                                        </DropdownMenuItem>
                                    ))}
                                    <Separator className="bg-gray-200" />
                                    <DropdownMenuItem
                                        onClick={() => {
                                            window.location.href = `/browse/${book._id}`;
                                        }}
                                        className="text-gray-700 hover:text-gray-900 cursor-pointer"
                                    >
                                        View Details
                                    </DropdownMenuItem>
                                    {shelf.status === ReadingStatus.READ && (
                                        <>
                                            <Separator className="bg-gray-200" />
                                            <DropdownMenuItem
                                                onClick={() => handleOpenReview(book._id, book.title)}
                                                className="text-green-700 hover:text-green-900 cursor-pointer"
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
                        <p className="text-sm text-gray-600 line-clamp-2">
                            {book.description}
                        </p>

                        {shelf.status === ReadingStatus.CURRENTLY_READING && progress && (
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-700">Progress</span>
                                    <span className="font-medium text-gray-800">
                                        {progress.percentage}%
                                    </span>
                                </div>
                                <Progress value={progress.percentage} className="h-2 [&>div]:bg-blue-600" />
                                <div className="text-xs text-gray-600">
                                    {progress.pagesRead} of {book.totalPages} pages read
                                </div>
                            </div>
                        )}

                        <div className="flex items-center justify-between text-sm text-gray-600">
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

                    {shelf.status === ReadingStatus.READ && (
                        <div className="mt-4 pt-3 border-t border-gray-200">
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleOpenReview(book._id, book.title)}
                                className="border-green-300 text-green-700 hover:bg-green-50"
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
        <div className="min-h-screen bg-gray-50">
            <div className="container mx-auto px-4 py-8 space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-2">
                        <h1 className="text-4xl font-bold text-gray-900">
                            My Library
                        </h1>
                        <p className="text-gray-600">
                            Your personal collection of books and reading journey
                        </p>
                    </div>
                    <Button
                        onClick={() => router.push('/browse')}
                        className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                        <Plus className="mr-2 h-4 w-4" />
                        Add Books
                    </Button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <Card className="border-gray-200 bg-white">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-gray-700">
                                Total Books
                            </CardTitle>
                            <LibraryIcon className="h-4 w-4 text-blue-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-gray-900">
                                {libraryStats.totalBooks}
                            </div>
                            <p className="text-xs text-gray-600 mt-1">
                                Across all shelves
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-gray-200 bg-white">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-gray-700">
                                Currently Reading
                            </CardTitle>
                            <Clock className="h-4 w-4 text-blue-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-gray-900">
                                {libraryStats.currentlyReading}
                            </div>
                            <div className="flex items-center space-x-2 mt-1">
                                <div className="flex-1">
                                    <Progress
                                        value={libraryStats.currentlyReading ? (libraryStats.currentlyReading / libraryStats.totalBooks) * 100 : 0}
                                        className="h-1.5 [&>div]:bg-blue-600"
                                    />
                                </div>
                                <span className="text-xs text-gray-600">
                                    {libraryStats.currentlyReading} active
                                </span>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-gray-200 bg-white">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-gray-700">
                                Reading Streak
                            </CardTitle>
                            <TrendingUp className="h-4 w-4 text-green-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-gray-900">
                                {libraryStats.currentStreak} days
                            </div>
                            <p className="text-xs text-green-600 mt-1">
                                Keep the streak going!
                            </p>
                        </CardContent>
                    </Card>

                    <Card className="border-gray-200 bg-white">
                        <CardHeader className="flex flex-row items-center justify-between pb-2">
                            <CardTitle className="text-sm font-medium text-gray-700">
                                Completion Rate
                            </CardTitle>
                            <Target className="h-4 w-4 text-blue-500" />
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-gray-900">
                                {libraryStats.completionRate}%
                            </div>
                            <p className="text-xs text-gray-600 mt-1">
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
                        <Card className="border-gray-200 bg-white">
                            <CardHeader>
                                <CardTitle className="text-lg text-gray-900">Search</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                    <Input
                                        placeholder="Search books..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="pl-10 bg-gray-50 border-gray-200"
                                    />
                                    {searchQuery && (
                                        <button
                                            onClick={() => setSearchQuery("")}
                                            className="absolute right-3 top-1/2 transform -translate-y-1/2"
                                        >
                                            <X className="h-4 w-4 text-gray-500" />
                                        </button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Shelves */}
                        <Card className="border-gray-200 bg-white">
                            <CardHeader>
                                <CardTitle className="text-lg text-gray-900">Your Shelves</CardTitle>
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
                                                    ? "bg-blue-50 text-blue-700 border border-blue-200"
                                                    : "hover:bg-gray-50 text-gray-700"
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
                    </div>

                    {/* Books Content */}
                    <div className="lg:col-span-3">
                        <Card className="border-gray-200 bg-white">
                            <CardHeader>
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    <CardTitle className="text-xl text-gray-900">
                                        {activeTab.replace("_", " ")}
                                        <span className="text-gray-600 font-normal ml-2">
                                            ({getFilteredBooks(activeTab).length} books)
                                        </span>
                                    </CardTitle>
                                    <div className="flex items-center space-x-2">
                                        <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden bg-gray-50">
                                            <button
                                                onClick={() => setViewMode("grid")}
                                                className={`p-2 ${viewMode === "grid" ? "bg-white text-blue-700 border border-blue-300" : "text-gray-600 hover:text-gray-900"}`}
                                            >
                                                <Grid3x3 className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => setViewMode("list")}
                                                className={`p-2 ${viewMode === "list" ? "bg-white text-blue-700 border border-blue-300" : "text-gray-600 hover:text-gray-900"}`}
                                            >
                                                <List className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {getFilteredBooks(activeTab).length === 0 ? (
                                    <div className="text-center py-12">
                                        <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                                        <h3 className="text-xl font-semibold text-gray-800 mb-2">
                                            {searchQuery
                                                ? "No books match your search"
                                                : `No books in ${activeTab.replace("_", " ").toLowerCase()}`}
                                        </h3>
                                        <p className="text-gray-600 mb-6">
                                            {searchQuery
                                                ? "Try adjusting your search terms"
                                                : "Start by adding books to this shelf"}
                                        </p>
                                        <Button
                                            onClick={() => setShowAddBookModal(true)}
                                            className="bg-blue-600 hover:bg-blue-700 text-white"
                                        >
                                            <Plus className="mr-2 h-4 w-4" />
                                            Add Books
                                        </Button>
                                    </div>
                                ) : viewMode === "grid" ? (
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {getFilteredBooks(activeTab).map((shelf) => (
                                            <BookCard
                                                key={shelf._id}
                                                shelf={shelf}
                                                editingShelfId={editingShelfId}
                                                pagesInput={pagesInput}
                                                getStatusColor={getStatusColor}
                                                getStatusIcon={getStatusIcon}
                                                handleStatusChange={handleStatusChange}
                                                handleSaveProgress={handleSaveProgress}
                                                handleOpenReview={handleOpenReview}
                                                setEditingShelfId={setEditingShelfId}
                                                setPagesInput={setPagesInput}
                                            />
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