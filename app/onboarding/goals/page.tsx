"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { Users, Briefcase, Heart } from "lucide-react";
import { authApi, UserGoal } from "@/lib/api";
import Link from "next/link";

const goalIcons = {
  creator: Users,
  business: Briefcase,
  personal: Heart,
};

export default function GoalsPage() {
  const [goals, setGoals] = useState<UserGoal[]>([]);
  const [selectedGoal, setSelectedGoal] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  useEffect(() => {
    const fetchGoals = async () => {
      try {
        const response = await authApi.getGoals();
        setGoals(response.goals || []);
      } catch (error) {
        console.error("Failed to fetch goals:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchGoals();
  }, []);

  const handleContinue = async () => {
    if (!selectedGoal) return;

    setIsSubmitting(true);
    try {
      // Make API call to update goal
      await authApi.updateGoalStep(selectedGoal);
      
      router.push("/onboarding/profile");
    } catch (error: any) {
      console.error("Failed to save goal:", error);
      
      let errorMessage = "Failed to save goal. Please try again.";
      if (error?.response?.data?.message) {
        const serverMessage = error.response.data.message;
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
      <div className="min-h-screen bg-gradient-to-br from-cley-light-blue via-white to-cley-light-blue flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cley-blue mx-auto mb-4"></div>
          <p className="text-gray-600">Loading goals...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-6">
            <Link href="/onboarding/personal-info" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700">
              <ArrowLeft size={16} className="mr-1" /> Back
            </Link>
            <Link href="/onboarding/username" className="text-sm text-gray-500 hover:text-gray-700">
              Skip
            </Link>
          </div>
          
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-display font-bold text-gray-900">
              Which best describes your goal for using Cleyverse?
            </h1>
            <p className="text-xl text-gray-600">
              This helps us personalize your experience.
            </p>
          </div>
        </div>

        {/* Goals */}
        <div className="space-y-4 mb-8 max-w-2xl mx-auto">
          {goals.map((goal) => {
            const IconComponent = goalIcons[goal.value as keyof typeof goalIcons] || Users;
            const isSelected = selectedGoal === goal.value;

            return (
              <Card
                key={goal.value}
                className={`p-6 cursor-pointer transition-all duration-200 hover:shadow-lg ${
                  isSelected
                    ? "border-2 border-cley-blue bg-cley-light-blue shadow-lg"
                    : "border border-gray-200 hover:border-cley-blue"
                }`}
                onClick={() => setSelectedGoal(goal.value)}
              >
                <div className="flex items-start space-x-4">
                  <div className={`p-3 rounded-lg ${
                    isSelected ? "bg-cley-blue" : "bg-gray-100"
                  }`}>
                    <IconComponent 
                      size={24} 
                      className={isSelected ? "text-white" : "text-gray-600"} 
                    />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg text-gray-900 mb-2">{goal.label}</h3>
                    <p className="text-gray-600">{goal.description}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Continue Button */}
        <div className="text-center">
          <Button
            onClick={handleContinue}
            disabled={!selectedGoal || isSubmitting}
            className="bg-cley-blue hover:opacity-90 text-white font-medium px-8 py-3 text-lg rounded-lg border-0"
          >
            {isSubmitting ? "Continue..." : "Continue"}
          </Button>
          
          {selectedGoal && (
            <p className="mt-4 text-sm text-gray-500">
              Selected: {goals.find(g => g.value === selectedGoal)?.label}
            </p>
          )}
        </div>

        {/* Progress indicator */}
        <div className="mt-8 text-center">
          <div className="w-full bg-gray-200 rounded-full h-1">
            <div className="bg-cley-blue h-1 rounded-full" style={{ width: '60%' }}></div>
          </div>
          <p className="text-sm text-gray-500 mt-2">Step 3 of 5</p>
        </div>
      </div>
    </div>
  );
}
