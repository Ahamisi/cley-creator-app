"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ShoppingBag } from "lucide-react";
import { storeApi } from "@/lib/api";

export default function ShopPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [hasStores, setHasStores] = useState(false);
  const [storeCount, setStoreCount] = useState(0);
  const router = useRouter();

  useEffect(() => {
    checkStoreStatus();
  }, []);

  const checkStoreStatus = async () => {
    try {
      const response = await storeApi.checkStores();
      setHasStores(response.hasStores);
      setStoreCount(response.storeCount);
      
      if (response.hasStores) {
        // User has stores, redirect to store management
        router.push("/shop/manage");
      }
    } catch (error) {
      console.error("Failed to check store status:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartOnboarding = () => {
    router.push("/shop/onboarding");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cley-blue mx-auto"></div>
          <p className="text-gray-500 mt-2">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        {/* Icon */}
        <div className="w-24 h-24 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-8">
          <ShoppingBag size={48} className="text-gray-400" />
        </div>

        {/* Heading */}
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          Welcome to Cley Business
        </h1>
        
        <p className="text-xl text-gray-600 mb-12 max-w-xl mx-auto">
          Start selling your products and services with your own customizable online store.
        </p>

        {/* CTA Button */}
        <Button
          onClick={handleStartOnboarding}
          className="bg-cley-blue hover:opacity-90 text-white font-semibold px-8 py-6 text-lg rounded-full border-0"
        >
          Create Your Store
        </Button>

        {/* Additional Info */}
        <p className="text-sm text-gray-500 mt-8">
          No credit card required • Free to start
        </p>
      </div>
    </div>
  );
}

