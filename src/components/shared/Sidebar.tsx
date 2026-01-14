'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
    LayoutDashboard,
    BookOpen,
    Tag,
    Users,
    MessageSquare,
    PlayCircle,
    LogOut
} from 'lucide-react'
import { cn } from '@/lib/utils'

const navigation = [
    { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
    { name: 'Books', href: '/admin/books', icon: BookOpen },
    { name: 'Genres', href: '/admin/genres', icon: Tag },
    { name: 'Users', href: '/admin/users', icon: Users },
    { name: 'Reviews', href: '/admin/reviews', icon: MessageSquare },
    { name: 'Tutorials', href: '/admin/tutorials', icon: PlayCircle },
]

export default function AdminSidebar() {
    const pathname = usePathname()

    return (
        <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-gray-200 lg:bg-white lg:pt-5 lg:pb-4">
            <div className="flex flex-col flex-1">
                <div className="px-6">
                    <h1 className="text-2xl font-bold text-gray-900">
                        BookWorm<span className="text-blue-600"> Admin</span>
                    </h1>
                </div>
                <nav className="mt-8 flex-1 space-y-1 px-6">
                    {navigation.map((item) => {
                        const isActive = pathname === item.href ||
                            (item.href !== '/admin' && pathname?.startsWith(item.href))

                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={cn(
                                    isActive
                                        ? 'bg-blue-50 text-blue-700'
                                        : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900',
                                    'group flex items-center rounded-md px-3 py-2 text-sm font-medium'
                                )}
                            >
                                <item.icon
                                    className={cn(
                                        isActive ? 'text-blue-700' : 'text-gray-400 group-hover:text-gray-500',
                                        'mr-3 h-5 w-5 shrink-0'
                                    )}
                                    aria-hidden="true"
                                />
                                {item.name}
                            </Link>
                        )
                    })}
                </nav>

                
                <div className="mt-auto p-6">
                    <button className="flex w-full items-center rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:text-gray-900">
                        <LogOut className="mr-3 h-5 w-5 text-gray-400" />
                        Logout
                    </button>
                </div>
            </div>
        </div>
    )
}