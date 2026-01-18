// src/app/admin/layout.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ReactNode } from 'react';
import { LogOut, BookOpen, User, Youtube, Bookmark, TrendingUp, Home } from 'lucide-react';
import { deleteCookie } from '@/lib/handleToken';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface AdminLayoutProps {
  children: ReactNode;
  user?: {
    name: string;
    email: string;
    photo?: string;
  };
}

const adminLinks = [
  { href: '/dashboard', label: 'Dashboard', icon: TrendingUp },
  { href: '/dashboard/create-book', label: 'Create Book', icon: BookOpen },
  { href: '/dashboard/users', label: 'Users', icon: User },
  { href: '/dashboard/reviews', label: 'Reviews', icon: Bookmark },
  { href: '/dashboard/books', label: 'Books', icon: BookOpen },
  { href: '/dashboard/tutorials', label: 'Tutorials', icon: Youtube },
];

export default function AdminLayout({ children, user }: AdminLayoutProps) {
  const pathname = usePathname();

  const handleLogout = async () => {
    await deleteCookie('accessToken');
    window.location.href = '/login';
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="h-16 flex items-center justify-center border-b border-gray-200 font-bold text-lg text-amber-900">
          Admin Panel
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {adminLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center px-3 py-2 rounded-md transition-colors ${isActive ? 'bg-blue-50 text-blue-700' : 'text-gray-700 hover:bg-blue-100'
                  }`}
              >
                <Icon className="h-5 w-5 mr-2" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-gray-200">
          <Link
            href={"/browse"}
            className={`flex items-center px-3 py-2 rounded-md transition-colors`}
          >
            <Home className="h-5 w-5 mr-2" />
            Back to Home
          </Link>

          <Button
            variant="ghost"
            size="sm"
            className="mt-2  text-red-600 hover:bg-red-50"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4 mr-2" /> Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto p-6">{children}</main>
    </div>
  );
}
