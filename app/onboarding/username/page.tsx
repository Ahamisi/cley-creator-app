"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Check, X } from "lucide-react";
import { authApi, UsernameCheck } from "@/lib/api";
import Link from "next/link";

export default function UsernamePage() {
  const [username, setUsername] = useState("");
  const [isChecking, setIsChecking] = useState(false);
  const [checkResult, setCheckResult] = useState<UsernameCheck | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const firstName = localStorage.getItem("firstName") || "";
  const lastName = localStorage.getItem("lastName") || "";

  // Generate suggested username
  useEffect(() => {
    if (firstName && lastName && !username) {
      const suggested = `${firstName.toLowerCase()}_${lastName.toLowerCase()}`;
      setUsername(suggested);
      checkUsernameAvailability(suggested);
    }
  }, [firstName, lastName, username]);

  const checkUsernameAvailability = async (value: string) => {
    if (!value || value.length < 3) {
      setCheckResult(null);
      return;
    }

    setIsChecking(true);
    try {
      const result = await authApi.checkUsername(value);
      setCheckResult(result);
    } catch (error) {
      setCheckResult({
        available: false,
        username: value,
        message: "Error checking username availability"
      });
    } finally {
      setIsChecking(false);
    }
  };

  const handleUsernameChange = (value: string) => {
    // Only allow alphanumeric characters, underscores, and hyphens
    const sanitized = value.replace(/[^a-zA-Z0-9_-]/g, '').toLowerCase();
    setUsername(sanitized);
    
    // Debounce the check
    const timeoutId = setTimeout(() => {
      checkUsernameAvailability(sanitized);
    }, 500);

    return () => clearTimeout(timeoutId);
  };

  const handleContinue = async () => {
    if (!username || !checkResult?.available) return;

    setIsSubmitting(true);
    try {
      // Get email from localStorage
      const email = localStorage.getItem("userEmail");
      if (!email) {
        throw new Error("Email not found");
      }

      // Now send email + username to backend
      const registerResponse = await authApi.register(email, username);
      await authApi.updateUsername(username);
      
      // Store the auth token from registration response
      if (registerResponse?.token) {
        localStorage.setItem("authToken", registerResponse.token);
      }
      
      // Store username locally and proceed to categories
      localStorage.setItem("username", username);
      router.push("/onboarding/categories");
    } catch (error: any) {
      console.error("Failed to save username:", error);
      // Handle server error message (can be string or array)
      let errorMessage = "Failed to create account. Please try again.";
      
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

  const isValidUsername = username.length >= 3 && /^[a-zA-Z0-9_-]+$/.test(username);

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <Link href="/register" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700">
              <ArrowLeft size={16} className="mr-1" /> Back
            </Link>
            <Link href="/onboarding/categories" className="text-sm text-gray-500 hover:text-gray-700">
              Skip
            </Link>
          </div>
          <div className="text-center space-y-4">
            <h1 className="text-3xl font-display font-bold text-gray-900">
              Choose your username
            </h1>
            <p className="text-gray-600">
              Claim your free Cley.me profile
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-white border border-gray-200 rounded-lg p-8">
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-sm font-medium">
                Username
              </Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 text-sm">cley.me/</span>
                </div>
                <Input
                  id="username"
                  type="text"
                  placeholder="your_username"
                  value={username}
                  onChange={(e) => handleUsernameChange(e.target.value)}
                  className="pl-20 pr-12"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  {isChecking ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-cley-blue"></div>
                  ) : checkResult ? (
                    checkResult.available ? (
                      <Check className="h-4 w-4 text-green-500" />
                    ) : (
                      <X className="h-4 w-4 text-red-500" />
                    )
                  ) : null}
                </div>
              </div>
              
              {/* Status messages */}
              {username && (
                <div className="space-y-1">
                  {!isValidUsername && (
                    <p className="text-sm text-red-600">
                      Username must be at least 3 characters and contain only letters, numbers, underscores, and hyphens.
                    </p>
                  )}
                  {isValidUsername && checkResult && (
                    <p className={`text-sm ${checkResult.available ? "text-green-600" : "text-red-600"}`}>
                      {checkResult.message}
                    </p>
                  )}
                  {isValidUsername && !checkResult && !isChecking && (
                    <p className="text-sm text-gray-500">
                      Checking availability...
                    </p>
                  )}
                </div>
              )}
            </div>

            <Button
              onClick={handleContinue}
              disabled={!username || !checkResult?.available || isSubmitting}
              className="w-full bg-cley-blue hover:opacity-90 text-white font-medium py-3 text-lg rounded-lg border-0"
            >
              {isSubmitting ? "Saving..." : "Continue"}
            </Button>

            {error && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}
          </div>
        </div>

        {/* Progress indicator */}
        <div className="mt-8 text-center">
          <div className="w-full bg-gray-200 rounded-full h-1">
            <div className="bg-cley-blue h-1 rounded-full" style={{ width: '40%' }}></div>
          </div>
          <p className="mt-2 text-sm text-gray-500">Step 2 of 4</p>
        </div>

        {/* Preview */}
        {username && isValidUsername && (
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500 mb-2">Your profile will be available at:</p>
            <p className="text-lg font-medium text-cley-blue">cley.me/{username}</p>
          </div>
        )}

      </div>
    </div>
  );
}
