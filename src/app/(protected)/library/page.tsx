// src/app/library/page.tsx
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";


import { IUser } from "@/types/user";
import { IUserBookShelf, ReadingStatus } from "@/types/shelf";
import { getUser } from "@/services/user/getUser";
import { updateProgress } from "@/services/book/updateProgress";

export default function LibraryPage() {
    const [user, setUser] = useState<IUser | null>(null);
    const [editingShelfId, setEditingShelfId] = useState<string | null>(null);
    const [pagesInput, setPagesInput] = useState<number>(0);

    useEffect(() => {
        async function loadUser() {
            const res = await getUser();
            setUser(res);
        }
        loadUser();

    }, []);

    const shelves = user?.shelves ?? [];

    const filterByStatus = (status: ReadingStatus) =>
        shelves.filter((s) => s.status === status && s.book);

    // Update progress locally and send to backend
    const handleSaveProgress = async (
        shelfId: string,
        bookId: string,
        totalPages: number
    ) => {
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
    };

    const BookCard = ({ shelf }: { shelf: IUserBookShelf }) => {
        if (!shelf.book) return null;
        const { book, progress } = shelf;

        return (
            <Card key={shelf._id} className="p-4 rounded-xl hover:shadow-lg transition">
                <div className="flex gap-4">
                    <Image
                        src={book.coverImage}
                        alt={book.title}
                        width={90}
                        height={130}
                        className="rounded-lg object-cover"
                    />
                    <div className="flex-1 flex flex-col justify-between">
                        <div>
                            <h3 className="font-semibold">{book.title}</h3>
                            <p className="text-sm text-muted-foreground">{book.author}</p>
                            <Badge variant="outline" className="mt-1">
                                {shelf.status.replaceAll("_", " ")}
                            </Badge>

                            {progress && (
                                <div className="mt-2 space-y-1">
                                    <Progress value={progress.percentage} />
                                    <p className="text-xs text-muted-foreground">
                                        {progress.pagesRead}/{book.totalPages} pages ({progress.percentage}%)
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Update progress UI */}
                        {shelf.status === ReadingStatus.CURRENTLY_READING && progress && (
                            <div className="mt-4">
                                {editingShelfId === shelf._id ? (
                                    <div className="flex gap-2 items-center">
                                        <Input
                                            type="number"
                                            min={0}
                                            max={book.totalPages}
                                            value={pagesInput}
                                            onChange={(e) => setPagesInput(Number(e.target.value))}
                                            placeholder="Pages read"
                                            className="w-24"
                                        />
                                        <Button
                                            size="sm"
                                            onClick={() => handleSaveProgress(shelf._id, book._id, book.totalPages)}
                                        >
                                            Save
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => setEditingShelfId(null)}
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                ) : (
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        onClick={() => {
                                            setEditingShelfId(shelf._id);
                                            setPagesInput(progress.pagesRead);
                                        }}
                                    >
                                        Update Progress
                                    </Button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </Card>
        );
    };

    return (
        <div className="container mx-auto py-10 space-y-8">
            <h1 className="text-4xl font-bold">📚 My Library</h1>

            <Tabs defaultValue={ReadingStatus.CURRENTLY_READING}>
                <TabsList className="mb-6">
                    <TabsTrigger value={ReadingStatus.WANT_TO_READ}>
                        Want to Read ({filterByStatus(ReadingStatus.WANT_TO_READ).length})
                    </TabsTrigger>
                    <TabsTrigger value={ReadingStatus.CURRENTLY_READING}>
                        Reading ({filterByStatus(ReadingStatus.CURRENTLY_READING).length})
                    </TabsTrigger>
                    <TabsTrigger value={ReadingStatus.READ}>
                        Read ({filterByStatus(ReadingStatus.READ).length})
                    </TabsTrigger>
                </TabsList>

                {[ReadingStatus.WANT_TO_READ, ReadingStatus.CURRENTLY_READING, ReadingStatus.READ].map(
                    (status) => (
                        <TabsContent key={status} value={status}>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {filterByStatus(status).map((shelf) => (
                                    <BookCard key={shelf._id} shelf={shelf} />
                                ))}
                            </div>
                        </TabsContent>
                    )
                )}
            </Tabs>
        </div>
    );
}
