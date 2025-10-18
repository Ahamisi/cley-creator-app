"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { digitalProductApi } from "@/lib/api";
import { 
  Upload, 
  FileText, 
  Music, 
  Video, 
  Archive, 
  GraduationCap, 
  Palette,
  Shield,
  Eye,
  Download,
  Clock,
  Users,
  Lock,
  Globe,
  Smartphone
} from "lucide-react";

interface DigitalProductUploadProps {
  storeId: string;
  productId: string;
  onUploadComplete: () => void;
}

const DIGITAL_TYPES = [
  { value: "ebook", label: "Ebook", icon: FileText, description: "PDF, EPUB, MOBI files" },
  { value: "audio", label: "Audio", icon: Music, description: "MP3, WAV, M4A files" },
  { value: "video", label: "Video", icon: Video, description: "MP4, AVI, MOV files" },
  { value: "software", label: "Software", icon: Archive, description: "ZIP, EXE, DMG files" },
  { value: "course", label: "Course", icon: GraduationCap, description: "Course materials, bundles" },
  { value: "template", label: "Template", icon: Palette, description: "Design templates, resources" },
];

const ACCESS_CONTROL_TYPES = [
  { value: "email_only", label: "Email Only", description: "Simple access via email verification" },
  { value: "password_protected", label: "Password Protected", description: "Password required for access" },
  { value: "time_limited", label: "Time Limited", description: "Access expires after time" },
  { value: "download_limited", label: "Download Limited", description: "Limited number of downloads" },
  { value: "single_use", label: "Single Use", description: "One-time access only" },
  { value: "subscription", label: "Subscription", description: "Ongoing access" },
];

