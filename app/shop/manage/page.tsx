"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ShoppingBag, Plus, Settings, Eye } from "lucide-react";

export default function StoreManagePage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Store Dashboard</h1>
          <p className="text-gray-600">Manage your products, orders, and store settings</p>
        </div>

        {/* Coming Soon */}
        <div className="bg-white rounded-2xl shadow-lg p-12 text-center">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag size={48} className="text-gray-400" />
          </div>
          
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Store Management Coming Soon
          </h2>
          
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            We're building an amazing store management experience for you. Soon you'll be able to add products, manage orders, and customize your store.
          </p>

          <Button
            onClick={() => router.push("/dashboard")}
            className="bg-cley-blue hover:opacity-90 text-white font-semibold px-8 py-3 text-lg rounded-full border-0"
          >
            Back to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}

