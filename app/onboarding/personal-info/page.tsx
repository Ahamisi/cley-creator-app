"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { authApi, UserCategory } from "@/lib/api";
import Link from "next/link";

export default function PersonalInfoPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await authApi.getCategories();
        setCategories(response.categories || []);
        // Pre-select category from localStorage if available
        const savedCategory = localStorage.getItem("selectedCategory");
        if (savedCategory) {
          setSelectedCategory(savedCategory);
        }
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const handleContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !selectedCategory) return;

    setIsSubmitting(true);
    setError("");

    try {
      // Make API call to update personal info with category
      await authApi.updatePersonalInfoStep({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        category: selectedCategory
      });
      
      router.push("/onboarding/goals");
    } catch (err: any) {
      console.error("Failed to save personal information:", err);
      let errorMessage = "Failed to save personal information. Please try again.";
      
      if (err?.response?.data?.message) {
        const serverMessage = err.response.data.message;
        if (Array.isArray(serverMessage)) {
          errorMessage = serverMessage.join(", ");
        } else {
          errorMessage = serverMessage;
        }
      }
      
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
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
    <div className="min-h-screen bg-white p-4">
      <div className="max-w-xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <Link href="/onboarding/categories" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700">
              <ArrowLeft size={16} className="mr-1" /> Back
            </Link>
            <Link href="/onboarding/goals" className="text-sm text-gray-500 hover:text-gray-700">
              Skip
            </Link>
          </div>
          
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-display font-bold text-gray-900">
              Tell us about yourself
            </h1>
            <p className="text-xl text-gray-600">
              We'll use this information to personalize your experience.
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white border border-gray-200 rounded-lg p-8">
          <form onSubmit={handleContinue} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
              <div className="space-y-2">
                <Label htmlFor="firstName" className="text-sm font-medium">
                  First Name
                </Label>
                <Input
                  id="firstName"
                  type="text"
                  placeholder="John"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="lastName" className="text-sm font-medium">
                  Last Name
                </Label>
                <Input
                  id="lastName"
                  type="text"
                  placeholder="Doe"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Category
                </Label>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {categories.map((category: UserCategory) => (
                    <button
                      key={category.value}
                      type="button"
                      onClick={() => setSelectedCategory(category.value)}
                      className={`p-3 text-left border rounded-lg transition-colors ${
                        selectedCategory === category.value
                          ? 'border-cley-blue bg-blue-50 text-cley-blue'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <div className="font-medium text-sm">{category.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              disabled={!firstName.trim() || !lastName.trim() || !selectedCategory || isSubmitting}
              className="w-full bg-cley-blue hover:opacity-90 text-white font-medium py-3 text-lg rounded-lg border-0"
            >
              {isSubmitting ? "Saving..." : "Continue"}
            </Button>
          </form>
        </div>

        {/* Progress indicator */}
        <div className="mt-8 text-center">
          <div className="w-full bg-gray-200 rounded-full h-1">
            <div className="bg-cley-blue h-1 rounded-full" style={{ width: '40%' }}></div>
          </div>
          <p className="text-sm text-gray-500 mt-2">Step 2 of 5</p>
        </div>
      </div>
    </div>
  );
}