export function DigitalProductUpload({ storeId, productId, onUploadComplete }: DigitalProductUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Digital product configuration
  const [config, setConfig] = useState({
    digitalType: "ebook",
    accessControlType: "email_only",
    accessPassword: "",
    accessDurationHours: 24,
    maxDownloads: 3,
    maxConcurrentUsers: 1,
    watermarkEnabled: true,
    watermarkText: "Customer: {{customerEmail}}",
    autoDeliver: true,
    deliveryEmailTemplate: "ebook_delivery",
    deliverySubject: "Your digital product is ready!",
    ipRestriction: false,
    allowedIps: "",
    deviceFingerprinting: true,
    preventScreenshots: false,
    preventPrinting: true,
    preventCopying: true,
    viewerType: "pdf",
    allowZoom: true,
    allowFullscreen: true,
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file size (100MB limit)
      if (file.size > 100 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "File size must be less than 100MB",
          variant: "destructive",
        });
        return;
      }

      // Auto-detect digital type based on file extension
      const extension = file.name.split('.').pop()?.toLowerCase();
      let detectedType = "ebook";
      
      if (['pdf', 'epub', 'mobi'].includes(extension || '')) {
        detectedType = "ebook";
      } else if (['mp3', 'wav', 'm4a'].includes(extension || '')) {
        detectedType = "audio";
      } else if (['mp4', 'avi', 'mov'].includes(extension || '')) {
        detectedType = "video";
      } else if (['zip', 'exe', 'dmg'].includes(extension || '')) {
        detectedType = "software";
      }

      setConfig(prev => ({ ...prev, digitalType: detectedType }));
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast({
        title: "No file selected",
        description: "Please select a file to upload",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);

    try {
      // Demo upload - simulate API call since backend isn't ready yet
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate successful upload
      console.log("Demo Upload Data:", {
        file: selectedFile,
        storeId,
        productId,
        config
      });
      
      toast({
        title: "Demo Upload Successful! 🎉",
        description: `Your ${config.digitalType} "${selectedFile.name}" has been uploaded and configured successfully. This is a demo - backend endpoints will be connected later.`,
      });

      onUploadComplete();
    } catch (error: any) {
      console.error("Upload failed:", error);
      toast({
        title: "Upload failed",
        description: error?.response?.data?.message || "Failed to upload digital product",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Digital Product</h2>
        <p className="text-gray-600">Upload your digital file and configure access controls</p>
      </div>

      <div className="space-y-8">

        {/* File Upload Section */}
        <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Upload className="h-5 w-5" />
                <span>File Upload</span>
              </CardTitle>
              <CardDescription>
                Select your digital file and configure basic settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* File Upload */}
              <div>
                <Label className="text-sm font-medium">Digital File</Label>
                <div className="mt-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFileSelect}
                    accept=".pdf,.epub,.mobi,.mp3,.wav,.m4a,.mp4,.avi,.mov,.zip,.exe,.dmg"
                    className="hidden"
                  />
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full h-20 border-2 border-dashed border-gray-300 hover:border-gray-400"
                  >
                    <div className="text-center">
                      <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                      <p className="text-sm text-gray-600">
                        {selectedFile ? selectedFile.name : "Click to upload digital file"}
                      </p>
                      {selectedFile && (
                        <p className="text-xs text-gray-500 mt-1">
                          {formatFileSize(selectedFile.size)}
                        </p>
                      )}
                    </div>
                  </Button>
                </div>
              </div>

              {/* Digital Type */}
              <div>
                <Label className="text-sm font-medium">Product Type</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
                  {DIGITAL_TYPES.map((type) => {
                    const Icon = type.icon;
                    return (
                      <button
                        key={type.value}
                        onClick={() => setConfig(prev => ({ ...prev, digitalType: type.value }))}
                        className={`p-4 border rounded-lg text-left transition-colors ${
                          config.digitalType === type.value
                            ? 'border-cley-blue bg-blue-50 text-cley-blue'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <Icon className="h-6 w-6 mb-2" />
                        <div className="font-medium text-sm">{type.label}</div>
                        <div className="text-xs text-gray-500">{type.description}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>

        {/* Access Control Section */}
        <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Access Control</span>
              </CardTitle>
              <CardDescription>
                Configure how customers access your digital product
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Access Control Type */}
              <div>
                <Label className="text-sm font-medium">Access Control Type</Label>
                <Select 
                  value={config.accessControlType} 
                  onValueChange={(value) => setConfig(prev => ({ ...prev, accessControlType: value }))}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ACCESS_CONTROL_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <div>
                          <div className="font-medium">{type.label}</div>
                          <div className="text-xs text-gray-500">{type.description}</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Password Protection */}
              {config.accessControlType === "password_protected" && (
                <div>
                  <Label className="text-sm font-medium">Access Password</Label>
                  <Input
                    value={config.accessPassword}
                    onChange={(e) => setConfig(prev => ({ ...prev, accessPassword: e.target.value }))}
                    className="mt-1"
                    placeholder="Enter password for access"
                    type="password"
                  />
                </div>
              )}

              {/* Time Limited */}
              {config.accessControlType === "time_limited" && (
                <div>
                  <Label className="text-sm font-medium">Access Duration (Hours)</Label>
                  <Input
                    type="number"
                    value={config.accessDurationHours}
                    onChange={(e) => setConfig(prev => ({ ...prev, accessDurationHours: parseInt(e.target.value) }))}
                    className="mt-1"
                    min="1"
                    max="8760"
                  />
                </div>
              )}

              {/* Download Limits */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Max Downloads</Label>
                  <Input
                    type="number"
                    value={config.maxDownloads}
                    onChange={(e) => setConfig(prev => ({ ...prev, maxDownloads: parseInt(e.target.value) }))}
                    className="mt-1"
                    min="1"
                    max="100"
                  />
                </div>

                <div>
                  <Label className="text-sm font-medium">Max Concurrent Users</Label>
                  <Input
                    type="number"
                    value={config.maxConcurrentUsers}
                    onChange={(e) => setConfig(prev => ({ ...prev, maxConcurrentUsers: parseInt(e.target.value) }))}
                    className="mt-1"
                    min="1"
                    max="10"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

        {/* Security Section */}
        <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Lock className="h-5 w-5" />
                <span>Security & Protection</span>
              </CardTitle>
              <CardDescription>
                Configure security features to protect your content
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Watermarking */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-sm font-medium">Enable Watermarking</Label>
                    <p className="text-xs text-gray-500">Add customer information to files</p>
                  </div>
                  <Switch
                    checked={config.watermarkEnabled}
                    onCheckedChange={(checked) => setConfig(prev => ({ ...prev, watermarkEnabled: checked }))}
                  />
                </div>

                {config.watermarkEnabled && (
                  <div>
                    <Label className="text-sm font-medium">Watermark Text</Label>
                    <Input
                      value={config.watermarkText}
                      onChange={(e) => setConfig(prev => ({ ...prev, watermarkText: e.target.value }))}
                      className="mt-1"
                      placeholder="Customer: {{customerEmail}}"
                    />
                  </div>
                )}
              </div>

              {/* Protection Features */}
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Content Protection</h4>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Eye className="h-4 w-4" />
                    <div>
                      <Label className="text-sm font-medium">Prevent Screenshots</Label>
                      <p className="text-xs text-gray-500">Block screenshot attempts</p>
                    </div>
                  </div>
                  <Switch
                    checked={config.preventScreenshots}
                    onCheckedChange={(checked) => setConfig(prev => ({ ...prev, preventScreenshots: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Download className="h-4 w-4" />
                    <div>
                      <Label className="text-sm font-medium">Prevent Printing</Label>
                      <p className="text-xs text-gray-500">Disable print functionality</p>
                    </div>
                  </div>
                  <Switch
                    checked={config.preventPrinting}
                    onCheckedChange={(checked) => setConfig(prev => ({ ...prev, preventPrinting: checked }))}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Lock className="h-4 w-4" />
                    <div>
                      <Label className="text-sm font-medium">Prevent Copying</Label>
                      <p className="text-xs text-gray-500">Disable copy/paste functionality</p>
                    </div>
                  </div>
                  <Switch
                    checked={config.preventCopying}
                    onCheckedChange={(checked) => setConfig(prev => ({ ...prev, preventCopying: checked }))}
                  />
                </div>
              </div>

              {/* Device Fingerprinting */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Smartphone className="h-4 w-4" />
                  <div>
                    <Label className="text-sm font-medium">Device Fingerprinting</Label>
                    <p className="text-xs text-gray-500">Track and limit device access</p>
                  </div>
                </div>
                <Switch
                  checked={config.deviceFingerprinting}
                  onCheckedChange={(checked) => setConfig(prev => ({ ...prev, deviceFingerprinting: checked }))}
                />
              </div>
            </CardContent>
          </Card>

        {/* Delivery Section */}
        <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Globe className="h-5 w-5" />
                <span>Delivery & Email</span>
              </CardTitle>
              <CardDescription>
                Configure automatic delivery and email settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Auto Delivery */}
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm font-medium">Auto Delivery</Label>
                  <p className="text-xs text-gray-500">Automatically send delivery email after purchase</p>
                </div>
                <Switch
                  checked={config.autoDeliver}
                  onCheckedChange={(checked) => setConfig(prev => ({ ...prev, autoDeliver: checked }))}
                />
              </div>

              {/* Email Settings */}
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-medium">Email Subject</Label>
                  <Input
                    value={config.deliverySubject}
                    onChange={(e) => setConfig(prev => ({ ...prev, deliverySubject: e.target.value }))}
                    className="mt-1"
                    placeholder="Your digital product is ready!"
                  />
                </div>

                <div>
                  <Label className="text-sm font-medium">Email Template</Label>
                  <Select 
                    value={config.deliveryEmailTemplate} 
                    onValueChange={(value) => setConfig(prev => ({ ...prev, deliveryEmailTemplate: value }))}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ebook_delivery">Ebook Delivery</SelectItem>
                      <SelectItem value="course_delivery">Course Delivery</SelectItem>
                      <SelectItem value="software_delivery">Software Delivery</SelectItem>
                      <SelectItem value="custom">Custom Template</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
      </div>

      {/* Upload Button */}
      <div className="flex justify-center">
        <Button
          onClick={handleUpload}
          disabled={!selectedFile || isUploading}
          className="bg-cley-blue hover:bg-blue-700 text-white px-8 py-3"
          size="lg"
        >
          {isUploading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Uploading...
            </>
          ) : (
            <>
              <Upload className="h-4 w-4 mr-2" />
              Upload Digital Product
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
