/**
 * Home Page - BAZ Marketplace
 */

'use client';

import React from 'react';
import Link from 'next/link';
import { Search, MapPin, Shield, Star, Truck, Phone, Mail, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AuthModal } from '@/components/auth/AuthModal';
import { useAuthModal } from '@/hooks/useAuthModal';
import { useAuthStore } from '@/lib/auth-store';

const categories = [
  { name: 'Vehicles', slug: 'vehicles', icon: Truck, count: 1240 },
  { name: 'Electronics', slug: 'electronics', icon: Phone, count: 890 },
  { name: 'Property', slug: 'property', icon: MapPin, count: 560 },
  { name: 'Jobs', slug: 'jobs', icon: Star, count: 320 },
  { name: 'Services', slug: 'services', icon: Shield, count: 210 },
  { name: 'Fashion', slug: 'fashion', icon: Star, count: 180 },
  { name: 'Home & Garden', slug: 'home-garden', icon: Shield, count: 150 },
  { name: 'Sports', slug: 'sports', icon: Star, count: 90 },
];

const features = [
  {
    title: 'Local Focus',
    description: 'Built for Ethiopia with Amharic support and local payment methods.',
    icon: MapPin,
  },
  {
    title: 'Verified Sellers',
    description: 'Phone verification and trust tiers for safer transactions.',
    icon: Shield,
  },
  {
    title: 'Free Listings',
    description: 'Post unlimited ads for free. No hidden fees.',
    icon: Star,
  },
  {
    title: 'Direct Contact',
    description: 'Call or chat directly with sellers. No middlemen.',
    icon: Phone,
  },
];

