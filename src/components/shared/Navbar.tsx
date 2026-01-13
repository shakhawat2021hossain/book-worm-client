// src/components/layouts/Navbar.tsx
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    BookOpen,
    Home,
    Compass,
    Library,
    Youtube,
    User,
    LogOut,
    Menu,
    X,
    Search,
    Bell,
    Bookmark,
    TrendingUp,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { getUser } from '@/services/user/getUser';
import { IUser, Role } from '@/types/user';
import { deleteCookie } from '@/lib/handleToken';

const navLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: Home },
    { href: '/browse', label: 'Browse Books', icon: Compass },
    { href: '/library', label: 'My Library', icon: Library },
    { href: '/tutorials', label: 'Tutorials', icon: Youtube },
];

export default function Navbar() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [notifications, setNotifications] = useState(3); // Mock notification count
    const [scrolled, setScrolled] = useState(false);
    const pathname = usePathname();
    const router = useRouter();
    const [user, setUser] = useState<IUser | null>(null)



    // Handle scroll effect
    useEffect(() => {
        async function loadUser() {
            const user = await getUser()
            setUser(user)
        }
        loadUser()
        const handleScroll = () => {
            setScrolled(window.scrollY > 10);
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Handle search
    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.push(`/browse?search=${encodeURIComponent(searchQuery)}`);
            setSearchQuery('');
            setIsMenuOpen(false);
        }
    };

    // Handle logout
    const handleLogout = async () => {
        try {
            await deleteCookie("accessToken")
            // await logout();
            router.push('/login');
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };

    // Get user initials for avatar fallback
    const getUserInitials = () => {
        if (!user?.name) return 'U';
        return user.name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2);
    };

    // Get reading stats for quick view
    const readingStats = {
        readingGoal: user?.readingGoal || 0,
        currentStreak: 7, // This would come from backend
        booksRead: user?.shelves?.filter(s => s.status === 'READ').length || 0,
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
                    <Link href="/" className="flex items-center space-x-2 group">
                        <span className="text-2xl font-serif font-bold text-amber-900 group-hover:text-amber-800 transition-colors">
                            BookWorm
                        </span>
                    </Link>



                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex items-center space-x-1">
                        {navLinks.map((link) => {
                            const Icon = link.icon;
                            const isActive = pathname === link.href;
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${isActive
                                        ? 'bg-amber-100 text-amber-900 shadow-sm'
                                        : 'text-amber-700 hover:bg-amber-100/50 hover:text-amber-900 hover:shadow-sm'
                                        }`}
                                >
                                    <Icon className="h-4 w-4" />
                                    <span className="font-medium">{link.label}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    {/* User Actions */}
                    <div className="flex items-center space-x-3">
                        {/* Notifications */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="relative text-amber-700 hover:text-amber-900 hover:bg-amber-100"
                                >
                                    <Bell className="h-5 w-5" />
                                    {notifications > 0 && (
                                        <span className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center animate-bounce">
                                            {notifications}
                                        </span>
                                    )}
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-80 border-amber-200" align="end">
                                <DropdownMenuLabel className="text-amber-900">
                                    Notifications
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <div className="max-h-64 overflow-y-auto">
                                    {[
                                        { id: 1, text: 'Your reading streak is 7 days! Keep it up!', time: '2 min ago' },
                                        { id: 2, text: 'New book added: "The Silent Patient"', time: '1 hour ago' },
                                        { id: 3, text: 'You completed "Atomic Habits"', time: '2 days ago' },
                                    ].map((note) => (
                                        <DropdownMenuItem
                                            key={note.id}
                                            className="flex flex-col items-start p-3 cursor-pointer hover:bg-amber-50"
                                        >
                                            <p className="text-sm text-amber-800">{note.text}</p>
                                            <span className="text-xs text-amber-500 mt-1">{note.time}</span>
                                        </DropdownMenuItem>
                                    ))}
                                </div>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem className="text-center text-amber-700 hover:text-amber-900">
                                    View all notifications
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        {/* Mobile Search Button */}
                        <Button
                            variant="ghost"
                            size="icon"
                            className="lg:hidden text-amber-700 hover:text-amber-900 hover:bg-amber-100"
                            onClick={() => router.push('/browse')}
                        >
                            <Search className="h-5 w-5" />
                        </Button>

                        {/* User Menu */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button
                                    variant="ghost"
                                    className="relative h-10 w-10 rounded-full border-2 border-amber-300 hover:border-amber-400 transition-colors"
                                >
                                    <Avatar className="h-9 w-9">
                                        <AvatarImage src={user?.photo} alt={user?.name} />
                                        <AvatarFallback className="bg-amber-600 text-amber-50">
                                            {getUserInitials()}
                                        </AvatarFallback>
                                    </Avatar>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-64 border-amber-200" align="end">
                                {/* User Info */}
                                <div className="p-4">
                                    <div className="flex items-center space-x-3">
                                        <Avatar className="h-12 w-12 border-2 border-amber-300">
                                            <AvatarImage src={user?.photo} alt={user?.name} />
                                            <AvatarFallback className="bg-amber-600 text-amber-50">
                                                {getUserInitials()}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-amber-900 truncate">
                                                {user?.name || 'User'}
                                            </p>
                                            <p className="text-sm text-amber-600 truncate">
                                                {user?.email || 'user@example.com'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <DropdownMenuSeparator />
                                {
                                    user?.role === Role.USER &&
                                    <div className="p-3">
                                        <div className="grid grid-cols-3 gap-2 text-center">
                                            <div className="space-y-1">
                                                <div className="flex items-center justify-center">
                                                    <BookOpen className="h-4 w-4 text-amber-600" />
                                                </div>
                                                <p className="text-lg font-bold text-amber-900">
                                                    {readingStats.booksRead}
                                                </p>
                                                <p className="text-xs text-amber-600">Books Read</p>
                                            </div>
                                            <div className="space-y-1">
                                                <div className="flex items-center justify-center">
                                                    <TrendingUp className="h-4 w-4 text-emerald-600" />
                                                </div>
                                                <p className="text-lg font-bold text-amber-900">
                                                    {readingStats.currentStreak}
                                                </p>
                                                <p className="text-xs text-amber-600">Day Streak</p>
                                            </div>
                                            <div className="space-y-1">
                                                <div className="flex items-center justify-center">
                                                    <Bookmark className="h-4 w-4 text-blue-600" />
                                                </div>
                                                <p className="text-lg font-bold text-amber-900">
                                                    {readingStats.readingGoal}
                                                </p>
                                                <p className="text-xs text-amber-600">Goal</p>
                                            </div>
                                        </div>
                                    </div>

                                }
                                {
                                    user?.role === Role.ADMIN &&
                                    <div className='p-3'>
                                        <DropdownMenuItem asChild>
                                            <Link
                                                href="/dashboard"
                                                className="flex items-center cursor-pointer text-emerald-700 hover:text-emerald-900"
                                            >
                                                Admin Dashboard
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem asChild>
                                            <Link
                                                href="/dashboard/user-management"
                                                className="flex items-center cursor-pointer text-emerald-700 hover:text-emerald-900"
                                            >
                                                User Management
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem asChild>
                                            <Link
                                                href="/dashboard/reviews"
                                                className="flex items-center cursor-pointer text-emerald-700 hover:text-emerald-900"
                                            >
                                                Reviews
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem asChild>
                                            <Link
                                                href="/dashboard/tutorial"
                                                className="flex items-center cursor-pointer text-emerald-700 hover:text-emerald-900"
                                            >
                                                Tutorial
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem asChild>
                                            <Link
                                                href="/dashboard/genre"
                                                className="flex items-center cursor-pointer text-emerald-700 hover:text-emerald-900"
                                            >
                                                Genre
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />

                                    </div>
                                }

                                {/* Quick Stats */}

                                <DropdownMenuSeparator />

                                {/* Menu Items */}
                                <DropdownMenuItem asChild>
                                    <Link
                                        href="/profile"
                                        className="flex items-center cursor-pointer text-amber-700 hover:text-amber-900"
                                    >
                                        <User className="mr-2 h-4 w-4" />
                                        Profile Settings
                                    </Link>
                                </DropdownMenuItem>

                                {/* <DropdownMenuItem asChild>
                                    <Link
                                        href="/reading-goals"
                                        className="flex items-center cursor-pointer text-amber-700 hover:text-amber-900"
                                    >
                                        <TrendingUp className="mr-2 h-4 w-4" />
                                        Reading Goals
                                    </Link>
                                </DropdownMenuItem> */}

                                {/* <DropdownMenuSeparator /> */}

                                {/* {user?.role === 'ADMIN' && (
                                    <>
                                        <DropdownMenuItem asChild>
                                            <Link
                                                href="/admin/dashboard"
                                                className="flex items-center cursor-pointer text-emerald-700 hover:text-emerald-900"
                                            >
                                                <span className="mr-2">⚙️</span>
                                                Admin Dashboard
                                            </Link>
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                    </>
                                )} */}

                                <DropdownMenuItem
                                    onClick={handleLogout}
                                    className="text-red-600 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                                >
                                    <LogOut className="mr-2 h-4 w-4" />
                                    Log out
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        {/* Mobile Menu Button */}
                        <Button
                            variant="ghost"
                            size="icon"
                            className="md:hidden text-amber-700 hover:text-amber-900 hover:bg-amber-100"
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                        >
                            {isMenuOpen ? (
                                <X className="h-5 w-5" />
                            ) : (
                                <Menu className="h-5 w-5" />
                            )}
                        </Button>
                    </div>
                </div>

                {/* Mobile Navigation */}
                {isMenuOpen && (
                    <div className="md:hidden pb-4 animate-in slide-in-from-top duration-300">
                        {/* Mobile Search */}
                        <form onSubmit={handleSearch} className="mb-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-amber-500" />
                                <Input
                                    type="search"
                                    placeholder="Search books..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="pl-10 bg-amber-50 border-amber-300 rounded-full"
                                />
                            </div>
                        </form>

                        {/* Mobile Menu Links */}
                        <div className="space-y-1">
                            {navLinks.map((link) => {
                                const Icon = link.icon;
                                const isActive = pathname === link.href;
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${isActive
                                            ? 'bg-amber-100 text-amber-900'
                                            : 'text-amber-700 hover:bg-amber-100/50 hover:text-amber-900'
                                            }`}
                                        onClick={() => setIsMenuOpen(false)}
                                    >
                                        <Icon className="h-5 w-5" />
                                        <span className="font-medium">{link.label}</span>
                                    </Link>
                                );
                            })}

                            {/* Mobile User Stats */}
                            <div className="grid grid-cols-3 gap-2 p-4 bg-amber-100 rounded-lg mt-4">
                                <div className="text-center">
                                    <p className="text-xl font-bold text-amber-900">
                                        {readingStats.booksRead}
                                    </p>
                                    <p className="text-xs text-amber-700">Read</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-xl font-bold text-amber-900">
                                        {readingStats.currentStreak}
                                    </p>
                                    <p className="text-xs text-amber-700">Streak</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-xl font-bold text-amber-900">
                                        {readingStats.readingGoal}
                                    </p>
                                    <p className="text-xs text-amber-700">Goal</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
}