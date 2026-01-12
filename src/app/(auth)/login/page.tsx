import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import LoginForm from '@/components/modules/auth/LoginForm';

export default function LoginPage() {


    return (
        <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-primary/10 via-background to-secondary/10 p-4">
            <div className="w-full max-w-md">
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center gap-2 mb-4">
                        <BookOpen className="h-8 w-8 text-primary" />
                        <h1 className="text-3xl font-serif font-bold text-foreground">BookWorm</h1>
                    </div>
                    <p className="text-muted-foreground">Your personal library companion</p>
                </div>

                <Card className="border-border shadow-lg">
                    <CardHeader className="space-y-1">
                        <CardTitle className="text-2xl font-serif text-center">Welcome back</CardTitle>
                        <CardDescription className="text-center">
                            Enter your credentials to access your library
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <LoginForm />

                        <div className="mt-6 text-center text-sm">
                            <span className="text-muted-foreground">Don&apos;t have an account? </span>
                            <Link
                                href="/register"
                                className="font-medium text-primary hover:underline"
                            >
                                Sign up
                            </Link>
                        </div>
                    </CardContent>
                </Card>

                <p className="mt-8 text-center text-xs text-muted-foreground">
                    By continuing, you agree to our Terms of Service and Privacy Policy.
                </p>
            </div>
        </div>
    );
}