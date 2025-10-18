"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "@/hooks/use-toast";
import { digitalProductApi } from "@/lib/api";
import { 
  Download, 
  Eye, 
  Lock, 
  Clock, 
  AlertTriangle,
  FileText,
  Music,
  Video,
  Archive,
  GraduationCap,
  Palette
} from "lucide-react";

interface DigitalProductViewerProps {
  accessToken: string;
  productTitle?: string;
  customerEmail?: string;
}

const DIGITAL_TYPE_ICONS = {
  ebook: FileText,
  audio: Music,
  video: Video,
  software: Archive,
  course: GraduationCap,
  template: Palette,
};

export function DigitalProductViewer({ accessToken, productTitle, customerEmail }: DigitalProductViewerProps) {
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [accessInfo, setAccessInfo] = useState<any>(null);
  const [deviceFingerprint, setDeviceFingerprint] = useState("");

  useEffect(() => {
    // Generate device fingerprint
    const generateFingerprint = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      ctx?.fillText('Device fingerprint', 10, 10);
      const fingerprint = canvas.toDataURL() + navigator.userAgent + screen.width + screen.height;
      return btoa(fingerprint).substring(0, 32);
    };

    setDeviceFingerprint(generateFingerprint());
  }, []);

  const handleAccess = async () => {
    setLoading(true);
    setError("");

    try {
      const params = {
        password: password || undefined,
        deviceFingerprint,
      };

      const response = await digitalProductApi.getDigitalAccess(accessToken, params);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Access denied");
      }

      // Handle different content types
      const contentType = response.headers.get('content-type');
      
      if (contentType?.includes('application/pdf')) {
        // Display PDF in new tab
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank');
      } else if (contentType?.includes('image/')) {
        // Display image
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        window.open(url, '_blank');
      } else {
        // Trigger download for other file types
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = productTitle || 'digital-product';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }

      toast({
        title: "Access granted",
        description: "Your digital product is now available.",
      });

    } catch (err: any) {
      console.error("Access failed:", err);
      setError(err.message || "Failed to access digital product");
      toast({
        title: "Access denied",
        description: err.message || "Failed to access digital product",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    setLoading(true);
    setError("");

    try {
      const params = {
        password: password || undefined,
        deviceFingerprint,
      };

      const response = await digitalProductApi.downloadDigitalProduct(accessToken, params);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Download failed");
      }

      // Trigger download
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = productTitle || 'digital-product';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Download started",
        description: "Your digital product is being downloaded.",
      });

    } catch (err: any) {
      console.error("Download failed:", err);
      setError(err.message || "Failed to download digital product");
      toast({
        title: "Download failed",
        description: err.message || "Failed to download digital product",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4">
      <Card>
        <CardHeader className="text-center">
          <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="h-8 w-8 text-purple-600" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">
            Access Your Digital Product
          </CardTitle>
          <CardDescription>
            {productTitle || "Your digital product is ready for download"}
          </CardDescription>
          {customerEmail && (
            <p className="text-sm text-gray-600 mt-2">
              Access granted for: {customerEmail}
            </p>
          )}
        </CardHeader>

        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Access Information */}
          {accessInfo && (
            <div className="bg-gray-50 rounded-lg p-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600">Downloads remaining:</span>
                <span className="font-medium">{accessInfo.downloadsRemaining}</span>
              </div>
              {accessInfo.expiresAt && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Expires:</span>
                  <span className="font-medium">{new Date(accessInfo.expiresAt).toLocaleDateString()}</span>
                </div>
              )}
            </div>
          )}

          {/* Password Input */}
          <div>
            <Label htmlFor="password" className="text-sm font-medium">
              Access Password (if required)
            </Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1"
              placeholder="Enter password if required"
            />
          </div>

          {/* Access Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={handleAccess}
              disabled={loading}
              className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Loading...
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4 mr-2" />
                  View Product
                </>
              )}
            </Button>

            <Button
              onClick={handleDownload}
              disabled={loading}
              variant="outline"
              className="flex-1 border-purple-200 text-purple-700 hover:bg-purple-50"
            >
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>

          {/* Security Notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start space-x-3">
              <Lock className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-blue-900 mb-1">Secure Access</p>
                <p className="text-blue-700">
                  This digital product is protected by secure access controls. Your access is tracked for security purposes.
                </p>
              </div>
            </div>
          </div>

          {/* Terms and Conditions */}
          <div className="text-xs text-gray-500 text-center space-y-1">
            <p>By accessing this digital product, you agree to the terms of use.</p>
            <p>Sharing access tokens or redistributing content is prohibited.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