export default function HomePage() {
  const { user, isAuthenticated } = useAuthStore();
  const { isOpen, open, close, resumeAction, resumeData } = useAuthModal();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-gray-950/95 backdrop-blur-sm border-b border-gray-200 dark:border-gray-800">
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2" aria-label="BAZ Marketplace Home">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-500">
                <span className="text-white font-bold text-lg">B</span>
              </div>
              <span className="font-bold text-xl text-gray-900 dark:text-white">BAZ</span>
            </Link>
            
            {/* Desktop Navigation */}
            <div className="hidden md:flex md:items-center md:gap-6">
              <Link href="/listings" className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-primary-500 dark:hover:text-primary-400">
                Browse
              </Link>
              <Link href="/categories" className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-primary-500 dark:hover:text-primary-400">
                Categories
              </Link>
              <Link href="/about" className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-primary-500 dark:hover:text-primary-400">
                About
              </Link>
              <Link href="/help" className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-primary-500 dark:hover:text-primary-400">
                Help
              </Link>
            </div>
            
            {/* Actions */}
            <div className="flex items-center gap-3">
              {/* Search */}
              <div className="hidden sm:block relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" aria-hidden="true" />
                <Input
                  placeholder="Search listings..."
                  className="h-10 w-64 pl-10 pr-4 bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                  aria-label="Search listings"
                />
              </div>
              
              {/* Auth */}
              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  <Link href="/dashboard" className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-primary-500">
                    Dashboard
                  </Link>
                  <div className="relative group">
                    <Button variant="ghost" size="sm" className="gap-1">
                      {user?.avatarUrl ? (
                        <img src={user.avatarUrl} alt="" className="h-8 w-8 rounded-full" />
                      ) : (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-400 font-medium text-sm">
                          {user?.name?.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </Button>
                    {/* Dropdown would go here */}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={() => open('POST_AD')}>
                    Post Ad
                  </Button>
                  <Button size="sm" onClick={() => open('POST_AD')}>
                    Get Started
                  </Button>
                </div>
              )}
              
              {/* Mobile menu button */}
              <button
                className="md:hidden p-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-menu"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
          
          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div id="mobile-menu" className="md:hidden py-4 border-t border-gray-200 dark:border-gray-800">
              <div className="flex flex-col gap-4">
                <Link href="/listings" className="text-base font-medium text-gray-700 dark:text-gray-300">Browse</Link>
                <Link href="/categories" className="text-base font-medium text-gray-700 dark:text-gray-300">Categories</Link>
                <Link href="/about" className="text-base font-medium text-gray-700 dark:text-gray-300">About</Link>
                <Link href="/help" className="text-base font-medium text-gray-700 dark:text-gray-300">Help</Link>
                <div className="pt-4 border-t border-gray-200 dark:border-gray-800 flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => { open('POST_AD'); setMobileMenuOpen(false); }}>
                    Post Ad
                  </Button>
                  <Button className="flex-1" onClick={() => { open('POST_AD'); setMobileMenuOpen(false); }}>
                    Get Started
                  </Button>
                </div>
              </div>
            </div>
          )}
        </nav>
      </header>
      
      {/* Main Content */}
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-b from-primary-50 to-white dark:from-gray-900 dark:to-gray-950 py-16 sm:py-24 lg:py-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900 dark:text-white">
                Ethiopia's Local <span className="text-primary-500">Marketplace</span>
              </h1>
              <p className="mt-6 text-lg sm:text-xl text-gray-600 dark:text-gray-300 max-w-2xl">
                Buy and sell locally in Addis Ababa and across Ethiopia. Cars, electronics, property, jobs, and more — all in one place.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <Button size="xl" onClick={() => open('POST_AD')} className="w-full sm:w-auto">
                  Post Free Ad
                </Button>
                <Link href="/listings" className="w-full sm:w-auto">
                  <Button variant="outline" size="xl" className="w-full">
                    Browse Listings
                  </Button>
                </Link>
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-6 text-sm text-gray-500 dark:text-gray-400">
                <div className="flex items-center gap-1">
                  <Shield className="h-4 w-4" />
                  <span>Verified sellers</span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  <span>Local focus</span>
                </div>
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4" />
                  <span>Free listings</span>
                </div>
                <div className="flex items-center gap-1">
                  <Phone className="h-4 w-4" />
                  <span>Direct contact</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Decorative elements */}
          <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
            <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary-500/10 blur-3xl" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-primary-500/10 blur-3xl" />
          </div>
        </section>
        
        {/* Search Bar */}
        <section className="-mt-6 px-4 sm:px-6 lg:px-8 pb-12">
          <div className="mx-auto max-w-4xl">
            <form action="/listings" className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" aria-hidden="true" />
              <Input
                name="q"
                type="search"
                placeholder="What are you looking for? (e.g., Toyota Corolla, 2 bedroom apartment, iPhone 13...)"
                className="h-14 pl-12 pr-4 text-base bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-lg"
                aria-label="Search listings"
              />
              <Button type="submit" className="absolute right-2 top-1/2 -translate-y-1/2 h-10 px-6">
                Search
              </Button>
            </form>
          </div>
        </section>
        
        {/* Categories */}
        <section className="py-16 sm:py-20 bg-white dark:bg-gray-950">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
                Popular Categories
              </h2>
              <p className="mt-3 text-lg text-gray-600 dark:text-gray-300">
                Find what you need in seconds
              </p>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-4">
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  href={`/listings?category=${category.slug}`}
                  className="group flex flex-col items-center p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:border-primary-500 hover:shadow-lg transition-all duration-200"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-primary-100 dark:bg-primary-900/30 group-hover:bg-primary-500 group-hover:text-white transition-colors">
                    <category.icon className="h-7 w-7 text-primary-500 group-hover:text-white" aria-hidden="true" />
                  </div>
                  <span className="mt-3 text-sm font-medium text-gray-900 dark:text-white group-hover:text-primary-500">
                    {category.name}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{category.count.toLocaleString()}+</span>
                </Link>
              ))}
            </div>
            
            <div className="mt-8 text-center">
              <Link href="/categories">
                <Button variant="outline" size="lg">
                  View All Categories
                </Button>
              </Link>
            </div>
          </div>
        </section>
        
        {/* Features */}
        <section className="py-16 sm:py-20 bg-gray-50 dark:bg-gray-900">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white">
                Why Choose BAZ?
              </h2>
              <p className="mt-3 text-lg text-gray-600 dark:text-gray-300">
                Built for the Ethiopian market with features that matter
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {features.map((feature, index) => (
                <div
                  key={index}
                  className="p-6 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary-100 dark:bg-primary-900/30">
                    <feature.icon className="h-6 w-6 text-primary-500" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-gray-600 dark:text-gray-300">
                    {feature.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
        
        {/* CTA */}
        <section className="py-16 sm:py-20 bg-primary-500">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold text-white">
              Ready to start selling?
            </h2>
            <p className="mt-4 text-lg text-primary-100">
              Post your first ad in minutes. It's free, fast, and reaches thousands of local buyers.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" variant="secondary" onClick={() => open('POST_AD')} className="w-full sm:w-auto">
                Post Free Ad Now
              </Button>
              <Link href="/listings" className="w-full sm:w-auto">
                <Button size="xl" variant="outline" className="w-full border-white text-white hover:bg-white/10">
                  Browse Listings
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
      
      {/* Footer */}
      <footer className="bg-gray-50 dark:bg-gray-950 border-t border-gray-200 dark:border-gray-800 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="col-span-2 md:col-span-1">
              <Link href="/" className="flex items-center gap-2 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-500">
                  <span className="text-white font-bold text-lg">B</span>
                </div>
                <span className="font-bold text-xl text-gray-900 dark:text-white">BAZ</span>
              </Link>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Ethiopia's trusted local marketplace. Buy and sell safely in your community.
              </p>
              <div className="flex gap-4">
                <a href="#" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" aria-label="Facebook">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" aria-label="Twitter">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"/></svg>
                </a>
                <a href="#" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300" aria-label="Telegram">
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M21 3H3C1.9 3 1 3.9 1 5v14c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9.5 16.5c-.3 0-.5-.1-.7-.3L5 13.5l1.5-2.5c.2-.2.2-.5 0-.7s-.5-.2-.7 0l-2.5 2.5c-.2.2-.3.5-.3.8s.1.6.3.8l2.5 2.5c.2.2.5.2.7 0 .2-.1.3-.3.3-.5v-2h6v2c0 .3-.2.5-.5.5zM16 9.5c0-.3.1-.5.3-.7.2-.2.5-.3.8-.3s.5.1.7.3l3 3c.2.2.3.5.3.8 0 .3-.1.5-.3.7l-1.5 1.5c-.2.2-.5.3-.8.3s-.5-.1-.7-.3L13.5 12l-3 3c-.2.2-.5.3-.8.3s-.5-.1-.7-.3c-.2-.2-.3-.5-.3-.8 0-.3.1-.6.3-.8l1.5-1.5c.2-.2.3-.5.3-.8z"/></svg>
                </a>
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Marketplace</h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li><Link href="/listings" className="hover:text-primary-500">All Listings</Link></li>
                <li><Link href="/categories" className="hover:text-primary-500">Categories</Link></li>
                <li><Link href="/locations" className="hover:text-primary-500">Locations</Link></li>
                <li><Link href="/post" className="hover:text-primary-500">Post an Ad</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li><Link href="/help" className="hover:text-primary-500">Help Center</Link></li>
                <li><Link href="/safety" className="hover:text-primary-500">Safety Tips</Link></li>
                <li><Link href="/contact" className="hover:text-primary-500">Contact Us</Link></li>
                <li><Link href="/report" className="hover:text-primary-500">Report Abuse</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li><Link href="/terms" className="hover:text-primary-500">Terms of Service</Link></li>
                <li><Link href="/privacy" className="hover:text-primary-500">Privacy Policy</Link></li>
                <li><Link href="/cookies" className="hover:text-primary-500">Cookie Policy</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-gray-800 text-center text-sm text-gray-500 dark:text-gray-400">
            <p>&copy; {new Date().getFullYear()} BAZ Marketplace. All rights reserved.</p>
            <p className="mt-1">Made with ❤️ for Ethiopia</p>
          </div>
        </div>
      </footer>
      
      {/* Auth Modal */}
      <AuthModal
        open={isOpen}
        onOpenChange={close}
        resumeAction={resumeAction}
        resumeData={resumeData}
      />
    </div>
  );
}