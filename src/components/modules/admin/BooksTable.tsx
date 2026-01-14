'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { MoreHorizontal, Edit, Trash2, Eye, EyeOff, Plus } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { IBook } from '@/types/book'
import ConfirmDialog from '@/components/ui/ConfirmDialog'

interface BooksTableProps {
    books: IBook[]
}

export default function BooksTable({ books }: BooksTableProps) {
    const router = useRouter()
    const [bookToDelete, setBookToDelete] = useState<IBook | null>(null)
    const [updatingStatus, setUpdatingStatus] = useState<string | null>(null)

    const handleDelete = async (bookId: string) => {
        try {
            // await deleteBook(bookId)
            toast('Book deleted successfully.')
            router.refresh()
        } catch (error) {
            toast('Failed to delete book. Please try again.')
        } finally {
            setBookToDelete(null)
        }
    }

    const toggleStatus = async (bookId: string, currentStatus: string) => {
        setUpdatingStatus(bookId)
        try {
            const newStatus = currentStatus === 'published' ? 'hidden' : 'published'
            // await updateBookStatus(bookId, newStatus)
            toast(`Book ${newStatus} successfully.`)
            router.refresh()
        } catch (error) {
            toast('Failed to update book status.')
        } finally {
            setUpdatingStatus(null)
        }
    }

    return (
        <>
            <div className="rounded-md border max-w-7xl mx-auto">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-20">Cover</TableHead>
                            <TableHead>Title</TableHead>
                            <TableHead>Author</TableHead>
                            <TableHead>Genre</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead className="w-25">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {books.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-12">
                                    <div className="flex flex-col items-center justify-center">
                                        <div className="rounded-full bg-gray-100 p-4 mb-4">
                                            <EyeOff className="h-8 w-8 text-gray-400" />
                                        </div>
                                        <h3 className="text-lg font-medium text-gray-900 mb-2">No books found</h3>
                                        <p className="text-gray-500 mb-4">Get started by adding your first book</p>
                                        <Link href="/admin/books/create">
                                            <Button>
                                                <Plus className="mr-2 h-4 w-4" />
                                                Add Book
                                            </Button>
                                        </Link>
                                    </div>
                                </TableCell>
                            </TableRow>
                        ) : (
                            books.map((book) => (
                                <TableRow key={book._id}>
                                    <TableCell>
                                        <div className="relative h-12 w-12 overflow-hidden rounded">
                                            <Image
                                                src={book.coverImage || '/book-placeholder.png'}
                                                alt={book.title}
                                                width={48}
                                                height={48}
                                                className="object-cover"
                                            />
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-medium">
                                        <div>
                                            <div>{book.title}</div>
                                            <div className="text-xs text-gray-500 mt-1">
                                                {book.totalPages} pages • {book.language}
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>{book.author}</TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className="font-normal">
                                            {book.genre.name}
                                        </Badge>
                                    </TableCell>
                                    {/* <TableCell>
                                        <Badge
                                            variant={book.status === 'published' ? 'default' : 'secondary'}
                                            className="cursor-pointer min-w-[100px] justify-center"
                                            onClick={() => toggleStatus(book._id, book.status || 'published')}
                                        >
                                            {updatingStatus === book._id ? (
                                                'Updating...'
                                            ) : book.status === 'published' ? (
                                                <>
                                                    <Eye className="mr-1 h-3 w-3" />
                                                    Published
                                                </>
                                            ) : (
                                                <>
                                                    <EyeOff className="mr-1 h-3 w-3" />
                                                    Hidden
                                                </>
                                            )}
                                        </Badge>
                                    </TableCell> */}
                                    <TableCell>
                                        <div className="flex items-center justify-end gap-2">
                                            <Link href={`/admin/books/${book._id}/edit`}>
                                                <Button size="sm" variant="ghost" className="h-8 w-8 p-0">
                                                    <Edit className="h-4 w-4" />
                                                    <span className="sr-only">Edit</span>
                                                </Button>
                                            </Link>
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                                                onClick={() => setBookToDelete(book)}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                                <span className="sr-only">Delete</span>
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <ConfirmDialog
                open={!!bookToDelete}
                onOpenChange={() => setBookToDelete(null)}
                title="Delete Book"
                description={`Are you sure you want to delete "${bookToDelete?.title}"? This action cannot be undone.`}
                confirmText="Delete"
                cancelText="Cancel"
                onConfirm={() => bookToDelete && handleDelete(bookToDelete._id)}
                variant="destructive"
            />
        </>
    )
}