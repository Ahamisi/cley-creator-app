"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Bold,
  Italic,
  Underline,
  List,
  AlignLeft,
  Link,
  Image as ImageIcon,
  Code,
  MoreHorizontal,
  Upload,
  Sparkles,
  X,
  HelpCircle,
} from "lucide-react";
import { productApi, digitalProductApi } from "@/lib/api";
import { DigitalProductUpload } from "@/components/digital/DigitalProductUpload";
import { DigitalProductManagement } from "@/components/digital/DigitalProductManagement";

interface ProductEditorProps {
  product?: any;
  storeId: string;
  currency: string;
  setCurrency: (currency: string) => void;
  onSave: () => void;
  onCancel: () => void;
}

export function ProductEditor({ product, storeId, currency, setCurrency, onSave, onCancel }: ProductEditorProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showAIGenerator, setShowAIGenerator] = useState(false);
  
  // Digital product state
  const [digitalProduct, setDigitalProduct] = useState<any>(null);
  const [showDigitalUpload, setShowDigitalUpload] = useState(false);
  const [showDigitalManagement, setShowDigitalManagement] = useState(false);
  
  // Step management for smooth UX
  const [currentStep, setCurrentStep] = useState(1);
  const [showDigitalStep, setShowDigitalStep] = useState(false);

  // Fetch digital product data if editing existing product
  useEffect(() => {
    if (product?.id && product?.type === "digital") {
      fetchDigitalProductData();
      setShowDigitalStep(true);
      setCurrentStep(3); // Go directly to review step for existing products
    }
  }, [product?.id, product?.type]);

  const fetchDigitalProductData = async () => {
    try {
      const response = await digitalProductApi.getDigitalProduct(storeId, product.id);
      setDigitalProduct(response.digitalProduct);
    } catch (error) {
      // Digital product not found or error - that's okay
      console.log("No digital product data found");
    }
  };

  // Form state
  const [title, setTitle] = useState(product?.title || "");
  const [description, setDescription] = useState(product?.description || "");
  const [status, setStatus] = useState(product?.status || "active");
  const [selectedProductType, setSelectedProductType] = useState(product?.type || "physical");
  const [images, setImages] = useState<any[]>(product?.images || []);
  const [price, setPrice] = useState(product?.price?.toString() || "0.00");
  const [compareAtPrice, setCompareAtPrice] = useState(product?.compareAtPrice?.toString() || "0.00");
  const [costPerItem, setCostPerItem] = useState(product?.costPerItem?.toString() || "0.00");
  const [chargeTax, setChargeTax] = useState(product?.chargeTax ?? true);
  const [productCategory, setProductCategory] = useState(product?.productCategory || "");
  const [productType, setProductType] = useState(product?.productType || "");
  const [vendor, setVendor] = useState(product?.vendor || "");
  const [collections, setCollections] = useState(product?.collections || "");
  const [tags, setTags] = useState(product?.tags?.join(", ") || "");

  // Inventory state
  const [trackQuantity, setTrackQuantity] = useState(product?.trackQuantity ?? true);
  const [inventoryQuantity, setInventoryQuantity] = useState(product?.inventoryQuantity?.toString() || "0");
  const [continueSelling, setContinueSelling] = useState(product?.continueSelling ?? false);
  const [sku, setSku] = useState(product?.sku || "");

  // Variants state - Shopify style
  const [variantOptions, setVariantOptions] = useState<Array<{
    name: string;
    values: string[];
  }>>(product?.variantOptions || []);
  const [generatedVariants, setGeneratedVariants] = useState<any[]>(product?.variants || []);

  // Currency symbols
  const getCurrencySymbol = () => {
    switch (currency) {
      case "NGN": return "₦";
      case "USD": return "$";
      case "EUR": return "€";
      case "GBP": return "£";
      default: return "₦";
    }
  };

  // Format currency input (fintech-style)
  const formatCurrencyInput = (value: string): string => {
    // Remove all non-digit characters
    const digits = value.replace(/\D/g, '');
    if (!digits) return '0.00';
    
    // Convert to number and divide by 100 to get decimal
    const amount = parseInt(digits, 10) / 100;
    return amount.toFixed(2);
  };

  // Handle currency input change
  const handleCurrencyChange = (value: string, setter: (val: string) => void) => {
    const formatted = formatCurrencyInput(value);
    setter(formatted);
  };

  // Generate all variant combinations (Shopify style)
  const generateVariants = (options: Array<{ name: string; values: string[] }>) => {
    if (options.length === 0 || options.some(opt => opt.values.length === 0)) {
      setGeneratedVariants([]);
      return;
    }

    // Generate all combinations
    const combinations: string[][] = [];
    const generate = (current: string[], depth: number) => {
      if (depth === options.length) {
        combinations.push([...current]);
        return;
      }
      for (const value of options[depth].values) {
        current.push(value);
        generate(current, depth + 1);
        current.pop();
      }
    };
    generate([], 0);

    // Create variant objects (without ID - backend will generate)
    const variants = combinations.map((combo, index) => {
      const title = combo.join(' / ');
      const existingVariant = generatedVariants.find(v => v.title === title);
      
      return {
        title,
        price: existingVariant?.price || price,
        compareAtPrice: existingVariant?.compareAtPrice || compareAtPrice,
        costPerItem: existingVariant?.costPerItem || costPerItem,
        inventoryQuantity: existingVariant?.inventoryQuantity || parseInt(inventoryQuantity) || 0,
        sku: existingVariant?.sku || `${sku || 'SKU'}-${index + 1}`,
        option1Name: options[0]?.name || '',
        option1Value: combo[0] || '',
        option2Name: options[1]?.name || '',
        option2Value: combo[1] || '',
        option3Name: options[2]?.name || '',
        option3Value: combo[2] || '',
        isActive: true,
      };
    });

    setGeneratedVariants(variants);
  };

  // Tag Pills Component
  function TagPills({ tags, onTagsChange }: { tags: string; onTagsChange: (tags: string) => void }) {
    const tagArray = tags.split(",").map(t => t.trim()).filter(Boolean);
    
    const removeTag = (index: number) => {
      const newTags = tagArray.filter((_, i) => i !== index);
      onTagsChange(newTags.join(", "));
    };
    
    const addTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" || e.key === ",") {
        e.preventDefault();
        const value = e.currentTarget.value.trim();
        if (value && !tagArray.includes(value)) {
          onTagsChange([...tagArray, value].join(", "));
          e.currentTarget.value = "";
        }
      }
    };

    return (
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2 min-h-[40px] p-2 border border-gray-300 rounded-lg">
          {tagArray.map((tag, index) => (
            <span
              key={index}
              className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800 border border-blue-200"
            >
              {tag}
              <button
                onClick={() => removeTag(index)}
                className="ml-2 text-blue-600 hover:text-blue-800"
              >
                <X size={14} />
              </button>
            </span>
          ))}
          <input
            type="text"
            placeholder={tagArray.length === 0 ? "Vintage, cotton, summer" : "Add tag..."}
            onKeyDown={addTag}
            className="flex-1 min-w-[120px] outline-none bg-transparent text-sm"
          />
        </div>
        <p className="text-xs text-gray-500">Press Enter or comma to add tags</p>
      </div>
    );
  }

  // AI Generator state
  const [aiFeatures, setAiFeatures] = useState("");
  const [aiTone, setAiTone] = useState("expert");
  const [aiInstructions, setAiInstructions] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  // Media upload
  const [showMediaUrl, setShowMediaUrl] = useState(false);
  const [mediaUrl, setMediaUrl] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Calculate profit and margin
  const calculateProfit = () => {
    const priceNum = parseFloat(price) || 0;
    const costNum = parseFloat(costPerItem) || 0;
    return (priceNum - costNum).toFixed(2);
  };

  const calculateMargin = () => {
    const priceNum = parseFloat(price) || 0;
    const costNum = parseFloat(costPerItem) || 0;
    if (priceNum === 0) return "--";
    const margin = ((priceNum - costNum) / priceNum) * 100;
    return `${margin.toFixed(0)}%`;
  };

  const handleGenerateDescription = async () => {
    if (!aiFeatures.trim()) return;

    setIsGenerating(true);
    setError("");

    try {
      // Simulate AI generation (replace with actual API call)
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const generatedDescription = `${title} is perfect for everyday use. It's handmade in small batches using traditional methods and gentle enough for daily use.

Features:
${aiFeatures.split("\n").map((feature) => `• ${feature.trim()}`).join("\n")}

${aiInstructions ? `\n${aiInstructions}` : ""}`;

      setDescription(generatedDescription);
      setShowAIGenerator(false);
      setAiFeatures("");
      setAiInstructions("");
    } catch (err) {
      console.error("Failed to generate description:", err);
      setError("Failed to generate description. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddMedia = () => {
    if (mediaUrl.trim()) {
      setImages([
        ...images,
        {
          imageUrl: mediaUrl,
          altText: title,
          displayOrder: images.length,
          isPrimary: images.length === 0,
        },
      ]);
      setMediaUrl("");
      setShowMediaUrl(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    // Simulate file upload (replace with actual upload logic)
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImages((prev) => [
          ...prev,
          {
            imageUrl: e.target?.result as string,
            altText: title,
            displayOrder: prev.length,
            isPrimary: prev.length === 0,
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setError("Product title is required");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      if (product?.id) {
        // Update existing product - separate product-level and variant-level updates
        
        // 1. Update product-level fields only (NO status, NO images, NO variant fields)
        const productData = {
          title: title.trim(),
          description: description.trim(),
          price: parseFloat(price),
          compareAtPrice: parseFloat(compareAtPrice) || undefined,
          inventoryQuantity: parseInt(inventoryQuantity) || 0,
          tags: tags.split(",").map((t: string) => t.trim()).filter(Boolean),
        };

        console.log("Updating product with data:", productData);
        await productApi.updateProduct(storeId, product.id, productData);

        // Update product status separately
        await productApi.updateProductStatus(storeId, product.id, status as any);

        // 2. Update each variant individually using variant-specific endpoint
        if (generatedVariants.length > 0) {
          for (const variant of generatedVariants) {
            if (variant.id) {
              // Update existing variant - ONLY variant-specific fields
              const variantData = {
                title: variant.title,
                price: variant.price,
                compareAtPrice: variant.compareAtPrice,
                costPerItem: variant.costPerItem,
                inventoryQuantity: variant.inventoryQuantity,
                sku: variant.sku,
                barcode: variant.barcode,
                weight: variant.weight,
                weightUnit: variant.weightUnit,
                option1Name: variant.option1Name,
                option1Value: variant.option1Value,
                option2Name: variant.option2Name,
                option2Value: variant.option2Value,
                option3Name: variant.option3Name,
                option3Value: variant.option3Value,
                isActive: variant.isActive,
                displayOrder: variant.displayOrder,
              };

              console.log("Updating variant with data:", variantData);
              await productApi.updateProductVariant(storeId, product.id, variant.id, variantData);
            }
          }
        }
      } else {
        // Create new product - send all data including variants
        const productData = {
          title: title.trim(),
          description: description.trim(),
          type: selectedProductType,
          status,
          price: parseFloat(price),
          compareAtPrice: parseFloat(compareAtPrice) || undefined,
          costPerItem: parseFloat(costPerItem) || undefined,
          trackQuantity,
          inventoryQuantity: parseInt(inventoryQuantity) || 0,
          continueSelling,
          sku: sku.trim() || undefined,
          variantOptions,
          variants: generatedVariants.map((variant, idx) => ({
            ...variant,
            displayOrder: idx,
          })),
          productCategory: productCategory.trim() || undefined,
          productType: productType.trim() || undefined,
          vendor: vendor.trim() || undefined,
          tags: tags.split(",").map((t: string) => t.trim()).filter(Boolean),
          images: images.map((img, idx) => ({
            ...img,
            displayOrder: idx,
            isPrimary: idx === 0,
          })),
        };

        await productApi.createProduct(storeId, productData);
      }

      onSave();
    } catch (err: any) {
      console.error("Failed to save product:", err);
      const serverMessage = err?.response?.data?.message;
      if (Array.isArray(serverMessage)) {
        setError(serverMessage.join(", "));
      } else {
        setError(serverMessage || "Failed to save product. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-6xl">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={onCancel}
            className="text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-2xl font-bold text-gray-900">
            {product ? "Edit product" : "Add product"}
          </h2>
          {product && (
            <span className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full">
              {product.status}
            </span>
          )}
        </div>
        <div className="flex items-center space-x-3">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          {currentStep === 3 && (
            <Button
              onClick={handleSave}
              disabled={isLoading}
              className="bg-gray-900 hover:bg-gray-800 text-white border-0"
            >
              {isLoading ? "Saving..." : "Save"}
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {/* Step Indicator */}
      <div className="mb-6">
        <div className="flex items-center space-x-4">
          <div className={`flex items-center space-x-2 ${currentStep >= 1 ? 'text-cley-blue' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              currentStep >= 1 ? 'bg-cley-blue text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              1
            </div>
            <span className="text-sm font-medium">Product Details</span>
          </div>
          
          {showDigitalStep && (
            <>
              <div className="flex-1 h-px bg-gray-300"></div>
              <div className={`flex items-center space-x-2 ${currentStep >= 2 ? 'text-cley-blue' : 'text-gray-400'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  currentStep >= 2 ? 'bg-cley-blue text-white' : 'bg-gray-200 text-gray-600'
                }`}>
                  2
                </div>
                <span className="text-sm font-medium">Digital Settings</span>
              </div>
            </>
          )}
          
          <div className="flex-1 h-px bg-gray-300"></div>
          <div className={`flex items-center space-x-2 ${currentStep >= 3 ? 'text-cley-blue' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
              currentStep >= 3 ? 'bg-cley-blue text-white' : 'bg-gray-200 text-gray-600'
            }`}>
              3
            </div>
            <span className="text-sm font-medium">Review & Save</span>
          </div>
        </div>
      </div>

      {/* Step 1: Product Details */}
      {currentStep === 1 && (
        <div className="grid grid-cols-3 gap-6">
          {/* Left Column - Main Content */}
          <div className="col-span-2 space-y-6">
          {/* Title */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="mb-4">
              <Label htmlFor="title" className="text-sm font-medium text-gray-700">
                Title
              </Label>
              <Input
                id="title"
                type="text"
                placeholder="Short sleeve t-shirt"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-2"
              />
            </div>

            {/* Product Type */}
            <div className="mb-4">
              <Label htmlFor="productType" className="text-sm font-medium text-gray-700">
                Product Type
              </Label>
              <Select
                value={selectedProductType}
                onValueChange={(value) => {
                  setSelectedProductType(value);
                  if (value === "digital") {
                    setShowDigitalStep(true);
                  } else {
                    setShowDigitalStep(false);
                  }
                }}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Select product type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="physical">Physical Product</SelectItem>
                  <SelectItem value="digital">Digital Product</SelectItem>
                  <SelectItem value="service">Service</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Description with AI Generator */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <Label htmlFor="description" className="text-sm font-medium text-gray-700">
                  Description
                </Label>
                <button
                  onClick={() => setShowAIGenerator(!showAIGenerator)}
                  className="text-sm text-gray-600 hover:text-gray-900 flex items-center space-x-1"
                >
                  <Sparkles size={14} />
                  <span>Generate text</span>
                </button>
              </div>

              {showAIGenerator && (
                <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                  <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                    <Sparkles size={16} className="mr-2" />
                    Generate product description
                    <HelpCircle size={14} className="ml-2 text-gray-400" />
                  </h4>

                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm text-gray-600">Features and keywords</Label>
                      <Textarea
                        placeholder="Organic cotton, relaxed fit"
                        value={aiFeatures}
                        onChange={(e) => setAiFeatures(e.target.value)}
                        rows={3}
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label className="text-sm text-gray-600">Tone of voice</Label>
                      <Select value={aiTone} onValueChange={setAiTone}>
                        <SelectTrigger className="mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="expert">Expert</SelectItem>
                          <SelectItem value="friendly">Friendly</SelectItem>
                          <SelectItem value="casual">Casual</SelectItem>
                          <SelectItem value="professional">Professional</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label className="text-sm text-gray-600">
                        Special instructions (optional)
                      </Label>
                      <Input
                        placeholder="e.g. Replace some words with emoji"
                        value={aiInstructions}
                        onChange={(e) => setAiInstructions(e.target.value)}
                        className="mt-1"
                      />
                    </div>

                    <Button
                      onClick={handleGenerateDescription}
                      disabled={isGenerating || !aiFeatures.trim()}
                      className="w-full bg-gray-900 hover:bg-gray-800 text-white border-0"
                    >
                      {isGenerating ? "Generating..." : "Generate"}
                    </Button>
                  </div>
                </div>
              )}

              {/* Rich Text Toolbar */}
              <div className="flex items-center space-x-1 mb-2 p-2 bg-gray-50 rounded-lg border border-gray-200">
                <button className="p-2 hover:bg-gray-200 rounded transition-colors">
                  <Bold size={16} className="text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-200 rounded transition-colors">
                  <Italic size={16} className="text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-200 rounded transition-colors">
                  <Underline size={16} className="text-gray-600" />
                </button>
                <div className="w-px h-6 bg-gray-300 mx-1"></div>
                <button className="p-2 hover:bg-gray-200 rounded transition-colors">
                  <List size={16} className="text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-200 rounded transition-colors">
                  <AlignLeft size={16} className="text-gray-600" />
                </button>
                <div className="w-px h-6 bg-gray-300 mx-1"></div>
                <button className="p-2 hover:bg-gray-200 rounded transition-colors">
                  <Link size={16} className="text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-200 rounded transition-colors">
                  <ImageIcon size={16} className="text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-200 rounded transition-colors">
                  <Code size={16} className="text-gray-600" />
                </button>
                <button className="p-2 hover:bg-gray-200 rounded transition-colors">
                  <MoreHorizontal size={16} className="text-gray-600" />
                </button>
              </div>

              <Textarea
                id="description"
                placeholder="Describe your product..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={6}
                className="font-mono text-sm"
              />
            </div>
          </div>

          {/* Media */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <Label className="text-sm font-medium text-gray-700 mb-4 block">Media</Label>

            {images.length > 0 ? (
              <div className="grid grid-cols-4 gap-4 mb-4">
                {images.map((image, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={image.imageUrl}
                      alt={image.altText}
                      className="w-full h-32 object-cover rounded-lg border border-gray-200"
                    />
                    <button
                      onClick={() => handleRemoveImage(index)}
                      className="absolute top-2 right-2 p-1 bg-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X size={14} className="text-gray-600" />
                    </button>
                    {index === 0 && (
                      <span className="absolute top-2 left-2 px-2 py-1 bg-white text-xs font-medium rounded shadow-sm">
                        Primary
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : null}

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
              <div className="space-y-3">
                <div className="flex items-center justify-center space-x-3">
                  <Button
                    onClick={() => fileInputRef.current?.click()}
                    variant="outline"
                    className="font-medium"
                  >
                    <Upload size={16} className="mr-2" />
                    Upload new
                  </Button>
                  <Button
                    onClick={() => setShowMediaUrl(!showMediaUrl)}
                    variant="outline"
                    className="font-medium"
                  >
                    Add from URL
                  </Button>
                </div>
                <p className="text-sm text-gray-500">
                  Accepts images, videos, or 3D models
                </p>
              </div>

              {showMediaUrl && (
                <div className="mt-4 flex items-center space-x-2">
                  <Input
                    type="url"
                    placeholder="https://"
                    value={mediaUrl}
                    onChange={(e) => setMediaUrl(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={handleAddMedia} className="bg-gray-900 hover:bg-gray-800 text-white border-0">
                    Add
                  </Button>
                </div>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              multiple
              className="hidden"
              onChange={handleFileUpload}
            />
          </div>

          {/* Pricing */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <Label className="text-sm font-medium text-gray-700 mb-4 block">Pricing</Label>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Label htmlFor="price" className="text-sm text-gray-600">
                  Price
                </Label>
                <div className="mt-1 flex items-center">
                  <span className="text-gray-500 mr-2">{getCurrencySymbol()}</span>
                  <Input
                    id="price"
                    type="text"
                    value={price}
                    onChange={(e) => handleCurrencyChange(e.target.value, setPrice)}
                    placeholder="0.00"
                    className="flex-1"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="compareAtPrice" className="text-sm text-gray-600 flex items-center">
                  Compare-at price
                  <HelpCircle size={14} className="ml-1 text-gray-400" />
                </Label>
                <div className="mt-1 flex items-center">
                  <span className="text-gray-500 mr-2">{getCurrencySymbol()}</span>
                  <Input
                    id="compareAtPrice"
                    type="text"
                    value={compareAtPrice}
                    onChange={(e) => handleCurrencyChange(e.target.value, setCompareAtPrice)}
                    placeholder="0.00"
                    className="flex-1"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center mb-4">
              <input
                type="checkbox"
                id="chargeTax"
                checked={chargeTax}
                onChange={(e) => setChargeTax(e.target.checked)}
                className="w-4 h-4 text-cley-blue border-gray-300 rounded focus:ring-cley-blue"
              />
              <Label htmlFor="chargeTax" className="ml-2 text-sm text-gray-700">
                Charge tax on this product
              </Label>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="costPerItem" className="text-sm text-gray-600 flex items-center">
                  Cost per item
                  <HelpCircle size={14} className="ml-1 text-gray-400" />
                </Label>
                <div className="mt-1 flex items-center">
                  <span className="text-gray-500 mr-2">{getCurrencySymbol()}</span>
                  <Input
                    id="costPerItem"
                    type="text"
                    value={costPerItem}
                    onChange={(e) => handleCurrencyChange(e.target.value, setCostPerItem)}
                    placeholder="0.00"
                    className="flex-1"
                  />
                </div>
              </div>

              <div>
                <Label className="text-sm text-gray-600">Profit</Label>
                <Input
                  type="text"
                  value={calculateProfit()}
                  disabled
                  className="mt-1 bg-gray-50"
                />
              </div>

              <div>
                <Label className="text-sm text-gray-600">Margin</Label>
                <Input
                  type="text"
                  value={calculateMargin()}
                  disabled
                  className="mt-1 bg-gray-50"
                />
              </div>
            </div>
          </div>

          {/* Inventory */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <Label className="text-sm font-medium text-gray-700 mb-4 block">Inventory</Label>

            <div className="space-y-4">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="trackQuantity"
                  checked={trackQuantity}
                  onChange={(e) => setTrackQuantity(e.target.checked)}
                  className="w-4 h-4 text-cley-blue border-gray-300 rounded focus:ring-cley-blue"
                />
                <Label htmlFor="trackQuantity" className="ml-2 text-sm text-gray-700">
                  Track quantity
                </Label>
              </div>

              {trackQuantity && (
                <div>
                  <Label htmlFor="inventoryQuantity" className="text-sm text-gray-600">
                    Quantity
                  </Label>
                  <Input
                    id="inventoryQuantity"
                    type="number"
                    min="0"
                    value={inventoryQuantity || ''}
                    onChange={(e) => setInventoryQuantity(e.target.value)}
                    placeholder="0"
                    className="mt-1"
                  />
                </div>
              )}

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="continueSelling"
                  checked={continueSelling}
                  onChange={(e) => setContinueSelling(e.target.checked)}
                  className="w-4 h-4 text-cley-blue border-gray-300 rounded focus:ring-cley-blue"
                />
                <Label htmlFor="continueSelling" className="ml-2 text-sm text-gray-700">
                  Continue selling when out of stock
                </Label>
              </div>

              <div>
                <Label htmlFor="sku" className="text-sm text-gray-600">
                  SKU (Stock Keeping Unit)
                </Label>
                <Input
                  id="sku"
                  type="text"
                  placeholder="e.g. SKU-001"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>
          </div>

          {/* Variants - Shopify Style */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <Label className="text-sm font-medium text-gray-700">Variants</Label>
                <p className="text-xs text-gray-500 mt-1">
                  Add options like size or color
                </p>
              </div>
            </div>

            {/* Variant Options */}
            <div className="space-y-4">
              {variantOptions.map((option, optionIndex) => (
                <div key={optionIndex} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <Input
                      placeholder="Option name (e.g., Size, Color)"
                      value={option.name}
                      onChange={(e) => {
                        const newOptions = [...variantOptions];
                        newOptions[optionIndex].name = e.target.value;
                        setVariantOptions(newOptions);
                        generateVariants(newOptions);
                      }}
                      className="flex-1 mr-2"
                    />
                    <Button
                      onClick={() => {
                        const newOptions = variantOptions.filter((_, i) => i !== optionIndex);
                        setVariantOptions(newOptions);
                        generateVariants(newOptions);
                      }}
                      variant="ghost"
                      size="sm"
                      className="text-red-600"
                    >
                      <X size={16} />
                    </Button>
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-xs text-gray-600">Option values</Label>
                    
                    {/* Display value pills */}
                    {option.values.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-2">
                        {option.values.map((value, valueIndex) => (
                          <div key={valueIndex} className="flex items-center px-3 py-1.5 bg-gray-100 rounded-full border border-gray-200">
                            <span className="text-sm text-gray-700">{value}</span>
                            <button
                              onClick={() => {
                                const newOptions = [...variantOptions];
                                newOptions[optionIndex].values = option.values.filter((_, i) => i !== valueIndex);
                                setVariantOptions(newOptions);
                                generateVariants(newOptions);
                              }}
                              className="ml-2 text-gray-500 hover:text-gray-700"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Input to add new value */}
                    <Input
                      placeholder={`Add ${option.name || 'option'} value (press Enter)`}
                      className="w-full"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const value = e.currentTarget.value.trim();
                          if (value && !option.values.includes(value)) {
                            const newOptions = [...variantOptions];
                            newOptions[optionIndex].values.push(value);
                            setVariantOptions(newOptions);
                            generateVariants(newOptions);
                            e.currentTarget.value = '';
                          }
                        }
                      }}
                    />
                    <p className="text-xs text-gray-500">Press Enter to add value</p>
                  </div>
                </div>
              ))}

              {variantOptions.length < 3 && (
                <Button
                  onClick={() => {
                    setVariantOptions([...variantOptions, { name: '', values: [] }]);
                  }}
                  variant="outline"
                  size="sm"
                  className="w-full"
                >
                  + Add another option
                </Button>
              )}
            </div>

            {/* Generated Variants Table */}
            {generatedVariants.length > 0 && (
              <div className="mt-6">
                <div className="mb-3">
                  <Label className="text-sm font-medium text-gray-700">
                    Preview
                  </Label>
                  <p className="text-xs text-gray-500 mt-1">
                    {generatedVariants.length} variant{generatedVariants.length !== 1 ? 's' : ''} will be created
                  </p>
                </div>
                
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50 border-b border-gray-200">
                        <tr>
                          <th className="text-left p-3 font-medium text-gray-700 min-w-[200px]">Variant</th>
                          <th className="text-left p-3 font-medium text-gray-700 min-w-[140px]">Price</th>
                          <th className="text-left p-3 font-medium text-gray-700 min-w-[150px]">Available</th>
                          <th className="text-left p-3 font-medium text-gray-700 min-w-[100px]">On hand</th>
                          <th className="text-left p-3 font-medium text-gray-700 min-w-[150px]">SKU</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {generatedVariants.map((variant, index) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="p-3 font-medium text-gray-900">{variant.title}</td>
                            <td className="p-3">
                              <div className="flex items-center">
                                <span className="text-gray-500 mr-1 text-sm">{getCurrencySymbol()}</span>
                                <Input
                                  type="text"
                                  value={variant.price}
                                  onChange={(e) => {
                                    const newVariants = [...generatedVariants];
                                    const formatted = formatCurrencyInput(e.target.value);
                                    newVariants[index].price = formatted;
                                    setGeneratedVariants(newVariants);
                                  }}
                                  placeholder="0.00"
                                  className="w-28 h-8"
                                />
                              </div>
                            </td>
                            <td className="p-3">
                              <Input
                                type="number"
                                min="0"
                                value={variant.inventoryQuantity || ''}
                                onChange={(e) => {
                                  const newVariants = [...generatedVariants];
                                  newVariants[index].inventoryQuantity = parseInt(e.target.value) || 0;
                                  setGeneratedVariants(newVariants);
                                }}
                                placeholder="0"
                                className="w-20 h-8"
                              />
                            </td>
                            <td className="p-3">
                              <span className="text-gray-600">{variant.inventoryQuantity}</span>
                            </td>
                            <td className="p-3">
                              <Input
                                type="text"
                                value={variant.sku || ''}
                                onChange={(e) => {
                                  const newVariants = [...generatedVariants];
                                  newVariants[index].sku = e.target.value;
                                  setGeneratedVariants(newVariants);
                                }}
                                placeholder="SKU"
                                className="w-32 h-8"
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column - Status & Organization */}
        <div className="space-y-6">
          {/* Currency Configuration */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <Label htmlFor="currency" className="text-sm font-medium text-gray-700 mb-2 block">
              Currency
            </Label>
            <Select value={currency} onValueChange={setCurrency}>
              <SelectTrigger id="currency">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="NGN">Nigerian Naira (₦)</SelectItem>
                <SelectItem value="USD">US Dollar ($)</SelectItem>
                <SelectItem value="EUR">Euro (€)</SelectItem>
                <SelectItem value="GBP">British Pound (£)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Status */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <Label htmlFor="status" className="text-sm font-medium text-gray-700 mb-2 block">
              Status
            </Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger id="status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Publishing */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <Label className="text-sm font-medium text-gray-700">Publishing</Label>
              <button className="text-gray-400 hover:text-gray-600">
                <MoreHorizontal size={16} />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <p className="font-medium text-gray-700 mb-2">Sales channels</p>
                <div className="space-y-2">
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="onlineStore"
                      name="salesChannel"
                      defaultChecked
                      className="w-4 h-4 text-cley-blue border-gray-300 focus:ring-cley-blue"
                    />
                    <Label htmlFor="onlineStore" className="ml-2 text-gray-600">
                      Online Store
                    </Label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="shop"
                      name="salesChannel"
                      className="w-4 h-4 text-cley-blue border-gray-300 focus:ring-cley-blue"
                    />
                    <Label htmlFor="shop" className="ml-2 text-gray-600">
                      Shop
                    </Label>
                  </div>
                  <div className="flex items-center">
                    <input
                      type="radio"
                      id="pos"
                      name="salesChannel"
                      className="w-4 h-4 text-cley-blue border-gray-300 focus:ring-cley-blue"
                    />
                    <Label htmlFor="pos" className="ml-2 text-gray-600">
                      Point of Sale
                    </Label>
                  </div>
                </div>
              </div>

              <div>
                <p className="font-medium text-gray-700 mb-1">Markets</p>
                <p className="text-gray-600">International</p>
              </div>
            </div>
          </div>

          {/* Product organization */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center mb-4">
              <Label className="text-sm font-medium text-gray-700">Product organization</Label>
              <HelpCircle size={14} className="ml-2 text-gray-400" />
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="productCategory" className="text-sm text-gray-600">
                  Product category
                </Label>
                <Input
                  id="productCategory"
                  type="text"
                  placeholder="Search"
                  value={productCategory}
                  onChange={(e) => setProductCategory(e.target.value)}
                  className="mt-1"
                />
                <p className="text-xs text-gray-500 mt-1">Product category for organization</p>
              </div>

              <div>
                <Label htmlFor="productType" className="text-sm text-gray-600">
                  Product type
                </Label>
                <Input
                  id="productType"
                  type="text"
                  placeholder="Add custom category"
                  value={productType}
                  onChange={(e) => setProductType(e.target.value)}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="vendor" className="text-sm text-gray-600">
                  Vendor
                </Label>
                <Input
                  id="vendor"
                  type="text"
                  placeholder=""
                  value={vendor}
                  onChange={(e) => setVendor(e.target.value)}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="collections" className="text-sm text-gray-600">
                  Collections
                </Label>
                <Input
                  id="collections"
                  type="text"
                  placeholder=""
                  value={collections}
                  onChange={(e) => setCollections(e.target.value)}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="tags" className="text-sm text-gray-600">
                  Tags
                </Label>
                <TagPills tags={tags} onTagsChange={setTags} />
              </div>
            </div>
          </div>
        </div>

        {/* Step Navigation */}
        <div className="col-span-2 mt-6 flex justify-between">
          <Button
            variant="outline"
            onClick={onCancel}
            className="text-gray-600"
          >
            Cancel
          </Button>
          <div className="flex space-x-3">
            <Button
              onClick={() => {
                if (!title.trim()) {
                  setError("Product title is required");
                  return;
                }
                if (showDigitalStep) {
                  setCurrentStep(2);
                } else {
                  setCurrentStep(3);
                }
              }}
              className="bg-cley-blue hover:bg-blue-700 text-white"
            >
              {showDigitalStep ? "Next: Digital Settings" : "Review & Save"}
            </Button>
          </div>
        </div>
      </div>
      )}

      {/* Step 2: Digital Settings */}
      {currentStep === 2 && showDigitalStep && (
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Digital Product Settings</h2>
            <p className="text-gray-600">Configure access controls and security for your digital product</p>
          </div>

          <DigitalProductUpload
            storeId={storeId}
            productId={product?.id || ""}
            onUploadComplete={() => {
              setCurrentStep(3);
            }}
          />

          {/* Step Navigation */}
          <div className="mt-8 flex justify-between">
            <Button
              variant="outline"
              onClick={() => setCurrentStep(1)}
              className="text-gray-600"
            >
              ← Back to Product Details
            </Button>
            <Button
              onClick={() => setCurrentStep(3)}
              className="bg-cley-blue hover:bg-blue-700 text-white"
            >
              Review & Save →
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Review & Save */}
      {currentStep === 3 && (
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Review & Save</h2>
            <p className="text-gray-600">Review your product details before saving</p>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Product Information</h3>
                <div className="space-y-2 text-sm">
                  <div><span className="font-medium">Title:</span> {title}</div>
                  <div><span className="font-medium">Type:</span> {selectedProductType}</div>
                  <div><span className="font-medium">Price:</span> {getCurrencySymbol()}{price}</div>
                  <div><span className="font-medium">Status:</span> {status}</div>
                </div>
              </div>
              
              {selectedProductType === "digital" && digitalProduct && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold text-gray-900">Digital Settings</h3>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentStep(2)}
                      className="text-cley-blue border-cley-blue hover:bg-blue-50"
                    >
                      Edit Settings
                    </Button>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div><span className="font-medium">File:</span> {digitalProduct.fileName}</div>
                    <div><span className="font-medium">Access Control:</span> {digitalProduct.accessControlType}</div>
                    <div><span className="font-medium">Max Downloads:</span> {digitalProduct.maxDownloads}</div>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t">
              <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
              <p className="text-sm text-gray-600">{description || "No description provided"}</p>
            </div>
          </div>

          {/* Step Navigation */}
          <div className="mt-8 flex justify-between">
            <Button
              variant="outline"
              onClick={() => setCurrentStep(showDigitalStep ? 2 : 1)}
              className="text-gray-600"
            >
              ← Back
            </Button>
            <Button
              onClick={handleSave}
              disabled={isLoading}
              className="bg-cley-blue hover:bg-blue-700 text-white"
            >
              {isLoading ? "Saving..." : "Save Product"}
            </Button>
          </div>
        </div>
      )}

    </div>
  );
}

