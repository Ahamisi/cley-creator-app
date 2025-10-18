"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { CheckCircle, Store } from "lucide-react";

export default function StoreSuccessPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        {/* Success Icon */}
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8">
          <CheckCircle size={48} className="text-green-600" />
        </div>

        {/* Heading */}
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          Your store is ready! 🎉
        </h1>
        
        <p className="text-xl text-gray-600 mb-12 max-w-xl mx-auto">
          Congratulations! Your store has been created successfully. Start adding products and customize your store to make it yours.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
          <Button
            onClick={() => router.push("/shop/manage")}
            className="bg-cley-blue hover:opacity-90 text-white font-semibold px-8 py-6 text-lg rounded-full border-0"
          >
            <Store size={20} className="mr-2" />
            Go to Store Dashboard
          </Button>
          
          <Button
            onClick={() => router.push("/dashboard")}
            variant="outline"
            className="px-8 py-6 text-lg rounded-full"
          >
            Back to Dashboard
          </Button>
        </div>

        {/* Additional Info */}
        <div className="mt-12 p-6 bg-blue-50 rounded-2xl max-w-xl mx-auto">
          <h3 className="font-semibold text-gray-900 mb-2">What's next?</h3>
          <ul className="text-sm text-gray-700 space-y-2 text-left">
            <li>• Add your first product</li>
            <li>• Customize your store's appearance</li>
            <li>• Set up payment methods</li>
            <li>• Configure shipping options</li>
            <li>• Share your store with customers</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

