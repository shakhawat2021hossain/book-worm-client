import BooksTable from '@/components/modules/admin/BooksTable'
import { Button } from '@/components/ui/button'
import { browseBooks } from '@/services/book/getBook'
import { IBook } from '@/types/book'
import { Plus } from 'lucide-react'
import Link from 'next/link'
export default async function BooksPage() {
  const booksData = await browseBooks() 

  return (
    <div className="space-y-6 mx-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manage Books</h1>
          <p className="text-gray-600">Add, edit, or remove books from the catalog</p>
        </div>
        <Link href="/admin/books/create">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add Book
          </Button>
        </Link>
      </div>

      <BooksTable books={booksData as IBook[]} />
    </div>
  )
}