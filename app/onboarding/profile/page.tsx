"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Sparkles, ChevronRight, ChevronLeft } from "lucide-react";
import { authApi } from "@/lib/api";
import Link from "next/link";

const profileImages = [
  { id: 1, gradient: "from-yellow-400 via-pink-500 to-red-500" },
  { id: 2, gradient: "from-blue-400 via-purple-500 to-pink-500" },
  { id: 3, gradient: "from-green-400 via-blue-500 to-purple-600" },
  { id: 4, gradient: "from-pink-400 via-red-500 to-yellow-500" },
  { id: 5, gradient: "from-purple-400 via-pink-500 to-red-500" },
  { id: 6, gradient: "from-blue-400 via-green-500 to-teal-500" },
];

export default function ProfilePage() {
  const [profileTitle, setProfileTitle] = useState("");
  const [bio, setBio] = useState("");
  const [selectedImageId, setSelectedImageId] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingBio, setIsGeneratingBio] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const [userData, setUserData] = useState<{
    firstName: string;
    lastName: string;
    goal: string;
  } | null>(null);

  // Fetch user data on component mount
  useState(() => {
    const fetchUserData = async () => {
      try {
        const data = await authApi.getOnboardingStatus();
        setUserData({
          firstName: data.user.firstName || "",
          lastName: data.user.lastName || "",
          goal: data.user.goal || ""
        });
        
        // Set default profile title
        if (!profileTitle && data.user.firstName) {
          const goalTitle = data.user.goal === "creator" ? "Creator" : 
                           data.user.goal === "business" ? "Entrepreneur" : "Professional";
          setProfileTitle(`${data.user.firstName} ${goalTitle}`);
        }
      } catch (error) {
        console.error("Failed to fetch user data:", error);
      }
    };
    fetchUserData();
  });

  const handleGenerateBio = async () => {
    setIsGeneratingBio(true);
    // Simulate AI bio generation
    setTimeout(() => {
      const goalBasedBios = {
        creator: "Building my following and creating amazing content. Join me on this journey!",
        business: "Growing my business and connecting with customers. Let's work together!",
        personal: "Sharing my experiences and connecting with friends and family.",
      };
      
      setBio(goalBasedBios[userData?.goal as keyof typeof goalBasedBios] || "Welcome to my profile!");
      setIsGeneratingBio(false);
    }, 2000);
  };

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: -60, // Scroll by one avatar width + spacing
        behavior: 'smooth'
      });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({
        left: 60, // Scroll by one avatar width + spacing
        behavior: 'smooth'
      });
    }
  };

  const handleContinue = async () => {
    if (!profileTitle.trim() || !bio.trim()) return;

    setIsSubmitting(true);
    try {
      // Get user data from backend instead of localStorage
      const userData = await authApi.getOnboardingStatus();
      
      if (!userData.user.firstName || !userData.user.lastName || !userData.user.category || !userData.user.goal) {
        throw new Error("Please complete the previous onboarding steps first");
      }

      // Get the selected gradient
      const selectedGradient = profileImages.find(img => img.id === selectedImageId)?.gradient || "from-gray-400 to-gray-500";
      
      // Complete onboarding with profile data
      await authApi.completeOnboarding({
        profileTitle: profileTitle.trim(),
        bio: bio.trim(),
        profileImageUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedImageId}`,
      });

      // Don't clear localStorage yet - show "Looking good!" screen first
      // Store profile data for the preview screen
      if (typeof window !== "undefined") {
        localStorage.setItem("profileTitle", profileTitle.trim());
        localStorage.setItem("bio", bio.trim());
        localStorage.setItem("profileImageId", selectedImageId.toString());
        localStorage.setItem("profileImageGradient", selectedGradient);
      }
      
      // Redirect to "Looking good!" screen
      router.push("/onboarding/preview");
    } catch (error: any) {
      console.error("Failed to complete registration:", error);
      // Handle server error message (can be string or array)
      let errorMessage = "Failed to complete registration. Please try again.";
      
      if (error?.response?.data?.message) {
        const serverMessage = error.response.data.message;
        if (Array.isArray(serverMessage)) {
          errorMessage = serverMessage.join(", ");
        } else {
          errorMessage = serverMessage;
        }
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      setError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <Link href="/onboarding/categories" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700">
              <ArrowLeft size={16} className="mr-1" /> Back
            </Link>
            <Link href="/onboarding/preview" className="text-sm text-gray-500 hover:text-gray-700">
              Skip
            </Link>
          </div>
          
          <div className="text-center space-y-4">
            <h1 className="text-3xl font-display font-bold text-gray-900">
              Add profile details
            </h1>
            <p className="text-gray-600">
              Add profile details to make your Cley.me page stand out.
            </p>
          </div>
        </div>

        {/* Profile Image Selection */}
        <div className="mb-8">
          <h3 className="text-sm font-medium mb-4">Select a profile image</h3>
          <div className="relative">
            <div ref={scrollContainerRef} className="flex space-x-2 overflow-x-auto scrollbar-hide gap-10 py-2">
              {profileImages.map((image) => (
                <div
                  key={image.id}
                  className={`w-12 h-12 rounded-full cursor-pointer transition-all duration-200 flex-shrink-0 ${
                    selectedImageId === image.id
                      ? "ring-2 ring-cley-blue"
                      : "hover:scale-105"
                  }`}
                  onClick={() => setSelectedImageId(image.id)}
                >
                  <div className={`w-full h-full rounded-full bg-gradient-to-br ${image.gradient}`}></div>
                </div>
              ))}
            </div>
            {/* Left arrow */}
            <button 
              className="absolute left-0 top-3 w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center cursor-pointer hover:bg-gray-50"
              onClick={scrollLeft}
            >
              <ChevronLeft size={12} className="text-gray-600" />
            </button>
            {/* Right arrow */}
            <button 
              className="absolute right-0 top-3 w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center cursor-pointer hover:bg-gray-50"
              onClick={scrollRight}
            >
              <ChevronRight size={12} className="text-gray-600" />
            </button>
          </div>
        </div>

        {/* Profile Details */}
        <div className="space-y-6">
          <h3 className="text-sm font-medium">Add title and bio</h3>
          
          <div className="space-y-2">
            <Label htmlFor="profileTitle" className="text-sm font-medium">
              Profile title
            </Label>
            <Input
              id="profileTitle"
              type="text"
              placeholder="Samantha Lee"
              value={profileTitle}
              onChange={(e) => setProfileTitle(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="bio" className="text-sm font-medium">
              Bio
            </Label>
            <Textarea
              id="bio"
              placeholder="Tell people about yourself..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="min-h-[100px]"
              maxLength={80}
            />
            <div className="flex justify-between items-center">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleGenerateBio}
                disabled={isGeneratingBio}
                className="text-xs bg-gray-50 border-gray-200"
              >
                <Sparkles size={14} className="mr-1" />
                {isGeneratingBio ? "Generating..." : "Write my bio"}
              </Button>
              <span className="text-xs text-gray-500">
                {bio.length}/80
              </span>
            </div>
            <p className="text-xs text-gray-500 text-right">Powered by AI</p>
          </div>
        </div>

        {/* Continue Button */}
        <div className="mt-8 text-center">
          <Button
            onClick={handleContinue}
            disabled={!profileTitle.trim() || !bio.trim() || isSubmitting}
            className="w-full bg-cley-blue hover:opacity-90 text-white font-medium py-3 text-lg rounded-lg border-0"
          >
            {isSubmitting ? "Creating your profile..." : "Continue"}
          </Button>
          
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}
        </div>

        {/* Progress indicator */}
        <div className="mt-8 text-center">
          <div className="w-full bg-gray-200 rounded-full h-1">
            <div className="bg-cley-blue h-1 rounded-full" style={{ width: '100%' }}></div>
          </div>
          <p className="mt-2 text-sm text-gray-500">Step 4 of 4</p>
        </div>
      </div>
    </div>
  );
}
