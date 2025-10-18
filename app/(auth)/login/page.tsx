"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CleyLogo } from "@/components/ui/CleyLogo";
import { ArrowLeft, Mail, Lock, Shield, RefreshCw } from "lucide-react";
import { authApi, UserStatus, LoginResponse } from "@/lib/api";
import Link from "next/link";

type LoginStep = 'email' | 'password' | 'code' | 'options';

export default function LoginPage() {
  const [step, setStep] = useState<LoginStep>('email');
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [userStatus, setUserStatus] = useState<UserStatus | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isResendingCode, setIsResendingCode] = useState(false);
  const router = useRouter();

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    
    setIsLoading(true);
    setError("");
    
    try {
      const status = await authApi.checkUser(email.trim());
      setUserStatus(status);
      
      // Smart routing logic
      if (status.hasPassword && status.isKnownDevice) {
        // Known device with password - go directly to password
        setStep('password');
      } else if (status.hasPassword && !status.isKnownDevice) {
        // New device with password - show options
        setStep('options');
      } else {
        // No password - send temp code and show code input
        await authApi.sendTempCode(email.trim(), "onboarding");
        setStep('code');
      }
    } catch (error: any) {
      let errorMessage = "Something went wrong. Please try again.";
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
      setIsLoading(false);
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    
    setIsLoading(true);
    setError("");
    
    try {
      const response = await authApi.login(email, password);
      await handleLoginSuccess(response);
    } catch (error: any) {
      let errorMessage = "Invalid password. Please try again.";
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
      setIsLoading(false);
    }
  };

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;
    
    setIsLoading(true);
    setError("");
    
    try {
      const response = await authApi.verifyTempCode(email, code);
      await handleLoginSuccess(response);
    } catch (error: any) {
      let errorMessage = "Invalid code. Please try again.";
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
      setIsLoading(false);
    }
  };

  const handleLoginSuccess = async (response: LoginResponse) => {
    // Store the auth token
    localStorage.setItem("authToken", response.access_token);
    
    // Redirect based on onboarding status
    if (response.user.hasCompletedOnboarding) {
      router.push("/dashboard");
    } else {
      // Continue onboarding from where they left off
      const stepMap: { [key: number]: string } = {
        1: "/onboarding/username",
        2: "/onboarding/categories", 
        3: "/onboarding/profile",
        4: "/onboarding/preview"
      };
      const nextStep = stepMap[response.user.onboardingStep] || "/onboarding/username";
      router.push(nextStep);
    }
  };

  const handleUsePassword = () => {
    setStep('password');
    setError("");
  };

  const handleUseTempCode = async () => {
    setIsLoading(true);
    setError("");
    
    try {
      // Use "forgot_password" reason when user chooses temp code over password
      await authApi.sendTempCode(email, "forgot_password");
      setStep('code');
    } catch (error: any) {
      let errorMessage = "Failed to send code. Please try again.";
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
      setIsLoading(false);
    }
  };

  const handleResendCode = async () => {
    setIsResendingCode(true);
    setError("");
    
    try {
      await authApi.resendTempCode(email);
      // Show success message briefly
      setError("");
    } catch (error: any) {
      let errorMessage = "Failed to resend code. Please try again.";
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
      setIsResendingCode(false);
    }
  };

  const handleBack = () => {
    if (step === 'password' || step === 'code' || step === 'options') {
      setStep('email');
      setPassword("");
      setCode("");
      setError("");
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="bg-white border border-gray-200 rounded-lg p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <CleyLogo />
            </div>
            {step !== 'email' && (
              <button
                onClick={handleBack}
                className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-4"
              >
                <ArrowLeft size={16} className="mr-1" /> Back
              </button>
            )}
          </div>

          {/* Email Step */}
          {step === 'email' && (
            <form onSubmit={handleEmailSubmit} className="space-y-6">
              <div className="text-center space-y-2">
                <h1 className="text-2xl font-display font-bold text-gray-900">Welcome back</h1>
                <p className="text-gray-600">Enter your email to continue</p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                <div className="relative">
                  <Mail size={20} className="absolute left-3 top-3 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
              
              <Button
                type="submit"
                disabled={!email.trim() || isLoading}
                className="w-full bg-cley-blue hover:opacity-90 text-white font-medium py-3 text-lg rounded-lg border-0"
              >
                {isLoading ? "Checking..." : "Continue"}
              </Button>
            </form>
          )}

          {/* Password Step */}
          {step === 'password' && (
            <form onSubmit={handlePasswordSubmit} className="space-y-6">
              <div className="text-center space-y-2">
                <h1 className="text-2xl font-display font-bold text-gray-900">Enter your secret phrase</h1>
                <p className="text-gray-600">Enter your password to continue</p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">Secret phrase</Label>
                <div className="relative">
                  <Lock size={20} className="absolute left-3 top-3 text-gray-400" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10"
                    required
                  />
                </div>
              </div>
              
              <Button
                type="submit"
                disabled={!password.trim() || isLoading}
                className="w-full bg-cley-blue hover:opacity-90 text-white font-medium py-3 text-lg rounded-lg border-0"
              >
                {isLoading ? "Signing in..." : "Sign in"}
              </Button>
            </form>
          )}

          {/* Code Step */}
          {step === 'code' && (
            <form onSubmit={handleCodeSubmit} className="space-y-6">
              <div className="text-center space-y-2">
                <h1 className="text-2xl font-display font-bold text-gray-900">Enter your code</h1>
                <p className="text-gray-600">
                  We sent a temporary login code to <strong>{email}</strong>
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="code" className="text-sm font-medium">Verification code</Label>
                <div className="relative">
                  <Shield size={20} className="absolute left-3 top-3 text-gray-400" />
                  <Input
                    id="code"
                    type="text"
                    placeholder="Enter 6-digit code"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="pl-10 text-center text-lg tracking-widest"
                    maxLength={6}
                    required
                  />
                </div>
              </div>
              
              <Button
                type="submit"
                disabled={code.length !== 6 || isLoading}
                className="w-full bg-cley-blue hover:opacity-90 text-white font-medium py-3 text-lg rounded-lg border-0"
              >
                {isLoading ? "Verifying..." : "Verify code"}
              </Button>
              
              <div className="text-center">
                <button
                  type="button"
                  onClick={handleResendCode}
                  disabled={isResendingCode}
                  className="text-sm text-cley-blue hover:text-cley-blue/80 font-medium"
                >
                  {isResendingCode ? (
                    <span className="inline-flex items-center">
                      <RefreshCw size={14} className="mr-1 animate-spin" />
                      Resending...
                    </span>
                  ) : (
                    "Resend code"
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Options Step */}
          {step === 'options' && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <h1 className="text-2xl font-display font-bold text-gray-900">How would you like to sign in?</h1>
                <p className="text-gray-600">Choose your preferred login method</p>
              </div>
              
              <div className="space-y-3">
                <Button
                  onClick={handleUsePassword}
                  disabled={isLoading}
                  className="w-full bg-cley-blue hover:opacity-90 text-white font-medium py-3 text-lg rounded-lg border-0"
                >
                  <Lock size={20} className="mr-2" />
                  Use secret phrase
                </Button>
                
                <Button
                  onClick={handleUseTempCode}
                  disabled={isLoading}
                  variant="outline"
                  className="w-full border-gray-200 text-gray-700 hover:bg-gray-50 font-medium py-3 text-lg rounded-lg"
                >
                  <Shield size={20} className="mr-2" />
                  Use temporary code
                </Button>
              </div>
            </div>
          )}

          {/* Error Display */}
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}
        </div>

        {/* Sign Up Link */}
        <div className="text-center">
          <p className="text-sm text-gray-600">
            Don't have an account?{" "}
            <Link href="/register" className="text-cley-blue hover:text-cley-blue/80 font-medium">
              Sign up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}