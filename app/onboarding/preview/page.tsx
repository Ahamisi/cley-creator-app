"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ChevronRight, Instagram, Youtube, Music } from "lucide-react";
import { authApi } from "@/lib/api";
import Link from "next/link";

const profileImages = [
  { id: 1, gradient: "from-yellow-400 via-pink-500 to-red-500" },
  { id: 2, gradient: "from-blue-400 via-purple-500 to-pink-500" },
  { id: 3, gradient: "from-green-400 via-blue-500 to-purple-500" },
  { id: 4, gradient: "from-pink-400 via-red-500 to-orange-500" },
  { id: 5, gradient: "from-purple-400 via-pink-500 to-red-500" },
];

export default function PreviewPage() {
  const router = useRouter();
  const [userData, setUserData] = useState({
    username: "",
    profileTitle: "",
    bio: "",
    profileImageId: 1,
  });

  useEffect(() => {
    // Get user data from localStorage
    const username = localStorage.getItem("username") || "";
    const profileTitle = localStorage.getItem("profileTitle") || "";
    const bio = localStorage.getItem("bio") || "";
    const profileImageId = parseInt(localStorage.getItem("profileImageId") || "1");

    setUserData({ username, profileTitle, bio, profileImageId });
  }, []);

  const handleContinue = async () => {
    try {
      // Ensure onboarding is marked as complete
      // Get profile data from localStorage for the API call
      const profileTitle = typeof window !== "undefined" ? localStorage.getItem("profileTitle") || "" : "";
      const bio = typeof window !== "undefined" ? localStorage.getItem("bio") || "" : "";
      const selectedImageId = typeof window !== "undefined" ? localStorage.getItem("selectedImageId") || "1" : "1";
      
      await authApi.completeOnboarding({
        profileTitle,
        bio,
        profileImageUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${selectedImageId}`,
      });
      
      // Clear localStorage and redirect to dashboard
      localStorage.removeItem("userEmail");
      localStorage.removeItem("selectedCategory");
      localStorage.removeItem("firstName");
      localStorage.removeItem("lastName");
      localStorage.removeItem("selectedGoal");
      localStorage.removeItem("username");
      localStorage.removeItem("profileTitle");
      localStorage.removeItem("bio");
      localStorage.removeItem("profileImageId");
      
      router.push("/dashboard");
    } catch (error) {
      console.error("Failed to complete onboarding:", error);
      // Still redirect to dashboard even if API call fails
      router.push("/dashboard");
    }
  };

  const selectedImage = profileImages.find(img => img.id === userData.profileImageId);

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center space-y-8">
        {/* Header */}
        <div className="space-y-4">
          <h1 className="text-3xl font-display font-bold text-gray-900">
            Looking good!
          </h1>
          <p className="text-gray-600">
            Your Cley.me is off to a great start. Continue building to make it even better.
          </p>
        </div>

        {/* Phone Mockup */}
        <div className="bg-gray-100 rounded-3xl p-4 mx-auto w-80">
          <div className="bg-white rounded-2xl p-6 space-y-4">
            {/* Profile Section */}
            <div className="text-center space-y-3">
              {/* Profile Image */}
              <div className="w-16 h-16 rounded-full mx-auto">
                <div className={`w-full h-full rounded-full bg-gradient-to-br ${selectedImage?.gradient || "from-gray-400 to-gray-500"}`}></div>
              </div>
              
              {/* Name */}
              <h2 className="text-lg font-semibold text-cley-blue">
                {userData.profileTitle || "Your Name"}
              </h2>
              
              {/* Bio */}
              <p className="text-sm text-cley-blue">
                {userData.bio || "Tell people about yourself..."}
              </p>
            </div>

            {/* Social Links Preview */}
            <div className="space-y-3">
              <div className="bg-gray-50 rounded-lg p-3 flex items-center">
                <Instagram size={16} className="text-cley-blue mr-3" />
                <p className="text-sm text-gray-500">Instagram</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 flex items-center">
                <Youtube size={16} className="text-cley-blue mr-3" />
                <p className="text-sm text-gray-500">YouTube</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 flex items-center">
                <Music size={16} className="text-cley-blue mr-3" />
                <p className="text-sm text-gray-500">TikTok</p>
              </div>
            </div>
          </div>
        </div>

        {/* Continue Button */}
        <div>
          <Button
            onClick={handleContinue}
            className="w-full bg-cley-blue hover:opacity-90 text-white font-medium py-3 text-lg rounded-lg border-0"
          >
            Continue building
          </Button>
        </div>
      </div>
    </div>
  );
}
