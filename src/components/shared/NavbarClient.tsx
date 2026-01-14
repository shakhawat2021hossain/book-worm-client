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
    LayoutDashboard,
    Users,
    MessageSquare,
    Tag,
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
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/books', label: 'Books', icon: BookOpen },
    { href: '/admin/genres', label: 'Genres', icon: Tag },
    { href: '/admin/users', label: 'Users', icon: Users },
    { href: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
    { href: '/admin/tutorials', label: 'Tutorials', icon: Youtube },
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
                ? 'bg-white/95 backdrop-blur-md shadow-lg border-b border-gray-200'
                : 'bg-white border-b border-gray-200'
                }`}
        >
            <div className="container mx-auto px-4">
                <div className="flex h-16 items-center justify-between">
                    {/* Logo */}
                    <Link href="/" className="text-2xl font-bold text-gray-900">
                        BookWorm<span className="text-blue-600">.</span>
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
                                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                                        }`}
                                >
                                    <Icon className="h-4 w-4" />
                                    <span className="text-sm font-medium">{link.label}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Actions */}
                    <div className="flex items-center space-x-3">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="lg:hidden text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                            onClick={() => router.push('/browse')}
                        >
                            <Search className="h-5 w-5" />
                        </Button>

                        {/* User Menu */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    className="h-10 w-10 rounded-full border-2 border-gray-200 hover:border-blue-200 hover:bg-blue-50 transition"
                                >
                                    <Avatar>
                                        <AvatarImage src={user.photo} />
                                        <AvatarFallback className="bg-blue-100 text-blue-700">
                                            {getUserInitials()}
                                        </AvatarFallback>
                                    </Avatar>
                                </Button>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent className="w-72 border-gray-200 shadow-lg" align="end">
                                {/* User Info */}
                                <div className="p-4 flex items-center space-x-3 border-b border-gray-100">
                                    <Avatar className="h-12 w-12 border-2 border-blue-100">
                                        <AvatarImage src={user.photo} />
                                        <AvatarFallback className="bg-blue-100 text-blue-700">
                                            {getUserInitials()}
                                        </AvatarFallback>
                                    </Avatar>
                                    <div>
                                        <p className="font-semibold text-gray-900">{user.name}</p>
                                        <p className="text-sm text-gray-500">{user.email}</p>
                                        <span className={`inline-block mt-1 px-2 py-0.5 text-xs rounded-full ${user.role === Role.ADMIN ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                            {user.role}
                                        </span>
                                    </div>
                                </div>

                                {/* USER STATS */}
                                {user.role === Role.USER && (
                                    <div className="p-3 border-b border-gray-100">
                                        <div className="grid grid-cols-3 text-center">
                                            <div className="p-2">
                                                <div className="mx-auto w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center mb-1">
                                                    <BookOpen className="h-4 w-4 text-blue-600" />
                                                </div>
                                                <p className="font-bold text-gray-900">{readingStats.booksRead}</p>
                                                <p className="text-xs text-gray-500">Read</p>
                                            </div>
                                            <div className="p-2">
                                                <div className="mx-auto w-8 h-8 rounded-full bg-green-50 flex items-center justify-center mb-1">
                                                    <TrendingUp className="h-4 w-4 text-green-600" />
                                                </div>
                                                <p className="font-bold text-gray-900">{readingStats.currentStreak}</p>
                                                <p className="text-xs text-gray-500">Streak</p>
                                            </div>
                                            <div className="p-2">
                                                <div className="mx-auto w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center mb-1">
                                                    <Bookmark className="h-4 w-4 text-amber-600" />
                                                </div>
                                                <p className="font-bold text-gray-900">{readingStats.readingGoal}</p>
                                                <p className="text-xs text-gray-500">Goal</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* ADMIN ROUTES */}
                                {user.role === Role.ADMIN && (
                                    <div className="p-2 border-b border-gray-100">
                                        <div className="px-2 py-1 mb-2">
                                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Admin Panel</p>
                                        </div>
                                        {adminRoutes.map(route => {
                                            const Icon = route.icon;
                                            const isActive = pathname === route.href;
                                            return (
                                                <DropdownMenuItem key={route.href} asChild className={`${isActive ? 'bg-blue-50 text-blue-700' : ''}`}>
                                                    <Link href={route.href} className="flex items-center w-full">
                                                        <Icon className="mr-2 h-4 w-4" />
                                                        <span>{route.label}</span>
                                                        {isActive && (
                                                            <span className="ml-auto h-2 w-2 rounded-full bg-blue-600"></span>
                                                        )}
                                                    </Link>
                                                </DropdownMenuItem>
                                            );
                                        })}
                                    </div>
                                )}

                                <div className="p-1">
                                    <DropdownMenuItem asChild className="text-gray-700 hover:text-gray-900">
                                        <Link href="/profile" className="flex items-center">
                                            <User className="mr-2 h-4 w-4" />
                                            Profile Settings
                                        </Link>
                                    </DropdownMenuItem>

                                    <DropdownMenuSeparator />

                                    <DropdownMenuItem
                                        onClick={handleLogout}
                                        className="text-red-600 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                                    >
                                        <LogOut className="mr-2 h-4 w-4" />
                                        Log out
                                    </DropdownMenuItem>
                                </div>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        <Button
                            variant="ghost"
                            size="icon"
                            className="md:hidden text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                        >
                            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                        </Button>
                    </div>
                </div>

                {/* Mobile Nav */}
                {isMenuOpen && (
                    <div className="md:hidden pb-4 border-t border-gray-100 mt-2 pt-2">
                        {navLinks.map(link => {
                            const Icon = link.icon;
                            const isActive = pathname === link.href;
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={() => setIsMenuOpen(false)}
                                    className={`flex items-center space-x-3 px-4 py-3 rounded-lg ${isActive ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-gray-50'}`}
                                >
                                    <Icon className="h-5 w-5" />
                                    <span className="font-medium">{link.label}</span>
                                </Link>
                            );
                        })}
                    </div>
                )}
            </div>
        </header>
    );
}