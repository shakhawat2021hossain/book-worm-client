'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useActionState } from 'react';
import { toast } from 'sonner';
import {
    BookOpen,
    User,
    Tag,
    FileText,
    Hash,
    Globe,
    Calendar,
    ArrowRight,
    Link as LinkIcon,
    X
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Genre, BookFormData, bookSchema } from '@/types/book';
import { createBookAction } from '@/services/book/createBook';

type BookFormState = {
    success: boolean;
    message: string;
    errors: Record<string, string[]>;
    redirectTo?: string;
};

const initialState: BookFormState = {
    success: false,
    message: '',
    errors: {},
};

export default function CreateBookForm() {
    const router = useRouter();
    const [coverPreview, setCoverPreview] = useState<string>('');

    const form = useForm<BookFormData>({
        resolver: zodResolver(bookSchema),
        defaultValues: {
            title: '',
            author: '',
            genre: Genre.Biography,
            description: '',
            totalPages: 5,
            coverImage: '',
            language: '',
            publishedYear: new Date().getFullYear().toString(),
            isbn: ''
        }
    });

    // Ensure state is never undefined
    const [state = initialState, formAction, isPending] = useActionState(createBookAction, initialState);

    const handleCoverImageChange = (url: string) => setCoverPreview(url);

    useEffect(() => {
        console.log("state", state)
        if (state.success) {
            toast.success(state.message || 'Book created successfully!');
            if (state.redirectTo) {
                router.push(state.redirectTo);
            }
        } else if (state.message && !state.success) {
            toast.error(state.message);
        }
    }, [state, router]);

    return (
        <Form {...form}>
            <form action={formAction} className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Left Column */}
                    <div className="lg:col-span-2 space-y-6">

                        {/* Title */}
                        <FormField name="title" render={({field}) => (
                            <FormItem>
                                <FormLabel>Title *</FormLabel>
                                <FormControl>
                                    <div className="relative">
                                        <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input 
                                            {...field} 
                                            name="title" 
                                            placeholder="Enter book title" 
                                            className="pl-10" 
                                            disabled={isPending}
                                        />
                                    </div>
                                </FormControl>
                               <FormMessage>{state.errors?.title?.[0]}</FormMessage>
                                {/* <FormMessage>{state.errors?.name?.[0]}</FormMessage> */}
                            </FormItem>
                        )} />

                        {/* Author */}
                        <FormField name="author" render={({field}) => (
                            <FormItem>
                                <FormLabel>Author *</FormLabel>
                                <FormControl>
                                    <div className="relative">
                                        <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input {...field} name="author" placeholder="Enter author name" className="pl-10" disabled={isPending} />
                                    </div>
                                </FormControl>
                                <FormMessage>{state.errors?.author?.[0]}</FormMessage>
                            </FormItem>
                        )} />

                        
                        <FormField
  control={form.control}
  name="genre"
  render={({ field }) => (
    <FormItem>
      <FormLabel>Genre *</FormLabel>

      
      <Select
      {...field}
        value={field.value}         
        onValueChange={field.onChange}
      >
        <FormControl>
          <SelectTrigger>
            <SelectValue placeholder="Select genre" />
          </SelectTrigger>
        </FormControl>

        <SelectContent>
          {Object.values(Genre).map((g) => (
            <SelectItem key={g} value={g}>
              {g}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <FormMessage />


      <FormMessage />
    </FormItem>
  )}
/>


                        {/* Description */}
                        <FormField name="description" render={({field}) => (
                            <FormItem>
                                <FormLabel>Description *</FormLabel>
                                <FormControl>
                                    <div className="relative">
                                        <FileText className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                                        <Textarea 
                                        {...field} 
                                        name="description" 
                                        placeholder="Enter book description..." 
                                        className="pl-10 min-h-[120px]" 
                                        disabled={isPending} 
                                        />
                                    </div>
                                </FormControl>
                                <FormDescription>Minimum 10 characters. Describe the book's content and themes.</FormDescription>
                               <FormMessage>{state.errors?.description?.[0]}</FormMessage>
                            </FormItem>
                        )} />

                        {/* Details Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormField name="totalPages" render={({field}) => (
                                <FormItem>
                                    <FormLabel>Total Pages *</FormLabel>
                                    <FormControl>
                                        <Input {...field} type="number" name="totalPages" placeholder="300" disabled={isPending} />
                                    </FormControl>
                                    {/* {state.errors.totalPages && <FormMessage>{state.errors.totalPages[0]}</FormMessage>} */}
                                 <FormMessage>{state.errors?.totalPages?.[0]}</FormMessage>
                                </FormItem>
                            )} />

                            <FormField name="publishedYear" render={({field}) => (
                                <FormItem>
                                    <FormLabel>Published Year</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                            <Input {...field} type="string" name="publishedYear" placeholder="2023" className="pl-10" disabled={isPending} />
                                        </div>
                                    </FormControl>
                                    {/* {state.errors.publishedYear && <FormMessage>{state.errors.publishedYear[0]}</FormMessage>} */}
                                  <FormMessage>{state.errors?.publishedYear?.[0]}</FormMessage>
                                </FormItem>
                            )} />

                            <FormField name="isbn" render={({field}) => (
                                <FormItem>
                                    <FormLabel>ISBN</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                            <Input {...field} placeholder="978-3-16-148410-0" name="isbn" className="pl-10" disabled={isPending} />
                                        </div>
                                    </FormControl>
                                    {/* {state.errors.isbn && <FormMessage>{state.errors.isbn[0]}</FormMessage>} */}
                                    <FormMessage>{state.errors?.isbn?.[0]}</FormMessage>
                                </FormItem>
                            )} />
                        </div>

                        {/* Language */}
                        <FormField name="language" render={({field}) => (
                            <FormItem>
                                <FormLabel>Language *</FormLabel>
                                <FormControl>
                                    <div className="relative">
                                        <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input {...field} name="language" placeholder="English" className="pl-10" disabled={isPending} />
                                    </div>
                                </FormControl>
                                {/* {state.errors.language && <FormMessage>{state.errors.language[0]}</FormMessage>} */}
                               <FormMessage>{state.errors?.language?.[0]}</FormMessage>
                            </FormItem>
                        )} />

                    </div>

                    {/* Right Column */}
                    <div className="space-y-6">
                        {/* Cover Image */}
                        <FormField name="coverImage" render={({field}) => (
                            <FormItem>
                                <FormLabel>Cover Image URL</FormLabel>
                                <FormControl>
                                    <div className="relative">
                                        <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input {...field} name="coverImage" placeholder="https://example.com/book-cover.jpg" className="pl-10" disabled={isPending}
                                            onChange={e => handleCoverImageChange(e.target.value)} />
                                    </div>
                                </FormControl>
                                <FormDescription>Enter a valid image URL for the book cover</FormDescription>
                                {/* {state.errors.coverImage && <FormMessage>{state.errors.coverImage[0]}</FormMessage>} */}
                                <FormMessage>{state.errors?.coverImage?.[0]}</FormMessage>
                            </FormItem>
                        )} />

                        {/* Cover Preview */}
                        {coverPreview && (
                            <div className="space-y-2">
                                <FormLabel>Cover Preview</FormLabel>
                                <div className="relative aspect-[2/3] w-full max-w-xs overflow-hidden rounded-lg border border-gray-200">
                                    <img src={coverPreview} alt="Cover preview" className="w-full h-full object-cover"
                                        onError={() => {
                                            setCoverPreview('');
                                            toast.error('Failed to load image. Please check the URL.');
                                        }} />
                                </div>
                                <Button type="button" variant="outline" size="sm" onClick={() => setCoverPreview('')} className="w-full">
                                    <X className="mr-2 h-4 w-4" /> Clear Preview
                                </Button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Submit */}
                <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
                    <Button type="button" variant="outline" onClick={() => router.push('/admin/books')} disabled={isPending}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={isPending}>
                        {isPending ? (
                            <div className="flex items-center">
                                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                <span className="ml-2">Creating...</span>
                            </div>
                        ) : (
                            <>
                                Create Book <ArrowRight className="ml-2 h-4 w-4" />
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </Form>
    );
}




// 'use client';

// import { useState } from 'react';
// import { useRouter } from 'next/navigation';
// import { toast } from 'sonner';
// import {
//   BookOpen,
//   User,
//   FileText,
//   Hash,
//   Globe,
//   Calendar,
//   ArrowRight,
//   Link as LinkIcon,
//   X
// } from 'lucide-react';

// import { Input } from '@/components/ui/input';
// import { Textarea } from '@/components/ui/textarea';
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue
// } from '@/components/ui/select';
// import { Button } from '@/components/ui/button';
// import { Genre } from '@/types/book';
// import { createBook } from '@/services/book/createBook';

// export default function CreateBookForm() {
//   const router = useRouter();

//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [coverPreview, setCoverPreview] = useState('');

//   const [formData, setFormData] = useState({
//     title: '',
//     author: '',
//     genre: Genre.Fantasy,
//     description: '',
//     totalPages: 1,
//     coverImage: '',
//     language: 'English',
//     publishedYear: new Date().getFullYear(),
//     isbn: '',
//   });

//   const handleChange = (
//     e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
//   ) => {
//     setFormData(prev => ({
//       ...prev,
//       [e.target.name]: e.target.value,
//     }));
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();

//     if (!formData.title || !formData.author) {
//       toast.error('Title and Author are required');
//       return;
//     }

//     try {
//       setIsSubmitting(true);

//       await createBook(formData);

//       toast.success('Book created successfully!');
      
//     } catch (error: any) {
//       toast.error(error?.message || 'Failed to create book');
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   return (
//     <form onSubmit={handleSubmit} className="space-y-6">
//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

//         {/* Left Column */}
//         <div className="lg:col-span-2 space-y-6">

//           {/* Title */}
//           <div>
//             <label className="text-sm font-medium">Title *</label>
//             <div className="relative">
//               <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//               <Input
//                 name="title"
//                 value={formData.title}
//                 onChange={handleChange}
//                 className="pl-10"
//                 disabled={isSubmitting}
//               />
//             </div>
//           </div>

//           {/* Author */}
//           <div>
//             <label className="text-sm font-medium">Author *</label>
//             <div className="relative">
//               <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//               <Input
//                 name="author"
//                 value={formData.author}
//                 onChange={handleChange}
//                 className="pl-10"
//                 disabled={isSubmitting}
//               />
//             </div>
//           </div>

//           {/* Genre */}
//           <div>
//             <label className="text-sm font-medium">Genre *</label>
//             <Select
//               value={formData.genre}
//               onValueChange={value =>
//                 setFormData(prev => ({ ...prev, genre: value as Genre }))
//               }
//             >
//               <SelectTrigger>
//                 <SelectValue />
//               </SelectTrigger>
//               <SelectContent>
//                 {Object.values(Genre).map(g => (
//                   <SelectItem key={g} value={g}>
//                     {g}
//                   </SelectItem>
//                 ))}
//               </SelectContent>
//             </Select>
//           </div>

//           {/* Description */}
//           <div>
//             <label className="text-sm font-medium">Description *</label>
//             <div className="relative">
//               <FileText className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
//               <Textarea
//                 name="description"
//                 value={formData.description}
//                 onChange={handleChange}
//                 className="pl-10 min-h-[120px]"
//                 disabled={isSubmitting}
//               />
//             </div>
//           </div>

//           {/* Details */}
//           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//             <Input
//               type="number"
//               name="totalPages"
//               value={formData.totalPages}
//               onChange={handleChange}
//               disabled={isSubmitting}
//             />
//             <Input
//               type="number"
//               name="publishedYear"
//               value={formData.publishedYear}
//               onChange={handleChange}
//               disabled={isSubmitting}
//             />
//             <Input
//               name="isbn"
//               value={formData.isbn}
//               onChange={handleChange}
//               disabled={isSubmitting}
//             />
//           </div>

//           {/* Language */}
//           <div>
//             <label className="text-sm font-medium">Language *</label>
//             <Input
//               name="language"
//               value={formData.language}
//               onChange={handleChange}
//               disabled={isSubmitting}
//             />
//           </div>
//         </div>

//         {/* Right Column */}
//         <div className="space-y-6">
//           <div>
//             <label className="text-sm font-medium">Cover Image URL</label>
//             <div className="relative">
//               <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
//               <Input
//                 name="coverImage"
//                 value={formData.coverImage}
//                 onChange={e => {
//                   handleChange(e);
//                   setCoverPreview(e.target.value);
//                 }}
//                 className="pl-10"
//                 disabled={isSubmitting}
//               />
//             </div>
//           </div>

//           {coverPreview && (
//             <div className="space-y-2">
//               <div className="relative aspect-[2/3] w-full max-w-xs overflow-hidden rounded-lg border">
//                 <img
//                   src={coverPreview}
//                   alt="Cover preview"
//                   className="h-full w-full object-cover"
//                   onError={() => {
//                     setCoverPreview('');
//                     toast.error('Invalid image URL');
//                   }}
//                 />
//               </div>
//               <Button
//                 type="button"
//                 variant="outline"
//                 size="sm"
//                 onClick={() => setCoverPreview('')}
//                 className="w-full"
//               >
//                 <X className="mr-2 h-4 w-4" />
//                 Clear Preview
//               </Button>
//             </div>
//           )}
//         </div>
//       </div>

//       {/* Submit */}
//       <div className="flex justify-end gap-3 pt-6 border-t">
//         <Button
//           type="button"
//           variant="outline"
//           onClick={() => router.push('/admin/books')}
//           disabled={isSubmitting}
//         >
//           Cancel
//         </Button>
//         <Button type="submit" disabled={isSubmitting}>
//           {isSubmitting ? (
//             <div className="flex items-center">
//               <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
//               <span className="ml-2">Creating...</span>
//             </div>
//           ) : (
//             <>
//               Create Book <ArrowRight className="ml-2 h-4 w-4" />
//             </>
//           )}
//         </Button>
//       </div>
//     </form>
//   );
// }
