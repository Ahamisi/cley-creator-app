"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { User, Briefcase, GraduationCap, Music, Palette, Coffee, Heart, Globe, Wrench, Rocket, Plane } from "lucide-react";
import { authApi, UserCategory } from "@/lib/api";
import Link from "next/link";

const categoryIcons = {
  business: Briefcase,
  creative: Palette,
  education: GraduationCap,
  entertainment: Music,
  fashion_beauty: User,
  food_beverage: Coffee,
  government_politics: Globe,
  health_wellness: Heart,
  non_profit: Heart,
  other: Wrench,
  tech: Rocket,
  travel_tourism: Plane,
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<UserCategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await authApi.getCategories();
        setCategories(response.categories || []);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const handleContinue = async () => {
    if (!selectedCategory) return;

    setIsSubmitting(true);
    try {
      // For now, we'll store in localStorage until we have the full user flow
      localStorage.setItem("selectedCategory", selectedCategory);
      router.push("/onboarding/profile");
    } catch (error) {
      console.error("Failed to save category:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-cley-light-blue via-white to-cley-light-blue flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cley-blue mx-auto mb-4"></div>
          <p className="text-gray-600">Loading categories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <Link href="/onboarding/username" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700">
              <ArrowLeft size={16} className="mr-1" />
              Back
            </Link>
            <Link href="/onboarding/profile" className="text-sm text-gray-500 hover:text-gray-700">
              Skip
            </Link>
          </div>
          
          <div className="text-center space-y-4">
            <h1 className="text-3xl font-display font-bold text-gray-900">
              Which best describes you?
            </h1>
            <p className="text-gray-600">
              Choose the category that best describes what you do.
            </p>
          </div>
        </div>

        {/* Categories List */}
        <div className="space-y-3 mb-8">
          {categories.map((category) => {
            const IconComponent = categoryIcons[category.value as keyof typeof categoryIcons] || User;
            const isSelected = selectedCategory === category.value;

            return (
              <div
                key={category.value}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  isSelected
                    ? "border-cley-blue bg-cley-light-blue"
                    : "border-gray-200 hover:border-gray-300"
                }`}
                onClick={() => setSelectedCategory(category.value)}
              >
                <div className="flex items-center space-x-4">
                  <div className={`p-3 rounded-lg ${
                    isSelected ? "bg-cley-blue" : "bg-gray-100"
                  }`}>
                    <IconComponent 
                      size={24} 
                      className={isSelected ? "text-white" : "text-gray-600"} 
                    />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{category.label}</h3>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Continue Button */}
        <div className="text-center">
          <Button
            onClick={handleContinue}
            disabled={!selectedCategory || isSubmitting}
            className="bg-cley-blue hover:opacity-90 text-white font-medium px-8 py-3 text-lg rounded-lg border-0"
          >
            {isSubmitting ? "Continue..." : "Continue"}
          </Button>
          
          {selectedCategory && (
            <p className="mt-4 text-sm text-gray-500">
              Selected: {categories.find(c => c.value === selectedCategory)?.label}
            </p>
          )}
        </div>

        {/* Progress indicator */}
        <div className="mt-8 text-center">
          <div className="w-full bg-gray-200 rounded-full h-1">
            <div className="bg-cley-blue h-1 rounded-full" style={{ width: '60%' }}></div>
          </div>
          <p className="mt-2 text-sm text-gray-500">Step 3 of 4</p>
        </div>
      </div>
    </div>
  );
}
