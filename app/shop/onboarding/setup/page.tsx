"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft } from "lucide-react";
import { storeApi } from "@/lib/api";
import Link from "next/link";

export default function StoreSetupPage() {
  const [storeName, setStoreName] = useState("");
  const [storeUrl, setStoreUrl] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  // Auto-generate URL from store name
  const handleStoreNameChange = (name: string) => {
    setStoreName(name);
    const url = name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .substring(0, 50);
    setStoreUrl(url);
  };

  const handleComplete = async () => {
    if (!storeName.trim() || !storeUrl.trim()) return;

    setIsSubmitting(true);
    setError("");

    try {
      await storeApi.completeOnboarding({
        storeName: storeName.trim(),
        storeUrl: storeUrl.trim(),
        storeDescription: storeDescription.trim(),
        currency,
      });

      // Redirect to success page or store dashboard
      router.push("/shop/success");
    } catch (err: any) {
      const serverMessage = err?.response?.data?.message;
      if (Array.isArray(serverMessage)) {
        setError(serverMessage.join(", "));
      } else {
        setError(serverMessage || "Failed to create store. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkip = async () => {
    try {
      await storeApi.completeWithoutStore({});
      router.push("/dashboard");
    } catch (error) {
      console.error("Failed to skip:", error);
      router.push("/dashboard");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="mb-8">
          <Link href="/shop/onboarding" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-6">
            <ArrowLeft size={16} className="mr-1" /> Back
          </Link>
          
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Set up your store</h1>
          <p className="text-lg text-gray-600">Give your store a name and customize it</p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          <div className="space-y-6">
            {/* Store Name */}
            <div>
              <Label htmlFor="storeName" className="text-sm font-medium text-gray-700">
                Store Name *
              </Label>
              <Input
                id="storeName"
                type="text"
                placeholder="My Awesome Store"
                value={storeName}
                onChange={(e) => handleStoreNameChange(e.target.value)}
                maxLength={100}
                className="mt-2"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                {storeName.length}/100 characters
              </p>
            </div>

            {/* Store URL */}
            <div>
              <Label htmlFor="storeUrl" className="text-sm font-medium text-gray-700">
                Store URL *
              </Label>
              <div className="mt-2 flex items-center">
                <span className="text-gray-500 text-sm mr-2">cley.me/</span>
                <Input
                  id="storeUrl"
                  type="text"
                  placeholder="my-awesome-store"
                  value={storeUrl}
                  onChange={(e) => setStoreUrl(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                  maxLength={50}
                  className="flex-1"
                  required
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Lowercase letters, numbers, and hyphens only
              </p>
            </div>

            {/* Store Description */}
            <div>
              <Label htmlFor="storeDescription" className="text-sm font-medium text-gray-700">
                Store Description (Optional)
              </Label>
              <Textarea
                id="storeDescription"
                placeholder="Tell customers what makes your store special..."
                value={storeDescription}
                onChange={(e) => setStoreDescription(e.target.value)}
                maxLength={500}
                rows={4}
                className="mt-2"
              />
              <p className="text-xs text-gray-500 mt-1">
                {storeDescription.length}/500 characters
              </p>
            </div>

            {/* Currency */}
            <div>
              <Label htmlFor="currency" className="text-sm font-medium text-gray-700">
                Currency
              </Label>
              <select
                id="currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="mt-2 w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cley-blue"
              >
                <option value="USD">USD - US Dollar</option>
                <option value="EUR">EUR - Euro</option>
                <option value="GBP">GBP - British Pound</option>
                <option value="CAD">CAD - Canadian Dollar</option>
                <option value="AUD">AUD - Australian Dollar</option>
                <option value="NGN">NGN - Nigerian Naira</option>
              </select>
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col space-y-3 pt-4">
              <Button
                onClick={handleComplete}
                disabled={!storeName.trim() || !storeUrl.trim() || isSubmitting}
                className="w-full bg-cley-blue hover:opacity-90 text-white font-semibold py-3 text-lg rounded-full border-0"
              >
                {isSubmitting ? "Creating your store..." : "Create Store"}
              </Button>
              
              <button
                onClick={handleSkip}
                className="text-gray-600 hover:text-gray-800 text-sm underline"
              >
                I'll do this later
              </button>
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="text-center text-sm text-gray-500">
          <p>You can always change these settings later in your store dashboard</p>
        </div>
      </div>
    </div>
  );
}

