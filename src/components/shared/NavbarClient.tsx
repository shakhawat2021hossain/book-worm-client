'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    BookOpen,
    Compass,
    Library,
    Youtube,
    User,
    LogOut,
    Menu,
    X,
    Search,
    Bookmark,
    TrendingUp,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { IUser, Role } from '@/types/user';
import { deleteCookie } from '@/lib/handleToken';

const navLinks = [
    { href: '/browse', label: 'Browse Books', icon: Compass },
    { href: '/library', label: 'My Library', icon: Library },
    { href: '/tutorials', label: 'Tutorials', icon: Youtube },
];

const adminRoutes = [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/dashboard/user-management', label: 'User Management' },
    { href: '/dashboard/reviews', label: 'Reviews' },
    { href: '/dashboard/tutorial', label: 'Tutorial' },
    { href: '/dashboard/genre', label: 'Genre' },
];

export default function NavbarClient({
    accessToken,
    user,
}: {
    accessToken: string | undefined;
    user: IUser | null;
}) {
    // 🔒 HARD UI GUARD
    if (!accessToken || !user) return null;
    console.log(accessToken)

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    const pathname = usePathname();
    const router = useRouter();

    useEffect(() => {
        const handleScroll = () => setScrolled(window.scrollY > 10);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleLogout = async () => {
        try {
            await deleteCookie('accessToken');
            router.push('/login');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    const getUserInitials = () => {
        if (!user.name) return 'U';
        return user.name
            .split(' ')
            .map(n => n[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();
    };

    const readingStats = {
        readingGoal: user.readingGoal || 0,
        currentStreak: 7, // backend later
        booksRead: user.shelves?.filter(s => s.status === 'READ').length || 0,
    };

    return (
        <header
            className={`sticky top-0 z-50 w-full transition-all duration-300 ${scrolled
                    ? 'bg-amber-50/95 backdrop-blur-md shadow-lg border-b border-amber-200'
                    : 'bg-amber-50 border-b border-amber-200'
                }`}
        >
            <div className="container mx-auto px-4">
                <div className="flex h-16 items-center justify-between">
                    {/* Logo */}
                    <Link href="/" className="text-2xl font-serif font-bold text-amber-900">
                        BookWorm
                    </Link>

                    {/* Desktop Nav */}
                    <nav className="hidden md:flex items-center space-x-1">
                        {navLinks.map(link => {
                            const Icon = link.icon;
                            const isActive = pathname === link.href;
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition ${isActive
                                            ? 'bg-amber-100 text-amber-900'
                                            : 'text-amber-700 hover:bg-amber-100/50'
                                        }`}
                                >
                                    <Icon className="h-4 w-4" />
                                    <span>{link.label}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Actions */}
                    <div className="flex items-center space-x-3">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="lg:hidden"
                            onClick={() => router.push('/browse')}
                        >
                            <Search className="h-5 w-5" />
                        </Button>

                        {/* User Menu */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="h-10 w-10 rounded-full border-2">
                                    <Avatar>
                                        <AvatarImage src={user.photo} />
                                        <AvatarFallback>{getUserInitials()}</AvatarFallback>
                                    </Avatar>
                                </Button>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent className="w-64" align="end">
                                {/* User Info */}
                                <div className="p-4 flex items-center space-x-3">
                                    <Avatar className="h-12 w-12">
                                        <AvatarImage src={user.photo} />
                                        <AvatarFallback>{getUserInitials()}</AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-medium">{user.name}</p>
                                        <p className="text-sm text-muted-foreground">{user.email}</p>
                                    </div>
                                </div>

                                <DropdownMenuSeparator />

                                {/* USER STATS */}
                                {user.role === Role.USER && (
                                    <div className="p-3 grid grid-cols-3 text-center">
                                        <div>
                                            <BookOpen className="mx-auto h-4 w-4" />
                                            <p className="font-bold">{readingStats.booksRead}</p>
                                            <p className="text-xs">Read</p>
                                        </div>
                                        <div>
                                            <TrendingUp className="mx-auto h-4 w-4" />
                                            <p className="font-bold">{readingStats.currentStreak}</p>
                                            <p className="text-xs">Streak</p>
                                        </div>
                                        <div>
                                            <Bookmark className="mx-auto h-4 w-4" />
                                            <p className="font-bold">{readingStats.readingGoal}</p>
                                            <p className="text-xs">Goal</p>
                                        </div>
                                    </div>
                                )}

                                {/* ADMIN ROUTES */}
                                {user.role === Role.ADMIN && (
                                    <div className="p-3">
                                        {adminRoutes.map(route => (
                                            <div key={route.href}>
                                                <DropdownMenuItem asChild>
                                                    <Link href={route.href}>{route.label}</Link>
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <DropdownMenuItem asChild>
                                    <Link href="/profile">
                                        <User className="mr-2 h-4 w-4" />
                                        Profile Settings
                                    </Link>
                                </DropdownMenuItem>

                                <DropdownMenuItem
                                    onClick={handleLogout}
                                    className="text-red-600 cursor-pointer"
                                >
                                    <LogOut className="mr-2 h-4 w-4" />
                                    Log out
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <Button
                            variant="ghost"
                            size="icon"
                            className="md:hidden"
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                        >
                            {isMenuOpen ? <X /> : <Menu />}
                        </Button>
                    </div>
                </div>

                {/* Mobile Nav */}
                {isMenuOpen && (
                    <div className="md:hidden pb-4">
                        {navLinks.map(link => {
                            const Icon = link.icon;
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setIsMenuOpen(false)}
                                    className="flex items-center space-x-3 px-4 py-3"
                                >
                                    <Icon className="h-5 w-5" />
                                    <span>{link.label}</span>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </header>
    );
}
