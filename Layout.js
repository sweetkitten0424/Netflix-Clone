
import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { User } from "@/entities/User";
import { Search, Home, Grid3X3, Settings, LogOut, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const defaultAvatars = [
  'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/ad5f2b3dc_default-red.png',
  'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/3c2530169_default-blue.png',
  'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/3dcb3fb81_default-green.png',
  'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/b9a4d4a4b_default-slate.png'
];

export default function Layout({ children, currentPageName }) {
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const location = useLocation();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      let currentUser = await User.me();
      if (currentUser && !currentUser.avatar_url) {
        const randomAvatar = defaultAvatars[Math.floor(Math.random() * defaultAvatars.length)];
        await User.updateMyUserData({ avatar_url: randomAvatar });
        // Re-fetch user to get the latest data with the new avatar_url
        currentUser = await User.me();
      }
      setUser(currentUser);
    } catch (error) {
      // User not logged in or other error
      console.error("Failed to load user:", error);
    }
  };

  const handleLogin = async () => {
    await User.loginWithRedirect(window.location.href);
  };

  const handleLogout = async () => {
    await User.logout();
    window.location.reload();
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = createPageUrl(`Browse?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const navigationItems = [
    { title: "Home", url: createPageUrl("Home"), icon: Home },
    { title: "Browse", url: createPageUrl("Browse"), icon: Grid3X3 },
  ];

  if (user?.role === 'admin') {
    navigationItems.push({ title: "Admin", url: createPageUrl("Admin"), icon: Settings });
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <style>{`
        :root {
          --background: 0 0% 4%;
          --foreground: 0 0% 96%;
          --card: 0 0% 8%;
          --card-foreground: 0 0% 96%;
          --popover: 0 0% 8%;
          --popover-foreground: 0 0% 96%;
          --primary: 0 86% 45%;
          --primary-foreground: 0 0% 98%;
          --secondary: 0 0% 16%;
          --secondary-foreground: 0 0% 96%;
          --muted: 0 0% 16%;
          --muted-foreground: 0 0% 64%;
          --accent: 0 0% 16%;
          --accent-foreground: 0 0% 96%;
          --destructive: 0 84% 60%;
          --destructive-foreground: 0 0% 98%;
          --border: 0 0% 16%;
          --input: 0 0% 16%;
          --ring: 0 86% 45%;
        }
      `}</style>
      
      {/* Navigation Header */}
      <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-gradient-to-b from-black/90 to-transparent backdrop-blur-sm">
        <div className="flex items-center justify-between px-4 md:px-8 py-4">
          {/* Logo and Navigation */}
          <div className="flex items-center space-x-8">
            <Link to={createPageUrl("Home")} className="text-2xl font-bold text-red-600">
              StreamFlix
            </Link>
            <nav className="hidden md:flex space-x-6">
              {navigationItems.map((item) => (
                <Link
                  key={item.title}
                  to={item.url}
                  className={`flex items-center space-x-2 text-sm font-medium transition-colors hover:text-red-500 ${
                    location.pathname === item.url ? 'text-white' : 'text-gray-300'
                  }`}
                >
                  <item.icon className="w-4 h-4" />
                  <span>{item.title}</span>
                </Link>
              ))}
            </nav>
          </div>

          {/* Search and User */}
          <div className="flex items-center space-x-4">
            <form onSubmit={handleSearch} className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                type="text"
                placeholder="Search movies, TV shows..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-black/50 border-gray-700 text-white placeholder-gray-400 focus:border-red-500 w-64"
              />
            </form>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <img
                      src={user.avatar_url || defaultAvatars[0]}
                      alt="User Avatar"
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 bg-gray-900 border-gray-700" align="end">
                  <div className="px-4 py-2">
                    <p className="text-sm font-medium text-white">{user.full_name}</p>
                    <p className="text-xs text-gray-400">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator className="bg-gray-700" />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-400 focus:text-red-400 focus:bg-red-900/20">
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button onClick={handleLogin} className="bg-red-600 hover:bg-red-700">
                Sign In
              </Button>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden px-4 pb-4">
          <form onSubmit={handleSearch} className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-black/50 border-gray-700 text-white placeholder-gray-400 focus:border-red-500"
            />
          </form>
          <nav className="flex space-x-4">
            {navigationItems.map((item) => (
              <Link
                key={item.title}
                to={item.url}
                className={`flex items-center space-x-1 text-xs font-medium px-3 py-2 rounded-lg transition-colors ${
                  location.pathname === item.url 
                    ? 'bg-red-600 text-white' 
                    : 'text-gray-300 hover:text-white hover:bg-gray-800'
                }`}
              >
                <item.icon className="w-4 h-4" />
                <span>{item.title}</span>
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="pt-20 md:pt-24">
        {children}
      </main>
    </div>
  );
}
