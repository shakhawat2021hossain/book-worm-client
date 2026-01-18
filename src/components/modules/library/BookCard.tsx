// src/components/modules/library/BookCard.tsx
import Image from "next/image";
import {
    BookOpen,
    Bookmark,
    CheckCircle,
    Calendar,
    Star,
    Eye,
    Edit2,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IUserBookShelf, ReadingStatus } from "@/types/shelf";

interface BookCardProps {
    shelf: IUserBookShelf;
    editingShelfId: string | null;
    pagesInput: number;
    getStatusColor: (status: ReadingStatus) => string;
    getStatusIcon: (status: ReadingStatus) => React.ComponentType<{ className?: string }>;
    handleStatusChange: (bookId: string, newStatus: ReadingStatus) => Promise<void>;
    handleSaveProgress: (shelfId: string, bookId: string, totalPages: number) => Promise<void>;
    handleOpenReview: (bookId: string, bookTitle: string) => void;
    setEditingShelfId: (id: string | null) => void;
    setPagesInput: (pages: number) => void;
}

export default function BookCard({
    shelf,
    editingShelfId,
    pagesInput,
    getStatusColor,
    getStatusIcon,
    handleStatusChange,
    handleSaveProgress,
    handleOpenReview,
    setEditingShelfId,
    setPagesInput,
}: BookCardProps) {
    if (!shelf.book) return null;
    const { book, progress } = shelf;
    const StatusIcon = getStatusIcon(shelf.status);

    return (
        <Card className="group border-gray-200 hover:border-blue-300 hover:shadow-lg transition-all duration-300 overflow-hidden bg-white">
            {/* Book Cover with Overlay */}
            <div className="relative h-48 overflow-hidden bg-linear-to-br from-blue-50 to-gray-100">
                {book.coverImage ? (
                    <Image
                        src={book.coverImage}
                        alt={book.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <BookOpen className="h-16 w-16 text-blue-400 group-hover:scale-110 transition-transform duration-300" />
                    </div>
                )}

                {/* Status Badge */}
                <Badge className={`absolute top-3 left-3 ${getStatusColor(shelf.status)}`}>
                    <StatusIcon className="h-3 w-3 mr-1" />
                    {shelf.status.replace("_", " ")}
                </Badge>

                {/* Genre Tag */}
                <Badge variant="outline" className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-sm border-gray-300">
                    {book.genre || "Fiction"}
                </Badge>

                {/* Quick Actions Overlay */}
                <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute bottom-3 right-3 flex gap-2">
                        <Button
                            size="sm"
                            variant="secondary"
                            className="bg-white/90 backdrop-blur-sm hover:bg-white"
                            onClick={() => {
                                window.location.href = `/browse/${book._id}`;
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
                            <DropdownMenuContent align="end" className="border-gray-200">
                                <DropdownMenuLabel className="text-gray-900">
                                    Move to...
                                </DropdownMenuLabel>
                                {Object.values(ReadingStatus).map((status) => (
                                    <DropdownMenuItem
                                        key={status}
                                        onClick={() => handleStatusChange(book._id, status)}
                                        className="text-gray-700 hover:text-gray-900 cursor-pointer"
                                    >
                                        {status.replace("_", " ")}
                                    </DropdownMenuItem>
                                ))}
                                {shelf.status === ReadingStatus.READ && (
                                    <>
                                        <Separator className="my-1" />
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
            </div>

            <CardContent className="p-4">
                {/* Book Info */}
                <div className="space-y-2">
                    <h3 className="font-semibold text-lg text-gray-900 line-clamp-2">
                        {book.title}
                    </h3>
                    <div className="flex items-center text-gray-600">
                        <span className="text-sm truncate">{book.author}</span>
                    </div>
                </div>

                {/* Book Details */}
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
                    <div className="flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                        <span className="text-sm font-medium text-gray-800">
                            {book.averageRating?.toFixed(1) || "N/A"}
                        </span>
                    </div>
                    <div className="text-sm text-gray-600">
                        {book.totalPages} pages
                    </div>
                </div>

                {/* Progress Section */}
                {shelf.status === ReadingStatus.CURRENTLY_READING && progress && (
                    <div className="mt-4 space-y-3">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-700">Reading Progress</span>
                            <span className="font-medium text-gray-800">
                                {progress.percentage}%
                            </span>
                        </div>
                        <Progress value={progress.percentage} className="h-2 [&>div]:bg-blue-600" />
                        <div className="text-xs text-gray-600 text-center">
                            {progress.pagesRead} of {book.totalPages} pages
                        </div>

                        {/* Update Progress */}
                        {/* Update Progress */}
                        <div className="pt-2 space-y-2">
                            {editingShelfId === shelf._id ? (
                                <>
                                    <label className="text-xs text-gray-600">
                                        Pages read today
                                    </label>

                                    <div className="flex gap-2 items-center">
                                        <Input
                                            type="number"
                                            min={1}
                                            max={book.totalPages - progress.pagesRead}
                                            value={pagesInput}
                                            onChange={(e) => setPagesInput(Number(e.target.value))}
                                            placeholder="e.g. 10"
                                            className="flex-1 bg-gray-50 border-gray-200"
                                        />

                                        <Button
                                            size="sm"
                                            disabled={pagesInput <= 0}
                                            onClick={() =>
                                                handleSaveProgress(
                                                    shelf._id,
                                                    book._id,
                                                    book.totalPages
                                                )
                                            }
                                            className="bg-blue-600 hover:bg-blue-700 text-white"
                                        >
                                            Add
                                        </Button>

                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => {
                                                setEditingShelfId(null);
                                                setPagesInput(0);
                                            }}
                                        >
                                            Cancel
                                        </Button>
                                    </div>

                                    <p className="text-xs text-gray-500">
                                        Total read: {progress.pagesRead} / {book.totalPages}
                                    </p>
                                </>
                            ) : (
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setEditingShelfId(shelf._id)}
                                    className="w-full"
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
                            <div className="flex items-center text-xs text-gray-600">
                                <Calendar className="h-3 w-3 mr-1" />
                                Finished on {new Date(shelf.finishedAt).toLocaleDateString()}
                            </div>
                        )}

                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleOpenReview(book._id, book.title)}
                            className="w-full border-green-300 text-green-700 hover:bg-green-50"
                        >
                            <Star className="h-3 w-3 mr-1" />
                            Write a Review
                        </Button>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}