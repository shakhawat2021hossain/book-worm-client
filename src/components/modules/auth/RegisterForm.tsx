'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useActionState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller } from 'react-hook-form';
import { toast } from 'sonner';
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, ImageIcon } from 'lucide-react';
import { RegisterFormData, registerSchema } from '@/types/auth';
import { registerAction } from '@/services/auth/register';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Role } from '@/types/user';

const IMGBB_API_KEY = 'YOUR_IMGBB_API_KEY'; // <-- replace with your key

const RegisterForm = () => {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    const form = useForm<RegisterFormData>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            name: '',
            email: '',
            password: '',
            role: Role.USER,
            photo: '',
        }
    });

    const [state, formAction, isPending] = useActionState(registerAction, {
        success: false,
        message: '',
        errors: {},
    });

    useEffect(() => {
        if (state.success) {
            toast.success(state.message || 'Registration successful!');
            if (state.redirectTo) {
                router.push(state.redirectTo);
            }
        } else if (state.message && !state.success) {
            toast.error(state.message);
        }
    }, [state, router]);



    // const imgUpload = async (image: File) => {
    //     try {
    //         setIsUploading(true);
    //         const formData = new FormData();
    //         formData.append('image', image);

    //         const res = await fetch(`https://api.imgbb.com/1/upload?key=37c60d712bf322e97597883e93903d85`, {
    //             method: 'POST',
    //             body: formData,
    //         });

    //         const { data, success } = await res.json();

    //         if (success && data.url) {
    //             form.setValue('photo', data.url);
    //             toast.success('Image uploaded!');
    //         } else {
    //             throw new Error('Upload failed');
    //         }
    //     } catch (err) {
    //         console.error(err);
    //         toast.error('Failed to upload image');
    //     } finally {
    //         setIsUploading(false);
    //     }
    // };



    return (
        <Form {...form}>
            <form action={formAction} className="space-y-4">

                <input type="hidden" {...form.register("photo")} />

                {/* Image Upload Field */}
                {/* <FormField
                    control={form.control}
                    name="photo"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Profile Image</FormLabel>
                            <FormControl>
                                <div className="flex items-center space-x-4">
                                    <label className="flex items-center cursor-pointer space-x-2 bg-gray-100 px-3 py-2 rounded-md hover:bg-gray-200 transition">
                                        <ImageIcon className="h-5 w-5 text-muted-foreground" />
                                        <span>{isUploading ? 'Uploading...' : 'Choose Image'}</span>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={(e) => {
                                                if (e.target.files && e.target.files[0]) {
                                                    imgUpload(e.target.files[0]);
                                                }
                                            }}
                                            disabled={isUploading || isPending}
                                        />
                                    </label>
                                    {field.value && (
                                        <img
                                            src={field.value}
                                            alt="Preview"
                                            className="h-12 w-12 rounded-full object-cover border border-gray-300"
                                        />
                                    )}
                                </div>
                            </FormControl>
                            <FormMessage>{state.errors?.photo?.[0]}</FormMessage>
                        </FormItem>
                    )}
                /> */}


                {/* Name Field */}
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Full Name</FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        placeholder="John Reader"
                                        className="pl-10"
                                        disabled={isPending}
                                        {...field}
                                    />
                                </div>
                            </FormControl>
                            <FormMessage>{state.errors?.name?.[0]}</FormMessage>
                        </FormItem>
                    )}
                />

                {/* Email Field */}
                <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        type="email"
                                        placeholder="reader@example.com"
                                        className="pl-10"
                                        disabled={isPending}
                                        {...field}
                                    />
                                </div>
                            </FormControl>
                            <FormMessage>{state.errors?.email?.[0]}</FormMessage>
                        </FormItem>
                    )}
                />

                {/* Password Field */}
                <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Password</FormLabel>
                            <FormControl>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <Input
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="••••••••"
                                        className="pl-10 pr-10"
                                        disabled={isPending}
                                        {...field}
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </Button>
                                </div>
                            </FormControl>
                            <FormMessage>{state.errors?.password?.[0]}</FormMessage>
                        </FormItem>
                    )}
                />

                {/* Submit Button */}
                <Button type="submit" className="w-full" disabled={isPending || isUploading}>
                    {isPending ? (
                        <div className="flex items-center">
                            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                            <span className="ml-2">Creating account...</span>
                        </div>
                    ) : (
                        <>
                            Create Account
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </>
                    )}
                </Button>
            </form>
        </Form>
    );
};

export default RegisterForm;
