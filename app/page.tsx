"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CleyLogo } from "@/components/ui/CleyLogo";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag, Eye, TrendingUp, ArrowRight } from "lucide-react";

interface RecentProduct {
  id: string;
  title: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  images: any[];
  tags: string[];
  viewCount: number;
  orderCount: number;
  store: {
    name: string;
    storeUrl: string;
  };
  vendor: {
    username: string;
    firstName: string;
    lastName: string;
  };
  createdAt: string;
}

export default function HomePage() {
  const [recentProducts, setRecentProducts] = useState<RecentProduct[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(true);

  useEffect(() => {
    fetchRecentProducts();
  }, []);

  const fetchRecentProducts = async () => {
    try {
      const response = await fetch('/api/public/products/recent?limit=6');
      if (response.ok) {
        const data = await response.json();
        setRecentProducts(data.products || []);
      }
    } catch (error) {
      console.error('Failed to fetch recent products:', error);
    } finally {
      setIsLoadingProducts(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <CleyLogo />
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/products">
                <Button variant="ghost">Browse Products</Button>
              </Link>
              <Link href="/login">
                <Button variant="ghost">Sign In</Button>
              </Link>
              <Link href="/register">
                <Button className="bg-cley-blue hover:opacity-90 text-white">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Create without{" "}
            <span className="bg-gradient-to-r from-cley-blue to-blue-600 bg-clip-text text-transparent">
              walls
            </span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            The complete creator economy platform for 10M+ creators globally. 
            Monetize your content, sell products, host events, and build your audience.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/register">
              <Button size="lg" className="bg-cley-blue hover:opacity-90 text-white px-8 py-3">
                Start Creating
              </Button>
            </Link>
            <Link href="/products">
              <Button size="lg" variant="outline" className="px-8 py-3">
                Browse Products
              </Button>
            </Link>
          </div>
        </div>
      </main>

      {/* Recent Products Section */}
      <section className="py-16 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Latest from Our Creators
            </h2>
            <p className="text-lg text-gray-600">
              Discover the newest products from talented creators worldwide
            </p>
          </div>
          
          {isLoadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <div className="aspect-square bg-gray-200 rounded-t-lg"></div>
                  <CardContent className="p-4">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded mb-4"></div>
                    <div className="h-6 bg-gray-200 rounded"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : recentProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentProducts.map((product) => (
                <Card
                  key={product.id}
                  className="cursor-pointer hover:shadow-lg transition-shadow group"
                  onClick={() => window.location.href = `/products/${product.store.storeUrl}/${product.id}`}
                >
                  <div className="aspect-square bg-gray-100 rounded-t-lg overflow-hidden">
                    {product.images.length > 0 ? (
                      <Image
                        src={product.images[0].imageUrl}
                        alt={product.title}
                        width={300}
                        height={300}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ShoppingBag size={48} className="text-gray-400" />
                      </div>
                    )}
                  </div>
                  
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="text-sm text-gray-500">
                        {product.vendor.firstName} {product.vendor.lastName}
                      </span>
                    </div>
                    
                    <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2">
                      {product.title}
                    </h3>
                    
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                      {product.description}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-baseline space-x-2">
                        <span className="text-lg font-bold text-gray-900">
                          ₦{product.price.toLocaleString()}
                        </span>
                        {product.compareAtPrice && (
                          <span className="text-sm text-gray-500 line-through">
                            ₦{product.compareAtPrice.toLocaleString()}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-3 text-sm text-gray-500">
                        <div className="flex items-center space-x-1">
                          <Eye size={14} />
                          <span>{product.viewCount}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <TrendingUp size={14} />
                          <span>{product.orderCount}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                <ShoppingBag size={32} className="text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No products yet</h3>
              <p className="text-gray-600 mb-4">
                Be the first to create amazing products on Cleyverse!
              </p>
              <Link href="/register">
                <Button className="bg-cley-blue hover:opacity-90 text-white">
                  Start Selling
                </Button>
              </Link>
            </div>
          )}
          
          {recentProducts.length > 0 && (
            <div className="text-center mt-8">
              <Link href="/products">
                <Button variant="outline" className="flex items-center space-x-2">
                  <span>View All Products</span>
                  <ArrowRight size={16} />
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Everything you need to succeed
            </h2>
            <p className="text-lg text-gray-600">
              Powerful tools for creators, entrepreneurs, and businesses
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-cley-blue rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl">🔗</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Link Management</h3>
              <p className="text-gray-600">
                Create beautiful link pages that drive traffic and conversions
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-cley-blue rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl">🛍️</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">E-commerce</h3>
              <p className="text-gray-600">
                Sell products, manage inventory, and process payments seamlessly
              </p>
            </div>
            
            <div className="text-center">
              <div className="w-16 h-16 bg-cley-blue rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-white text-2xl">🎉</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Events</h3>
              <p className="text-gray-600">
                Host virtual and in-person events with ticketing and management
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-cley-blue text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">
            Ready to start your journey?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of creators who are already building their empire on Cleyverse
          </p>
          <Link href="/register">
            <Button size="lg" className="bg-white text-cley-blue hover:bg-gray-100 px-8 py-3">
              Create Your Account
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <CleyLogo />
              <p className="text-gray-400 mt-4">
                The complete creator economy platform for modern creators.
              </p>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Platform</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/products" className="hover:text-white">Products</Link></li>
                <li><Link href="/events" className="hover:text-white">Events</Link></li>
                <li><Link href="/creators" className="hover:text-white">Creators</Link></li>
                <li><Link href="/search" className="hover:text-white">Search</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/help" className="hover:text-white">Help Center</Link></li>
                <li><Link href="/contact" className="hover:text-white">Contact</Link></li>
                <li><Link href="/privacy" className="hover:text-white">Privacy</Link></li>
                <li><Link href="/terms" className="hover:text-white">Terms</Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-semibold mb-4">Connect</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/blog" className="hover:text-white">Blog</Link></li>
                <li><Link href="/community" className="hover:text-white">Community</Link></li>
                <li><Link href="/discord" className="hover:text-white">Discord</Link></li>
                <li><Link href="/twitter" className="hover:text-white">Twitter</Link></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Cleyverse. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}