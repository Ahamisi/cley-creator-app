"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { storeApi } from "@/lib/api";
import Link from "next/link";

export default function ShopOnboardingPage() {
  const [currentStep, setCurrentStep] = useState<"business_type" | "sales_channels" | "product_types" | "store_setup">("business_type");
  const [businessType, setBusinessType] = useState("");
  const [salesChannels, setSalesChannels] = useState<string[]>([]);
  const [productTypes, setProductTypes] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  
  // Options from API
  const [businessTypeOptions, setBusinessTypeOptions] = useState<any[]>([]);
  const [salesChannelOptions, setSalesChannelOptions] = useState<any[]>([]);
  const [productTypeOptions, setProductTypeOptions] = useState<any[]>([]);
  
  const router = useRouter();

  useEffect(() => {
    initializeOnboarding();
  }, []);

  const initializeOnboarding = async () => {
    try {
      // Start onboarding session
      await storeApi.startOnboarding();
      
      // Fetch all options
      const [businessTypes, salesChannelsData, productTypesData] = await Promise.all([
        storeApi.getBusinessTypes(),
        storeApi.getSalesChannels(),
        storeApi.getProductTypes(),
      ]);
      
      setBusinessTypeOptions(businessTypes.businessTypes || []);
      setSalesChannelOptions(salesChannelsData.salesChannels || []);
      setProductTypeOptions(productTypesData.productTypes || []);
    } catch (error) {
      console.error("Failed to initialize onboarding:", error);
      setError("Failed to load onboarding. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleBusinessTypeSubmit = async () => {
    if (!businessType) return;
    
    setIsSubmitting(true);
    setError("");
    
    try {
      await storeApi.updateBusinessType(businessType);
      setCurrentStep("sales_channels");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to save. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSalesChannelsSubmit = async () => {
    if (salesChannels.length === 0) return;
    
    setIsSubmitting(true);
    setError("");
    
    try {
      await storeApi.updateSalesChannels(salesChannels);
      setCurrentStep("product_types");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to save. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProductTypesSubmit = async () => {
    if (productTypes.length === 0) return;
    
    setIsSubmitting(true);
    setError("");
    
    try {
      await storeApi.updateProductTypes(productTypes);
      router.push("/shop/onboarding/setup");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to save. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleSelection = (value: string, currentArray: string[], setter: (arr: string[]) => void) => {
    if (currentArray.includes(value)) {
      setter(currentArray.filter(item => item !== value));
    } else {
      setter([...currentArray, value]);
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Header */}
        <div className="mb-8">
          <Link href="/dashboard" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-6">
            <ArrowLeft size={16} className="mr-1" /> Back
          </Link>
          
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome to Shopify!</h1>
          <p className="text-lg text-gray-600">Answer some questions for a faster, easier setup</p>
        </div>

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
          {/* Business Type Step */}
          {currentStep === "business_type" && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Let's get started. Which of these best describes you?
              </h2>
              <p className="text-gray-600 mb-8">
                We'll help you get set up based on your business needs.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                {businessTypeOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setBusinessType(option.value)}
                    className={`p-6 text-left border-2 rounded-xl transition-all ${
                      businessType === option.value
                        ? 'border-cley-blue bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="font-semibold text-lg text-gray-900 mb-1">{option.label}</div>
                    {option.description && (
                      <p className="text-sm text-gray-600">{option.description}</p>
                    )}
                  </button>
                ))}
              </div>

              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <div className="flex justify-end">
                <Button
                  onClick={handleBusinessTypeSubmit}
                  disabled={!businessType || isSubmitting}
                  className="bg-cley-blue hover:opacity-90 text-white font-semibold px-8 py-3 text-lg rounded-full border-0"
                >
                  {isSubmitting ? "Saving..." : "Next →"}
                </Button>
              </div>
            </div>
          )}

          {/* Sales Channels Step */}
          {currentStep === "sales_channels" && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                Where would you like to sell?
              </h2>
              <p className="text-gray-600 mb-8">
                Pick as many as you like – you can always change these later. We'll make sure you're set up to sell in these places.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                {salesChannelOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => toggleSelection(option.value, salesChannels, setSalesChannels)}
                    className={`p-6 text-left border-2 rounded-xl transition-all ${
                      salesChannels.includes(option.value)
                        ? 'border-cley-blue bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="font-semibold text-lg text-gray-900 mb-1">{option.label}</div>
                        {option.description && (
                          <p className="text-sm text-gray-600">{option.description}</p>
                        )}
                      </div>
                      {salesChannels.includes(option.value) && (
                        <div className="ml-4 w-6 h-6 bg-cley-blue rounded-full flex items-center justify-center flex-shrink-0">
                          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <div className="flex justify-between">
                <Button
                  onClick={() => setCurrentStep("business_type")}
                  variant="outline"
                  className="px-6 py-3 text-lg rounded-full"
                >
                  ← Back
                </Button>
                <Button
                  onClick={handleSalesChannelsSubmit}
                  disabled={salesChannels.length === 0 || isSubmitting}
                  className="bg-cley-blue hover:opacity-90 text-white font-semibold px-8 py-3 text-lg rounded-full border-0"
                >
                  {isSubmitting ? "Saving..." : "Next →"}
                </Button>
              </div>
            </div>
          )}

          {/* Product Types Step */}
          {currentStep === "product_types" && (
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">
                What do you plan to sell first?
              </h2>
              <p className="text-gray-600 mb-8">
                Pick what you want to start with. We'll help you stock your store.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                {productTypeOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => toggleSelection(option.value, productTypes, setProductTypes)}
                    className={`p-6 text-left border-2 rounded-xl transition-all ${
                      productTypes.includes(option.value)
                        ? 'border-cley-blue bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="font-semibold text-lg text-gray-900 mb-1">{option.label}</div>
                        {option.description && (
                          <p className="text-sm text-gray-600">{option.description}</p>
                        )}
                      </div>
                      {productTypes.includes(option.value) && (
                        <div className="ml-4 w-6 h-6 bg-cley-blue rounded-full flex items-center justify-center flex-shrink-0">
                          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>

              {error && (
                <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <div className="flex justify-between">
                <Button
                  onClick={() => setCurrentStep("sales_channels")}
                  variant="outline"
                  className="px-6 py-3 text-lg rounded-full"
                >
                  ← Back
                </Button>
                <Button
                  onClick={handleProductTypesSubmit}
                  disabled={productTypes.length === 0 || isSubmitting}
                  className="bg-cley-blue hover:opacity-90 text-white font-semibold px-8 py-3 text-lg rounded-full border-0"
                >
                  {isSubmitting ? "Saving..." : "Get started →"}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Skip Link */}
        <div className="text-center">
          <button
            onClick={() => router.push("/dashboard")}
            className="text-gray-600 hover:text-gray-800 text-sm underline"
          >
            I don't want help setting up →
          </button>
        </div>
      </div>
    </div>
  );
}

