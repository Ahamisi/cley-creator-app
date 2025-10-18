"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { settingsApi } from "@/lib/api";
import { CreditCard, Plus, Trash2 } from "lucide-react";

interface SettingsManagementProps {
  subMenu: "general" | "payouts" | "notifications" | null;
  setSettingsSubMenu: (menu: "general" | "payouts" | "notifications" | null) => void;
}

export function SettingsManagement({ subMenu, setSettingsSubMenu }: SettingsManagementProps) {
  const [settings, setSettings] = useState<any>(null);
  const [payoutSettings, setPayoutSettings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddPayoutModal, setShowAddPayoutModal] = useState(false);
  const [selectedPayoutMethod, setSelectedPayoutMethod] = useState<string>("");
  const [payoutFormData, setPayoutFormData] = useState<any>({});

  useEffect(() => {
    fetchSettings();
    fetchPayoutSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await settingsApi.getSettings();
      setSettings(response.settings);
    } catch (error) {
      console.error("Failed to fetch settings:", error);
    }
  };

  const fetchPayoutSettings = async () => {
    try {
      const response = await settingsApi.getPayoutSettings();
      setPayoutSettings(response.settings);
    } catch (error) {
      console.error("Failed to fetch payout settings:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateSettings = async (updates: any) => {
    try {
      await settingsApi.updateSettings(updates);
      await fetchSettings();
      toast({
        title: "Settings updated",
        description: "Your settings have been saved successfully.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.response?.data?.message || "Failed to update settings",
        variant: "destructive",
      });
    }
  };

  const handleCreatePayoutSetting = async () => {
    try {
      // Add the method to the payload
      const payload = {
        method: selectedPayoutMethod,
        ...payoutFormData
      };
      
      console.log("Creating payout setting with payload:", payload);
      console.log("Selected payout method:", selectedPayoutMethod);
      
      await settingsApi.createPayoutSetting(payload);
      await fetchPayoutSettings();
      setShowAddPayoutModal(false);
      setPayoutFormData({});
      setSelectedPayoutMethod("");
      toast({
        title: "Payout method added",
        description: "Your payout method has been added successfully.",
      });
    } catch (error: any) {
      console.error("Error creating payout setting:", error);
      toast({
        title: "Error",
        description: error?.response?.data?.message || "Failed to add payout method",
        variant: "destructive",
      });
    }
  };

  const handleDeletePayoutSetting = async (payoutId: string) => {
    try {
      await settingsApi.deletePayoutSetting(payoutId);
      await fetchPayoutSettings();
      toast({
        title: "Payout method deleted",
        description: "The payout method has been removed successfully.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.response?.data?.message || "Failed to delete payout method",
        variant: "destructive",
      });
    }
  };

  const handleSetDefaultPayout = async (payoutId: string) => {
    try {
      await settingsApi.setDefaultPayoutSetting(payoutId);
      await fetchPayoutSettings();
      toast({
        title: "Default payout updated",
        description: "Your default payout method has been updated.",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error?.response?.data?.message || "Failed to update default payout",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cley-blue mx-auto mb-4"></div>
          <p className="text-gray-600">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl">
      {/* Settings Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Settings</h2>
        <p className="text-gray-600">Manage your account preferences and payout methods</p>
      </div>

      {/* Settings Navigation */}
      <div className="bg-white rounded-lg border border-gray-200 mb-8 shadow-sm">
        <div className="flex border-b border-gray-200">
          <button
            onClick={() => setSettingsSubMenu("general")}
            className={`px-6 py-4 text-sm font-medium ${
              subMenu === "general" || subMenu === null
                ? "text-cley-blue border-b-2 border-cley-blue bg-blue-50"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            General
          </button>
          <button
            onClick={() => setSettingsSubMenu("payouts")}
            className={`px-6 py-4 text-sm font-medium ${
              subMenu === "payouts"
                ? "text-cley-blue border-b-2 border-cley-blue bg-blue-50"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Payout Methods
          </button>
          <button
            onClick={() => setSettingsSubMenu("notifications")}
            className={`px-6 py-4 text-sm font-medium ${
              subMenu === "notifications"
                ? "text-cley-blue border-b-2 border-cley-blue bg-blue-50"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Notifications
          </button>
        </div>

        <div className="p-6">
          {subMenu === "general" || subMenu === null ? (
            <GeneralSettings settings={settings} onUpdate={handleUpdateSettings} />
          ) : subMenu === "payouts" ? (
            <PayoutSettings 
              payoutSettings={payoutSettings}
              onAdd={() => setShowAddPayoutModal(true)}
              onDelete={handleDeletePayoutSetting}
              onSetDefault={handleSetDefaultPayout}
            />
          ) : subMenu === "notifications" ? (
            <NotificationSettings settings={settings} onUpdate={handleUpdateSettings} />
          ) : null}
        </div>
      </div>

      {/* Add Payout Method Modal */}
      <Dialog open={showAddPayoutModal} onOpenChange={setShowAddPayoutModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add Payout Method</DialogTitle>
            <DialogDescription>
              Choose a payout method to receive your earnings
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6">
            <div>
              <Label className="text-sm font-medium">Payout Method</Label>
              <Select 
                value={selectedPayoutMethod} 
                onValueChange={(value) => {
                  console.log("Setting selected payout method to:", value);
                  setSelectedPayoutMethod(value);
                }}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select payout method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="paypal">PayPal</SelectItem>
                  <SelectItem value="stripe_connect">Stripe Connect</SelectItem>
                  <SelectItem value="wise">Wise</SelectItem>
                  <SelectItem value="crypto">Cryptocurrency</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {selectedPayoutMethod && (
              <PayoutForm 
                method={selectedPayoutMethod}
                data={payoutFormData}
                onChange={setPayoutFormData}
              />
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowAddPayoutModal(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleCreatePayoutSetting} 
              disabled={!selectedPayoutMethod}
              className="bg-cley-blue hover:bg-blue-700 text-white"
            >
              Add Payout Method
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// General Settings Component
function GeneralSettings({ settings, onUpdate }: { settings: any; onUpdate: (data: any) => void }) {
  const [formData, setFormData] = useState({
    theme: settings?.theme || "light",
    language: settings?.language || "en",
    publicProfile: settings?.publicProfile ?? true,
    showEmail: settings?.showEmail ?? false,
    showPhone: settings?.showPhone ?? true,
    allowMessages: settings?.allowMessages ?? true,
    allowComments: settings?.allowComments ?? true,
    bio: settings?.bio || "",
    website: settings?.website || "",
    businessName: settings?.businessName || "",
    businessAddress: settings?.businessAddress || "",
    businessCity: settings?.businessCity || "",
    businessState: settings?.businessState || "",
    businessZipCode: settings?.businessZipCode || "",
    taxCountry: settings?.taxCountry || "",
    taxId: settings?.taxId || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <Label className="text-sm font-medium">Theme</Label>
          <Select value={formData.theme} onValueChange={(value) => setFormData(prev => ({ ...prev, theme: value }))}>
            <SelectTrigger className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="light">Light</SelectItem>
              <SelectItem value="dark">Dark</SelectItem>
              <SelectItem value="auto">Auto</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label className="text-sm font-medium">Language</Label>
          <Select value={formData.language} onValueChange={(value) => setFormData(prev => ({ ...prev, language: value }))}>
            <SelectTrigger className="mt-1">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="es">Spanish</SelectItem>
              <SelectItem value="fr">French</SelectItem>
              <SelectItem value="de">German</SelectItem>
              <SelectItem value="it">Italian</SelectItem>
              <SelectItem value="pt">Portuguese</SelectItem>
              <SelectItem value="zh">Chinese</SelectItem>
              <SelectItem value="ja">Japanese</SelectItem>
              <SelectItem value="ko">Korean</SelectItem>
              <SelectItem value="ar">Arabic</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Privacy Settings</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Public Profile</Label>
              <p className="text-xs text-gray-500">Make your profile visible to other users</p>
            </div>
            <Switch
              checked={formData.publicProfile}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, publicProfile: checked }))}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Show Email</Label>
              <p className="text-xs text-gray-500">Display your email address on your profile</p>
            </div>
            <Switch
              checked={formData.showEmail}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, showEmail: checked }))}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Show Phone</Label>
              <p className="text-xs text-gray-500">Display your phone number on your profile</p>
            </div>
            <Switch
              checked={formData.showPhone}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, showPhone: checked }))}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Allow Messages</Label>
              <p className="text-xs text-gray-500">Let other users send you messages</p>
            </div>
            <Switch
              checked={formData.allowMessages}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, allowMessages: checked }))}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Allow Comments</Label>
              <p className="text-xs text-gray-500">Let other users comment on your content</p>
            </div>
            <Switch
              checked={formData.allowComments}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, allowComments: checked }))}
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Profile Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-medium">Bio</Label>
            <Textarea
              value={formData.bio}
              onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
              className="mt-1"
              rows={3}
              placeholder="Tell us about yourself..."
            />
          </div>

          <div>
            <Label className="text-sm font-medium">Website</Label>
            <Input
              value={formData.website}
              onChange={(e) => setFormData(prev => ({ ...prev, website: e.target.value }))}
              className="mt-1"
              placeholder="https://yourwebsite.com"
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Business Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-medium">Business Name</Label>
            <Input
              value={formData.businessName}
              onChange={(e) => setFormData(prev => ({ ...prev, businessName: e.target.value }))}
              className="mt-1"
              placeholder="Your business name"
            />
          </div>

          <div>
            <Label className="text-sm font-medium">Tax Country</Label>
            <Select value={formData.taxCountry} onValueChange={(value) => setFormData(prev => ({ ...prev, taxCountry: value }))}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select country" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="US">United States</SelectItem>
                <SelectItem value="NG">Nigeria</SelectItem>
                <SelectItem value="GB">United Kingdom</SelectItem>
                <SelectItem value="CA">Canada</SelectItem>
                <SelectItem value="AU">Australia</SelectItem>
                <SelectItem value="DE">Germany</SelectItem>
                <SelectItem value="FR">France</SelectItem>
                <SelectItem value="IT">Italy</SelectItem>
                <SelectItem value="ES">Spain</SelectItem>
                <SelectItem value="NL">Netherlands</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm font-medium">Tax ID</Label>
            <Input
              value={formData.taxId}
              onChange={(e) => setFormData(prev => ({ ...prev, taxId: e.target.value }))}
              className="mt-1"
              placeholder="Your tax identification number"
            />
          </div>

          <div>
            <Label className="text-sm font-medium">Business Address</Label>
            <Input
              value={formData.businessAddress}
              onChange={(e) => setFormData(prev => ({ ...prev, businessAddress: e.target.value }))}
              className="mt-1"
              placeholder="Street address"
            />
          </div>

          <div>
            <Label className="text-sm font-medium">City</Label>
            <Input
              value={formData.businessCity}
              onChange={(e) => setFormData(prev => ({ ...prev, businessCity: e.target.value }))}
              className="mt-1"
              placeholder="City"
            />
          </div>

          <div>
            <Label className="text-sm font-medium">State/Province</Label>
            <Input
              value={formData.businessState}
              onChange={(e) => setFormData(prev => ({ ...prev, businessState: e.target.value }))}
              className="mt-1"
              placeholder="State or Province"
            />
          </div>

          <div>
            <Label className="text-sm font-medium">ZIP/Postal Code</Label>
            <Input
              value={formData.businessZipCode}
              onChange={(e) => setFormData(prev => ({ ...prev, businessZipCode: e.target.value }))}
              className="mt-1"
              placeholder="ZIP or Postal Code"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" className="bg-cley-blue hover:bg-blue-700 text-white">
          Save Changes
        </Button>
      </div>
    </form>
  );
}

// Payout Settings Component
function PayoutSettings({ 
  payoutSettings, 
  onAdd, 
  onDelete, 
  onSetDefault 
}: { 
  payoutSettings: any[]; 
  onAdd: () => void; 
  onDelete: (id: string) => void; 
  onSetDefault: (id: string) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Payout Methods</h3>
          <p className="text-sm text-gray-600">Manage how you receive your earnings</p>
        </div>
        <Button onClick={onAdd} className="bg-cley-blue hover:bg-blue-700 text-white">
          <Plus size={16} className="mr-2" />
          Add Payout Method
        </Button>
      </div>

      {payoutSettings.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CreditCard size={32} className="text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No payout methods</h3>
          <p className="text-gray-600 max-w-md mx-auto mb-6">
            Add a payout method to start receiving your earnings. You can add multiple methods and choose your default.
          </p>
          <Button onClick={onAdd} className="bg-cley-blue hover:bg-blue-700 text-white">
            Add Your First Payout Method
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {payoutSettings.map((setting) => (
            <div key={setting.id} className="bg-gray-50 rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center border border-gray-200">
                    <CreditCard size={24} className="text-gray-600" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="font-semibold text-gray-900 capitalize">
                        {setting.method.replace('_', ' ')}
                      </h4>
                      {setting.isDefault && (
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                          Default
                        </span>
                      )}
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        setting.status === 'verified' ? 'bg-green-100 text-green-800' :
                        setting.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        setting.status === 'rejected' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {setting.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      {setting.bankName || setting.paypalEmail || setting.cryptoCurrency || 'Payout Method'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {!setting.isDefault && setting.status === 'verified' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onSetDefault(setting.id)}
                    >
                      Set Default
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onDelete(setting.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// Notification Settings Component
function NotificationSettings({ settings, onUpdate }: { settings: any; onUpdate: (data: any) => void }) {
  const [formData, setFormData] = useState({
    emailNotifications: settings?.emailNotifications ?? true,
    smsNotifications: settings?.smsNotifications ?? false,
    pushNotifications: settings?.pushNotifications ?? true,
    marketingEmails: settings?.marketingEmails ?? false,
    payoutFrequency: settings?.payoutFrequency || "weekly",
    minimumPayoutThreshold: settings?.minimumPayoutThreshold || 50,
    autoPayout: settings?.autoPayout ?? false,
    preferredCurrency: settings?.preferredCurrency || "USD",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Notification Preferences</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Email Notifications</Label>
              <p className="text-xs text-gray-500">Receive notifications via email</p>
            </div>
            <Switch
              checked={formData.emailNotifications}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, emailNotifications: checked }))}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">SMS Notifications</Label>
              <p className="text-xs text-gray-500">Receive notifications via SMS</p>
            </div>
            <Switch
              checked={formData.smsNotifications}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, smsNotifications: checked }))}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Push Notifications</Label>
              <p className="text-xs text-gray-500">Receive push notifications in your browser</p>
            </div>
            <Switch
              checked={formData.pushNotifications}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, pushNotifications: checked }))}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Marketing Emails</Label>
              <p className="text-xs text-gray-500">Receive marketing and promotional emails</p>
            </div>
            <Switch
              checked={formData.marketingEmails}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, marketingEmails: checked }))}
            />
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Payout Preferences</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-medium">Payout Frequency</Label>
            <Select value={formData.payoutFrequency} onValueChange={(value) => setFormData(prev => ({ ...prev, payoutFrequency: value }))}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="daily">Daily</SelectItem>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
                <SelectItem value="manual">Manual</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm font-medium">Preferred Currency</Label>
            <Select value={formData.preferredCurrency} onValueChange={(value) => setFormData(prev => ({ ...prev, preferredCurrency: value }))}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USD">USD - US Dollar</SelectItem>
                <SelectItem value="NGN">NGN - Nigerian Naira</SelectItem>
                <SelectItem value="EUR">EUR - Euro</SelectItem>
                <SelectItem value="GBP">GBP - British Pound</SelectItem>
                <SelectItem value="CAD">CAD - Canadian Dollar</SelectItem>
                <SelectItem value="AUD">AUD - Australian Dollar</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm font-medium">Minimum Payout Threshold</Label>
            <Input
              type="number"
              value={formData.minimumPayoutThreshold}
              onChange={(e) => setFormData(prev => ({ ...prev, minimumPayoutThreshold: parseFloat(e.target.value) }))}
              className="mt-1"
              min="1"
              step="0.01"
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm font-medium">Auto Payout</Label>
              <p className="text-xs text-gray-500">Automatically process payouts when threshold is met</p>
            </div>
            <Switch
              checked={formData.autoPayout}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, autoPayout: checked }))}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" className="bg-cley-blue hover:bg-blue-700 text-white">
          Save Changes
        </Button>
      </div>
    </form>
  );
}

// Payout Form Component
function PayoutForm({ 
  method, 
  data, 
  onChange 
}: { 
  method: string; 
  data: any; 
  onChange: (data: any) => void;
}) {
  const handleInputChange = (field: string, value: string) => {
    onChange({ ...data, [field]: value });
  };

  if (method === "bank_transfer") {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-medium">Bank Name</Label>
            <Input
              value={data.bankName || ""}
              onChange={(e) => handleInputChange("bankName", e.target.value)}
              className="mt-1"
              placeholder="Enter bank name"
            />
          </div>

          <div>
            <Label className="text-sm font-medium">Account Holder Name</Label>
            <Input
              value={data.accountHolderName || ""}
              onChange={(e) => handleInputChange("accountHolderName", e.target.value)}
              className="mt-1"
              placeholder="Full name on account"
            />
          </div>

          <div>
            <Label className="text-sm font-medium">Account Number</Label>
            <Input
              value={data.accountNumber || ""}
              onChange={(e) => handleInputChange("accountNumber", e.target.value)}
              className="mt-1"
              placeholder="Account number"
            />
          </div>

          <div>
            <Label className="text-sm font-medium">Routing Number</Label>
            <Input
              value={data.routingNumber || ""}
              onChange={(e) => handleInputChange("routingNumber", e.target.value)}
              className="mt-1"
              placeholder="Routing number"
            />
          </div>

          <div>
            <Label className="text-sm font-medium">Account Type</Label>
            <Select value={data.accountType || ""} onValueChange={(value) => handleInputChange("accountType", value)}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select account type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="checking">Checking</SelectItem>
                <SelectItem value="savings">Savings</SelectItem>
                <SelectItem value="business">Business</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm font-medium">Country</Label>
            <Select value={data.country || ""} onValueChange={(value) => handleInputChange("country", value)}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select country" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="US">United States</SelectItem>
                <SelectItem value="NG">Nigeria</SelectItem>
                <SelectItem value="GB">United Kingdom</SelectItem>
                <SelectItem value="CA">Canada</SelectItem>
                <SelectItem value="AU">Australia</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    );
  }

  if (method === "paypal") {
    return (
      <div className="space-y-4">
        <div>
          <Label className="text-sm font-medium">PayPal Email</Label>
          <Input
            value={data.paypalEmail || ""}
            onChange={(e) => handleInputChange("paypalEmail", e.target.value)}
            className="mt-1"
            placeholder="your-email@paypal.com"
            type="email"
          />
        </div>
      </div>
    );
  }

  if (method === "crypto") {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-medium">Cryptocurrency</Label>
            <Select value={data.cryptoCurrency || ""} onValueChange={(value) => handleInputChange("cryptoCurrency", value)}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select cryptocurrency" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="BTC">Bitcoin (BTC)</SelectItem>
                <SelectItem value="ETH">Ethereum (ETH)</SelectItem>
                <SelectItem value="USDT">Tether (USDT)</SelectItem>
                <SelectItem value="USDC">USD Coin (USDC)</SelectItem>
                <SelectItem value="BNB">Binance Coin (BNB)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm font-medium">Network</Label>
            <Input
              value={data.cryptoNetwork || ""}
              onChange={(e) => handleInputChange("cryptoNetwork", e.target.value)}
              className="mt-1"
              placeholder="Network (e.g., bitcoin, ethereum)"
            />
          </div>

          <div className="md:col-span-2">
            <Label className="text-sm font-medium">Wallet Address</Label>
            <Input
              value={data.cryptoAddress || ""}
              onChange={(e) => handleInputChange("cryptoAddress", e.target.value)}
              className="mt-1"
              placeholder="Enter wallet address"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-gray-600">Additional setup required for this payout method.</p>
    </div>
  );
}
