"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { digitalProductApi } from "@/lib/api";
import { 
  FileText, 
  Settings, 
  BarChart3, 
  Users, 
  Download, 
  Eye, 
  Clock,
  Shield,
  Mail,
  RefreshCw,
  AlertTriangle
} from "lucide-react";

interface DigitalProductManagementProps {
  storeId: string;
  productId: string;
}

interface AccessRecord {
  id: string;
  customerEmail: string;
  customerName: string;
  accessType: string;
  status: string;
  accessCount: number;
  downloadCount: number;
  lastAccessedAt: string;
  expiresAt: string | null;
  createdAt: string;
}

export function DigitalProductManagement({ storeId, productId }: DigitalProductManagementProps) {
  const [digitalProduct, setDigitalProduct] = useState<any>(null);
  const [analytics, setAnalytics] = useState<any>(null);
  const [accessRecords, setAccessRecords] = useState<AccessRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showRevokeModal, setShowRevokeModal] = useState(false);
  const [selectedAccessId, setSelectedAccessId] = useState<string>("");
  const [revokeReason, setRevokeReason] = useState("");

  // Configuration state
  const [config, setConfig] = useState({
    accessControlType: "",
    accessPassword: "",
    maxDownloads: 3,
    watermarkEnabled: false,
    autoDeliver: true,
    deliverySubject: "",
    preventPrinting: true,
    preventCopying: true,
    isActive: true,
    accessDurationHours: 24,
    watermarkText: "",
    ipRestriction: false,
    deviceFingerprinting: true,
    preventScreenshots: false,
    viewerType: "pdf",
    allowZoom: true,
    allowFullscreen: true,
  });

  useEffect(() => {
    fetchDigitalProductData();
  }, [storeId, productId]);

  const fetchDigitalProductData = async () => {
    setIsLoading(true);
    try {
      const [productResponse, analyticsResponse, accessResponse] = await Promise.all([
        digitalProductApi.getDigitalProduct(storeId, productId),
        digitalProductApi.getDigitalProductAnalytics(storeId, productId),
        digitalProductApi.getAccessRecords(storeId, productId)
      ]);

      setDigitalProduct(productResponse.digitalProduct);
      setAnalytics(analyticsResponse.analytics);
      setAccessRecords(accessResponse.accessRecords);

      // Set configuration state
      const product = productResponse.digitalProduct;
      setConfig({
        accessControlType: product.accessControlType,
        accessPassword: product.accessPassword || "",
        maxDownloads: product.maxDownloads,
        watermarkEnabled: product.watermarkEnabled,
        autoDeliver: product.autoDeliver,
        deliverySubject: product.deliverySubject,
        preventPrinting: product.preventPrinting,
        preventCopying: product.preventCopying,
        isActive: product.isActive,
        accessDurationHours: product.accessDurationHours || 24,
        watermarkText: product.watermarkText || "",
        ipRestriction: product.ipRestriction,
        deviceFingerprinting: product.deviceFingerprinting,
        preventScreenshots: product.preventScreenshots,
        viewerType: product.viewerType,
        allowZoom: product.viewerConfig?.allowZoom || true,
        allowFullscreen: product.viewerConfig?.allowFullscreen || true,
      });
    } catch (error) {
      console.error("Failed to fetch digital product data:", error);
      toast({
        title: "Error",
        description: "Failed to load digital product data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateSettings = async () => {
    setIsUpdating(true);
    try {
      const updateData = {
        accessControlType: config.accessControlType,
        accessPassword: config.accessPassword,
        maxDownloads: config.maxDownloads,
        watermarkEnabled: config.watermarkEnabled,
        autoDeliver: config.autoDeliver,
        deliverySubject: config.deliverySubject,
        preventPrinting: config.preventPrinting,
        preventCopying: config.preventCopying,
        isActive: config.isActive,
        accessDurationHours: config.accessDurationHours,
        watermarkText: config.watermarkText,
        ipRestriction: config.ipRestriction,
        deviceFingerprinting: config.deviceFingerprinting,
        preventScreenshots: config.preventScreenshots,
        viewerType: config.viewerType,
        viewerConfig: {
          allowZoom: config.allowZoom,
          allowFullscreen: config.allowFullscreen,
        },
      };

      await digitalProductApi.updateDigitalProduct(storeId, productId, updateData);
      
      toast({
        title: "Settings updated",
        description: "Digital product settings have been updated successfully.",
      });

      await fetchDigitalProductData();
    } catch (error: any) {
      console.error("Failed to update settings:", error);
      toast({
        title: "Error",
        description: error?.response?.data?.message || "Failed to update settings",
        variant: "destructive",
      });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleRevokeAccess = async () => {
    if (!selectedAccessId || !revokeReason.trim()) {
      toast({
        title: "Error",
        description: "Please provide a reason for revoking access",
        variant: "destructive",
      });
      return;
    }

    try {
      await digitalProductApi.revokeAccess(selectedAccessId, { reason: revokeReason });
      
      toast({
        title: "Access revoked",
        description: "Customer access has been revoked successfully.",
      });

      setShowRevokeModal(false);
      setSelectedAccessId("");
      setRevokeReason("");
      await fetchDigitalProductData();
    } catch (error: any) {
      console.error("Failed to revoke access:", error);
      toast({
        title: "Error",
        description: error?.response?.data?.message || "Failed to revoke access",
        variant: "destructive",
      });
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'expired':
        return 'bg-yellow-100 text-yellow-800';
      case 'revoked':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cley-blue mx-auto mb-4"></div>
          <p className="text-gray-600">Loading digital product data...</p>
        </div>
      </div>
    );
  }

  if (!digitalProduct) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="text-center py-8">
          <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Digital Product Found</h3>
          <p className="text-gray-600">This product doesn't have a digital file uploaded yet.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Digital Product Management</h2>
          <p className="text-gray-600">{digitalProduct.fileName}</p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge className={digitalProduct.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
            {digitalProduct.isActive ? 'Active' : 'Inactive'}
          </Badge>
          <Button
            onClick={fetchDigitalProductData}
            variant="outline"
            size="sm"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Download className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{analytics?.totalDownloads || 0}</p>
                <p className="text-sm text-gray-600">Total Downloads</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Eye className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{analytics?.totalViews || 0}</p>
                <p className="text-sm text-gray-600">Total Views</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Users className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{analytics?.uniqueUsers || 0}</p>
                <p className="text-sm text-gray-600">Unique Users</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <Clock className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{analytics?.activeAccess || 0}</p>
                <p className="text-sm text-gray-600">Active Access</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="settings" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="settings">Settings</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="access">Access Records</TabsTrigger>
        </TabsList>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-5 w-5" />
                <span>Digital Product Settings</span>
              </CardTitle>
              <CardDescription>
                Configure access controls and security settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">File Name</Label>
                  <p className="text-sm text-gray-600 mt-1">{digitalProduct.fileName}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">File Size</Label>
                  <p className="text-sm text-gray-600 mt-1">{formatFileSize(digitalProduct.fileSize)}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Digital Type</Label>
                  <p className="text-sm text-gray-600 mt-1 capitalize">{digitalProduct.digitalType}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Access Control</Label>
                  <p className="text-sm text-gray-600 mt-1 capitalize">
                    {digitalProduct.accessControlType.replace('_', ' ')}
                  </p>
                </div>
              </div>

              {/* Access Control Settings */}
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Access Control</h4>
                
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

                  {config.accessControlType === "password_protected" && (
                    <div>
                      <Label className="text-sm font-medium">Access Password</Label>
                      <Input
                        value={config.accessPassword}
                        onChange={(e) => setConfig(prev => ({ ...prev, accessPassword: e.target.value }))}
                        className="mt-1"
                        type="password"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Security Settings */}
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Security Settings</h4>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-medium">Watermarking</Label>
                      <p className="text-xs text-gray-500">Add customer information to files</p>
                    </div>
                    <Switch
                      checked={config.watermarkEnabled}
                      onCheckedChange={(checked) => setConfig(prev => ({ ...prev, watermarkEnabled: checked }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-medium">Prevent Printing</Label>
                      <p className="text-xs text-gray-500">Disable print functionality</p>
                    </div>
                    <Switch
                      checked={config.preventPrinting}
                      onCheckedChange={(checked) => setConfig(prev => ({ ...prev, preventPrinting: checked }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-medium">Prevent Copying</Label>
                      <p className="text-xs text-gray-500">Disable copy/paste functionality</p>
                    </div>
                    <Switch
                      checked={config.preventCopying}
                      onCheckedChange={(checked) => setConfig(prev => ({ ...prev, preventCopying: checked }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-medium">Device Fingerprinting</Label>
                      <p className="text-xs text-gray-500">Track and limit device access</p>
                    </div>
                    <Switch
                      checked={config.deviceFingerprinting}
                      onCheckedChange={(checked) => setConfig(prev => ({ ...prev, deviceFingerprinting: checked }))}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-sm font-medium">Active Status</Label>
                      <p className="text-xs text-gray-500">Enable/disable digital product</p>
                    </div>
                    <Switch
                      checked={config.isActive}
                      onCheckedChange={(checked) => setConfig(prev => ({ ...prev, isActive: checked }))}
                    />
                  </div>
                </div>
              </div>

              {/* Auto Delivery */}
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">Email Delivery</h4>
                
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

                {config.autoDeliver && (
                  <div>
                    <Label className="text-sm font-medium">Email Subject</Label>
                    <Input
                      value={config.deliverySubject}
                      onChange={(e) => setConfig(prev => ({ ...prev, deliverySubject: e.target.value }))}
                      className="mt-1"
                    />
                  </div>
                )}
              </div>

              {/* Save Button */}
              <div className="flex justify-end pt-4 border-t">
                <Button
                  onClick={handleUpdateSettings}
                  disabled={isUpdating}
                  className="bg-cley-blue hover:bg-blue-700 text-white"
                >
                  {isUpdating ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Updating...
                    </>
                  ) : (
                    'Save Settings'
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Analytics Overview</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Analytics Coming Soon</h3>
                <p className="text-gray-600">Detailed analytics and insights will be available here.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="access" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>Access Records</span>
              </CardTitle>
              <CardDescription>
                Manage customer access to your digital product
              </CardDescription>
            </CardHeader>
            <CardContent>
              {accessRecords.length === 0 ? (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No Access Records</h3>
                  <p className="text-gray-600">Customer access records will appear here once they purchase your product.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {accessRecords.map((record) => (
                    <div key={record.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-gray-900">{record.customerName}</h4>
                          <p className="text-sm text-gray-600">{record.customerEmail}</p>
                          <div className="flex items-center space-x-4 mt-2">
                            <span className="text-xs text-gray-500">
                              Downloads: {record.downloadCount}/{config.maxDownloads}
                            </span>
                            <span className="text-xs text-gray-500">
                              Last accessed: {new Date(record.lastAccessedAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge className={getStatusColor(record.status)}>
                            {record.status}
                          </Badge>
                          {record.status === 'active' && (
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setSelectedAccessId(record.id)}
                                >
                                  Revoke
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Revoke Access</DialogTitle>
                                  <DialogDescription>
                                    This will immediately revoke access for {record.customerName}
                                  </DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <div>
                                    <Label className="text-sm font-medium">Reason for revocation</Label>
                                    <Input
                                      value={revokeReason}
                                      onChange={(e) => setRevokeReason(e.target.value)}
                                      className="mt-1"
                                      placeholder="Enter reason for revoking access"
                                    />
                                  </div>
                                  <div className="flex justify-end space-x-2">
                                    <Button variant="outline" onClick={() => setShowRevokeModal(false)}>
                                      Cancel
                                    </Button>
                                    <Button
                                      onClick={handleRevokeAccess}
                                      className="bg-red-600 hover:bg-red-700 text-white"
                                    >
                                      Revoke Access
                                    </Button>
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
