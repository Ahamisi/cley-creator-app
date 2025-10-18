"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Toaster } from "@/components/ui/toaster";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CleyLogo } from "@/components/ui/CleyLogo";
import { authApi, Link as LinkType, LinksResponse, SocialLink, SocialLinksResponse, storeApi, productApi, orderApi, transactionApi, balanceApi } from "@/lib/api";
import { AddLinkModal } from "@/components/ui/AddLinkModal";
import { SocialMediaModal } from "@/components/ui/SocialMediaModal";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { SortableLinkItem } from "@/components/ui/SortableLinkItem";
import { ProductEditor } from "@/components/shop/ProductEditor";
import { SettingsManagement } from "@/components/settings/SettingsManagement";
import {
  Link as LinkIcon,
  ShoppingBag,
  Palette,
  Calendar,
  Users,
  BarChart3,
  Settings,
  Plus,
  Heart,
  User,
  ExternalLink,
  Copy,
  Share2,
  Volume2,
  MoreHorizontal,
  Edit3,
  Trash2,
  Pin,
  Image,
  Star,
  Lock,
  Instagram,
  Youtube,
  Linkedin,
  Facebook,
  Mail,
  GripVertical,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Menu,
  Package,
  Home,
  Layers,
  Archive,
  X as XIcon,
  ShoppingCart,
  CreditCard,
  DollarSign,
  Clock,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import {
  TiktokLogo,
  SpotifyLogo,
  PinterestLogo,
  SnapchatLogo,
  X
} from "@phosphor-icons/react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

// Platform icon mapping
const getPlatformIcon = (platform: string) => {
  const iconMap: { [key: string]: any } = {
    instagram: Instagram,
    youtube: Youtube,
    tiktok: TiktokLogo,
    twitter: X, // X (formerly Twitter)
    linkedin: Linkedin,
    facebook: Facebook,
    pinterest: PinterestLogo,
    snapchat: SnapchatLogo,
    spotify: SpotifyLogo,
    email: Mail,
    default: ExternalLink
  };
  return iconMap[platform.toLowerCase()] || iconMap.default;
};

export default function DashboardPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("links");
  const [settingsSubMenu, setSettingsSubMenu] = useState<"general" | "payouts" | "notifications" | null>(null);
  const [shopSubMenu, setShopSubMenu] = useState<"home" | "products" | "orders" | "transactions" | "balance" | "collections" | "inventory" | null>(null);
  const [currency, setCurrency] = useState("NGN"); // Default to Naira
  
  // Sidebar state management
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Settings state
  const [settings, setSettings] = useState<any>(null);
  const [payoutSettings, setPayoutSettings] = useState<any[]>([]);
  const [isLoadingSettings, setIsLoadingSettings] = useState(false);

  const sidebarItems = [
    { id: "links", label: "Links", icon: LinkIcon },
    { 
      id: "shop", 
      label: "Shop", 
      icon: ShoppingBag,
      submenu: [
        { id: "home", label: "Home", icon: Home },
        { id: "products", label: "Products", icon: Package },
        { id: "orders", label: "Orders", icon: ShoppingCart },
        { id: "transactions", label: "Transactions", icon: CreditCard },
        { id: "balance", label: "Balance", icon: DollarSign },
        { id: "collections", label: "Collections", icon: Layers },
        { id: "inventory", label: "Inventory", icon: Archive },
      ]
    },
    { id: "appearance", label: "Appearance", icon: Palette },
    { id: "events", label: "Events", icon: Calendar },
    { id: "audience", label: "Audience", icon: Users },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col lg:flex-row">
      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Modern Sidebar */}
      <div className={`
        fixed lg:relative inset-y-0 left-0 z-50 lg:z-auto
        ${sidebarCollapsed ? 'w-16' : 'w-64'} 
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        bg-white border-r border-gray-200 flex flex-col transition-all duration-300 ease-in-out
        shadow-lg lg:shadow-none
      `}>
        {/* Header */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          {!sidebarCollapsed && (
            <div className="flex items-center">
              <CleyLogo />
            </div>
          )}
          <div className="flex items-center space-x-2">
            {/* Desktop Toggle */}
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden lg:flex p-2 rounded-lg hover:bg-gray-100 transition-colors"
              title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
            >
              {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
            </button>
            
            {/* Mobile Close */}
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <XIcon size={16} />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {sidebarItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;
            const hasSubmenu = item.submenu && item.id === "shop";
            const isShopOpen = activeTab === "shop" && shopSubMenu !== null;

            return (
              <div key={item.id}>
                {/* Main Menu Item */}
                <button
                  onClick={() => {
                    if (hasSubmenu) {
                      if (activeTab === "shop") {
                        setShopSubMenu(isShopOpen ? null : "products");
                      } else {
                        setActiveTab("shop");
                        setShopSubMenu("products");
                      }
                    } else {
                      setActiveTab(item.id);
                      setShopSubMenu(null);
                    }
                    // Close mobile menu after selection
                    if (window.innerWidth < 1024) {
                      setMobileMenuOpen(false);
                    }
                  }}
                  className={`
                    w-full flex items-center px-3 py-2.5 rounded-lg text-left transition-all duration-200
                    ${isActive 
                      ? "bg-cley-blue text-white shadow-sm" 
                      : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                    }
                    ${sidebarCollapsed ? "justify-center" : ""}
                  `}
                  title={sidebarCollapsed ? item.label : undefined}
                >
                  <IconComponent size={20} className={sidebarCollapsed ? "" : "mr-3 flex-shrink-0"} />
                  {!sidebarCollapsed && (
                    <>
                      <span className="flex-1">{item.label}</span>
                      {hasSubmenu && (
                        <ChevronDown
                          size={16}
                          className={`transition-transform flex-shrink-0 ${
                            isShopOpen ? "rotate-180" : ""
                          }`}
                        />
                      )}
                    </>
                  )}
                </button>

                {/* Submenu */}
                {hasSubmenu && isShopOpen && !sidebarCollapsed && (
                  <div className="ml-3 mt-1 space-y-1 pl-3 border-l-2 border-gray-200">
                    {item.submenu?.map((subItem) => {
                      const SubIconComponent = subItem.icon;
                      const isSubActive = shopSubMenu === subItem.id;
                      
                      return (
                        <button
                          key={subItem.id}
                          onClick={() => {
                            setShopSubMenu(subItem.id as any);
                            if (window.innerWidth < 1024) {
                              setMobileMenuOpen(false);
                            }
                          }}
                          className={`
                            w-full flex items-center px-3 py-2 rounded-lg text-left transition-all duration-200 text-sm
                            ${isSubActive 
                              ? "bg-gray-100 text-gray-900 font-medium" 
                              : "text-gray-600 hover:bg-gray-50 hover:text-gray-800"
                            }
                          `}
                        >
                          <SubIconComponent size={16} className="mr-3 flex-shrink-0" />
                          <span>{subItem.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* User Profile */}
        <div className="p-4 border-t border-gray-200">
          <div className={`flex items-center ${sidebarCollapsed ? "justify-center" : ""}`}>
            <div className="w-8 h-8 bg-cley-blue rounded-full flex items-center justify-center flex-shrink-0">
              <User size={16} className="text-white" />
            </div>
            {!sidebarCollapsed && (
              <div className="ml-3 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">@aceman1</p>
                <p className="text-xs text-gray-500">Free Plan</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col bg-gray-50 lg:ml-0">
        {/* Mobile Header */}
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Menu size={20} />
          </button>
          <div className="flex items-center">
            <CleyLogo />
          </div>
          <div className="w-8 h-8 bg-cley-blue rounded-full flex items-center justify-center">
            <User size={16} className="text-white" />
          </div>
        </div>

        {/* Live Banner - YELLOW */}
        <div className="bg-yellow-400 border-b border-yellow-500 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center">
            <span className="text-sm text-gray-900">🔥 Your Cley.me is live: </span>
            <span className="text-sm font-medium text-gray-900 ml-1">cley.me/aceman1</span>
          </div>
          <Button 
            size="sm" 
            className="bg-gray-900 hover:bg-gray-800 text-white border-0"
          >
            <Copy size={16} className="mr-2" />
            Copy your Cley.me URL
          </Button>
        </div>

        {/* Content Area with Preview */}
        <div className="flex-1 flex flex-col lg:flex-row">
          {/* Main Content */}
              <div className={`p-4 lg:p-6 flex-1 transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-0' : 'lg:ml-0'}`}>
                {activeTab === "links" && <LinksContent onLinkAdded={() => window.location.reload()} />}
                {activeTab === "shop" && <ShopContent subMenu={shopSubMenu} setShopSubMenu={setShopSubMenu} currency={currency} setCurrency={setCurrency} />}
                {activeTab === "appearance" && <AppearanceContent />}
                {activeTab === "events" && <EventsContent />}
                {activeTab === "audience" && <AudienceContent />}
                {activeTab === "analytics" && <AnalyticsContent />}
                {activeTab === "settings" && (
                  <SettingsManagement
                    subMenu={settingsSubMenu}
                    setSettingsSubMenu={setSettingsSubMenu}
                  />
                )}
              </div>

          {/* Vertical Line - Only show for non-shop tabs on desktop */}
          {activeTab !== "shop" && <div className="hidden lg:block w-px bg-gray-300"></div>}

          {/* Preview Panel - Only show for non-shop tabs */}
          {activeTab !== "shop" && (
            <div className="w-full lg:w-80 bg-gray-50 p-4 lg:p-6">
              <div className="sticky top-6">
                <MobilePreview />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// Mobile Preview Component - Shows live preview of user's Cley.me page
function MobilePreview() {
  const [links, setLinks] = useState<LinkType[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [userProfile, setUserProfile] = useState<{
    firstName: string;
    lastName: string;
    profileTitle: string;
    bio: string;
  } | null>(null);

  useEffect(() => {
    fetchPreviewLinks();
    fetchSocialLinks();
    fetchUserProfile();
  }, []);

  const fetchSocialLinks = async () => {
    try {
      const response: SocialLinksResponse = await authApi.getSocialLinks();
      setSocialLinks(response.socialLinks.filter(link => link.isActive));
    } catch (error) {
      console.error("Failed to fetch social links:", error);
    }
  };

  const fetchPreviewLinks = async () => {
    try {
      const response: LinksResponse = await authApi.getLinks(true);
      setLinks(response.links);
    } catch (error) {
      console.error("Failed to fetch preview links:", error);
    }
  };

  const fetchUserProfile = async () => {
    try {
      const userData = await authApi.getOnboardingStatus();
      setUserProfile({
        firstName: userData.user.firstName || "",
        lastName: userData.user.lastName || "",
        profileTitle: userData.user.profileTitle || "",
        bio: userData.user.bio || ""
      });
    } catch (error) {
      console.error("Failed to fetch user profile:", error);
    }
  };

  return (
    <div className="w-64 mx-auto">
      {/* Phone Frame */}
      <div className="bg-gray-900 rounded-[2rem] p-2 shadow-2xl">
        <div className="bg-white rounded-[1.5rem] overflow-hidden">
          {/* Phone Header with Share and Publicize Icons */}
          <div className="bg-white px-6 py-4 border-b border-gray-100">
            <div className="flex justify-between items-center">
              <div className="w-8 h-4 bg-gray-900 rounded-full"></div>
              <div className="flex space-x-3">
                <button className="text-gray-600 hover:text-gray-800">
                  <Volume2 size={16} />
                </button>
                <button className="text-gray-600 hover:text-gray-800">
                  <Share2 size={16} />
                </button>
              </div>
              <div className="w-8 h-4"></div>
            </div>
          </div>

          {/* Profile Content */}
          <div className="px-6 py-6 text-center">
            {/* Profile Image */}
            <div className="w-20 h-20 bg-gradient-to-br from-yellow-400 via-pink-500 to-red-500 rounded-full mx-auto mb-4 flex items-center justify-center">
              <User size={32} className="text-white" />
            </div>

            {/* Name */}
            <h2 className="text-lg font-bold text-cley-blue mb-1">
              {userProfile ? `${userProfile.firstName} ${userProfile.lastName}`.trim() || userProfile.profileTitle || "Your Name" : "Your Name"}
            </h2>
            
            {/* Bio */}
            <p className="text-sm text-cley-blue mb-6">{userProfile?.bio || "Tell people about yourself..."}</p>

            {/* Social Icons - Show actual social links from API */}
            {socialLinks.length > 0 && (
              <div className="flex justify-center space-x-3 mb-6">
                {socialLinks.slice(0, 5).map((socialLink) => {
                  const IconComponent = getPlatformIcon(socialLink.platform);
                  return (
                    <a
                      key={socialLink.id}
                      href={socialLink.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-8 h-8 rounded-full border border-cley-blue flex items-center justify-center hover:bg-cley-blue hover:text-white transition-colors"
                    >
                      <IconComponent size={16} className="text-cley-blue" />
                    </a>
                  );
                })}
              </div>
            )}

            {/* Links */}
            <div className="space-y-3">
              {links.filter(link => link.isActive).map((link) => (
                <div key={link.id} className="w-full bg-cley-blue text-white rounded-lg py-3 px-4 flex items-center justify-between">
                  <span className="font-medium">{link.title}</span>
                  <MoreHorizontal size={16} />
                </div>
              ))}
              {links.filter(link => link.isActive).length === 0 && (
                <div className="text-center py-4">
                  <p className="text-sm text-gray-500">No active links</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Links Content Component
function LinksContent({ onLinkAdded }: { onLinkAdded: () => void }) {
  const [links, setLinks] = useState<LinkType[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showSocialModal, setShowSocialModal] = useState(false);
  const [showAddLinkModal, setShowAddLinkModal] = useState(false);
  const [editingLink, setEditingLink] = useState<LinkType | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [linkToDelete, setLinkToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Drag and drop sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8px movement required to start drag
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );
  
  const [userProfile, setUserProfile] = useState<{
    firstName: string;
    lastName: string;
    profileTitle: string;
    bio: string;
    hasCompletedOnboarding: boolean;
    onboardingStep: number;
    profileImageUrl?: string;
  } | null>(null);

  useEffect(() => {
    fetchLinks();
    fetchSocialLinks();
    fetchUserProfile();
  }, []);

  const fetchSocialLinks = async () => {
    try {
      const response: SocialLinksResponse = await authApi.getSocialLinks();
      setSocialLinks(response.socialLinks.filter(link => link.isActive));
    } catch (error) {
      console.error("Failed to fetch social links:", error);
    }
  };

  const fetchUserProfile = async () => {
    try {
      const userData = await authApi.getOnboardingStatus();
      setUserProfile({
        firstName: userData.user.firstName || "",
        lastName: userData.user.lastName || "",
        profileTitle: userData.user.profileTitle || "",
        bio: userData.user.bio || "",
        hasCompletedOnboarding: userData.hasCompletedOnboarding,
        onboardingStep: userData.onboardingStep
      });
    } catch (error) {
      console.error("Failed to fetch user profile:", error);
    }
  };

  const fetchLinks = async () => {
    try {
      setIsLoading(true);
      const response: LinksResponse = await authApi.getLinks(true);
      setLinks(response.links);
    } catch (error: any) {
      console.error("Failed to fetch links:", error);
      setError("Failed to load links");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleLink = async (id: string) => {
    try {
      const link = links.find(l => l.id === id);
      if (!link) return;
      
      await authApi.updateLink(id, { isActive: !link.isActive });
      setLinks(links.map(link => 
        link.id === id ? { ...link, isActive: !link.isActive } : link
      ));
    } catch (error) {
      console.error("Failed to toggle link:", error);
    }
  };

  const confirmDeleteLink = async () => {
    if (!linkToDelete) return;
    
    try {
      setIsDeleting(true);
      await authApi.deleteLink(linkToDelete);
      setLinks(links.filter(link => link.id !== linkToDelete));
      onLinkAdded(); // Refresh preview
      setShowDeleteConfirm(false);
      setLinkToDelete(null);
    } catch (error) {
      console.error("Failed to delete link:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteClick = (id: string) => {
    setLinkToDelete(id);
    setShowDeleteConfirm(true);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const oldIndex = links.findIndex((link) => link.id === active.id);
    const newIndex = links.findIndex((link) => link.id === over.id);

    const newLinks = arrayMove(links, oldIndex, newIndex);
    
    // Optimistically update UI
    setLinks(newLinks);

    // Send new order to backend
    try {
      await authApi.reorderLinks(newLinks.map((link: any) => link.id));
      onLinkAdded(); // Refresh preview
    } catch (error) {
      console.error("Failed to reorder links:", error);
      // Revert on error
      fetchLinks();
    }
  };

  return (
    <div className="max-w-4xl">
      {/* Profile Section */}
      <div className="bg-white rounded-lg p-6 mb-6 border border-gray-200">
        <div className="flex items-center space-x-6">
          <div className="relative">
            <div 
              className="w-20 h-20 rounded-full flex items-center justify-center"
              style={{ 
                background: userProfile?.profileImageUrl?.includes('gradient') 
                  ? userProfile.profileImageUrl 
                  : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
              }}
            >
              <span className="text-white font-bold text-xl">
                {userProfile?.firstName && userProfile?.lastName 
                  ? `${userProfile.firstName[0]}${userProfile.lastName[0]}`.toUpperCase()
                  : 'YN'}
              </span>
            </div>
            <button className="absolute -bottom-1 -right-1 w-6 h-6 bg-cley-blue rounded-full flex items-center justify-center">
              <Plus size={14} className="text-white" />
            </button>
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-gray-900">
              {userProfile ? `${userProfile.firstName} ${userProfile.lastName}`.trim() || userProfile.profileTitle || "Your Name" : "Your Name"}
            </h2>
            <p className="text-gray-600">{userProfile?.bio || "Tell people about yourself..."}</p>
            {/* Social Media Icons - Always show plus button */}
            <div className="flex items-center space-x-3 mt-3">
              {socialLinks.slice(0, 4).map((socialLink) => {
                const IconComponent = getPlatformIcon(socialLink.platform);
                return (
                  <a
                    key={socialLink.id}
                    href={socialLink.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
                  >
                    <IconComponent size={16} className="text-gray-500" />
                  </a>
                );
              })}
                <button 
                  className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={() => setShowSocialModal(true)}
                  disabled={!userProfile?.hasCompletedOnboarding}
                  title={!userProfile?.hasCompletedOnboarding ? "Complete onboarding first" : "Add social media"}
                >
                  <Plus size={16} className="text-gray-500" />
                </button>
            </div>
          </div>
        </div>
        {userProfile?.hasCompletedOnboarding && (
          <button
            onClick={() => setShowAddLinkModal(true)}
            className="w-full mt-4 px-6 py-4 bg-cley-blue text-white font-semibold rounded-full hover:opacity-90 transition-opacity flex items-center justify-center space-x-2"
          >
            <Plus size={20} />
            <span>Add</span>
          </button>
        )}
        
        {!userProfile?.hasCompletedOnboarding && (
          <div className="mt-6 p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                <span className="text-yellow-600 text-sm">⚠️</span>
              </div>
              <div>
                <h3 className="text-sm font-medium text-yellow-800">Complete your onboarding</h3>
                <p className="text-sm text-yellow-700 mt-1">
                  You need to complete your profile setup before adding links or social media.
                </p>
                <p className="text-xs text-yellow-600 mt-2">
                  Current step: {userProfile?.onboardingStep || 1} of 6
                </p>
                <button 
                  onClick={() => {
                    // Smart redirection based on onboarding step
                    const step = userProfile?.onboardingStep || 1;
                    let redirectPath = '/onboarding/personal-info'; // Default to personal-info
                    
                    if (step === 1) redirectPath = '/onboarding/personal-info';
                    else if (step === 2) redirectPath = '/onboarding/personal-info';
                    else if (step === 3) redirectPath = '/onboarding/goals';
                    else if (step === 4) redirectPath = '/onboarding/profile';
                    
                    window.location.href = redirectPath;
                  }}
                  className="mt-2 text-sm text-yellow-800 underline hover:text-yellow-900"
                >
                  Continue onboarding →
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Links Management */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold">Your Links</h3>
          <div className="flex space-x-3">
            <Button variant="outline" size="sm">
              Add collection
            </Button>
            <button className="text-sm text-cley-blue hover:text-cley-blue/80">
              View archive →
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cley-blue mx-auto mb-4"></div>
            <p className="text-gray-600">Loading links...</p>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={fetchLinks} variant="outline">
              Try Again
            </Button>
          </div>
        ) : links.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <LinkIcon size={24} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No links yet</h3>
            <p className="text-gray-600 mb-6">Add your first link to get started</p>
            <button
              onClick={() => setShowAddLinkModal(true)}
              className="px-6 py-3 bg-cley-blue text-white font-semibold rounded-full hover:opacity-90 transition-opacity"
            >
              Add your first link
            </button>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={links.map(link => link.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-4">
                {links.map((link) => (
                  <SortableLinkItem
                    key={link.id}
                    link={link}
                    onEdit={(link) => {
                      setEditingLink(link);
                      setShowAddLinkModal(true);
                    }}
                    onDelete={handleDeleteClick}
                    onToggle={toggleLink}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* Social Media Modal */}
      <SocialMediaModal 
        isOpen={showSocialModal}
        onClose={() => setShowSocialModal(false)}
        onSocialLinkAdded={() => {
          fetchSocialLinks();
          onLinkAdded();
        }}
      />

      {/* Add Link Modal */}
      <AddLinkModal
        isOpen={showAddLinkModal}
        onClose={() => {
          setShowAddLinkModal(false);
          setEditingLink(null);
        }}
        onLinkAdded={() => {
          fetchLinks();
          onLinkAdded();
          setEditingLink(null);
        }}
        editingLink={editingLink}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={showDeleteConfirm}
        onClose={() => {
          setShowDeleteConfirm(false);
          setLinkToDelete(null);
        }}
        onConfirm={confirmDeleteLink}
        title="Delete Link"
        message="Are you sure you want to delete this link? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
        isLoading={isDeleting}
      />
    </div>
  );
}

// Shop Content Component
function ShopContent({ 
  subMenu, 
  setShopSubMenu,
  currency,
  setCurrency
}: { 
  subMenu: "home" | "products" | "orders" | "transactions" | "balance" | "collections" | "inventory" | null;
  setShopSubMenu: (menu: "home" | "products" | "orders" | "transactions" | "balance" | "collections" | "inventory" | null) => void;
  currency: string;
  setCurrency: (currency: string) => void;
}) {
  const [currentStep, setCurrentStep] = useState<"welcome" | "business_type" | "sales_channels" | "product_types" | "store_setup">("welcome");
  const [isLoading, setIsLoading] = useState(true);
  const [hasStores, setHasStores] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  
  // Form data
  const [businessType, setBusinessType] = useState("");
  const [salesChannels, setSalesChannels] = useState<string[]>([]);
  const [productTypes, setProductTypes] = useState<string[]>([]);
  const [storeName, setStoreName] = useState("");
  const [storeUrl, setStoreUrl] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  
  // Options from API
  const [businessTypeOptions, setBusinessTypeOptions] = useState<any[]>([]);
  const [salesChannelOptions, setSalesChannelOptions] = useState<any[]>([]);
  const [productTypeOptions, setProductTypeOptions] = useState<any[]>([]);

  useEffect(() => {
    checkStoreStatus();
  }, []);

  const checkStoreStatus = async () => {
    try {
      const response = await storeApi.checkStores();
      setHasStores(response.hasStores);
      
      if (response.hasStores) {
        setCurrentStep("welcome");
      } else {
        // Fetch options for onboarding
        const [businessTypes, salesChannelsData, productTypesData] = await Promise.all([
          storeApi.getBusinessTypes(),
          storeApi.getSalesChannels(),
          storeApi.getProductTypes(),
        ]);
        
        setBusinessTypeOptions(businessTypes.businessTypes || []);
        setSalesChannelOptions(salesChannelsData.salesChannels || []);
        setProductTypeOptions(productTypesData.productTypes || []);
      }
    } catch (error) {
      console.error("Failed to check store status:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStoreNameChange = (name: string) => {
    setStoreName(name);
    const url = name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .substring(0, 50);
    setStoreUrl(url);
  };

  const toggleSelection = (value: string, currentArray: string[], setter: (arr: string[]) => void) => {
    if (currentArray.includes(value)) {
      setter(currentArray.filter(item => item !== value));
    } else {
      setter([...currentArray, value]);
    }
  };

  const handleBusinessTypeSubmit = async () => {
    if (!businessType) return;
    setIsSubmitting(true);
    setError("");
    try {
      await storeApi.startOnboarding();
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
      setCurrentStep("store_setup");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to save. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStoreSetupSubmit = async () => {
    if (!storeName.trim() || !storeUrl.trim()) return;
    setIsSubmitting(true);
    setError("");
    try {
      await storeApi.completeOnboarding({
        storeName: storeName.trim(),
        storeUrl: storeUrl.trim(),
        storeDescription: storeDescription.trim(),
        currency,
      });
      // Refresh to show store management
      checkStoreStatus();
    } catch (err: any) {
      const serverMessage = err?.response?.data?.message;
      if (Array.isArray(serverMessage)) {
        setError(serverMessage.join(", "));
      } else {
        setError(serverMessage || "Failed to create store. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cley-blue mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Welcome / Has Stores - Show appropriate submenu
  if (currentStep === "welcome" && hasStores) {
    // Default to products if no submenu selected
    if (subMenu === null) {
      setShopSubMenu("products");
      return null;
    }

    if (subMenu === "home") {
      return <ShopHome setShopSubMenu={setShopSubMenu} />;
    }

    if (subMenu === "products") {
      return <ProductManagement currency={currency} setCurrency={setCurrency} />;
    }

    if (subMenu === "orders") {
      return <OrdersManagement />;
    }

    if (subMenu === "transactions") {
      return <TransactionsManagement />;
    }

    if (subMenu === "balance") {
      return <BalanceManagement />;
    }

    if (subMenu === "collections") {
      return <CollectionsManagement />;
    }

    if (subMenu === "inventory") {
      return <InventoryManagement />;
    }
  }

  // Welcome / No Stores
  if (currentStep === "welcome" && !hasStores) {
    return (
      <div className="max-w-xl mx-auto">
        <div className="text-center space-y-4 mb-8">
          <h1 className="text-4xl font-display font-bold text-gray-900">
            Welcome to Cley Business
          </h1>
          <p className="text-xl text-gray-600">
            Start selling your products and services with your own online store.
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-8 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShoppingBag size={32} className="text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Create Your Store</h3>
          <p className="text-gray-600 mb-6">
            Set up your store in just a few steps
          </p>
          <Button
            onClick={() => setCurrentStep("business_type")}
            className="bg-cley-blue hover:opacity-90 text-white font-medium py-3 text-lg rounded-lg border-0 w-full"
          >
            Get Started
          </Button>
        </div>
      </div>
    );
  }

  // Business Type Step
  if (currentStep === "business_type") {
    return (
      <div className="max-w-xl mx-auto">
        <div className="text-center space-y-4 mb-8">
          <h1 className="text-4xl font-display font-bold text-gray-900">
            Tell us about your business
          </h1>
          <p className="text-xl text-gray-600">
            We'll help you get set up based on your needs.
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-8">
          <div className="grid grid-cols-1 gap-4 mb-6">
            {businessTypeOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setBusinessType(option.value)}
                className={`p-4 text-left border rounded-lg transition-colors ${
                  businessType === option.value
                    ? 'border-cley-blue bg-blue-50 text-cley-blue'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="font-medium">{option.label}</div>
                {option.description && (
                  <p className="text-sm text-gray-600 mt-1">{option.description}</p>
                )}
              </button>
            ))}
          </div>

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <Button
            onClick={handleBusinessTypeSubmit}
            disabled={!businessType || isSubmitting}
            className="w-full bg-cley-blue hover:opacity-90 text-white font-medium py-3 text-lg rounded-lg border-0"
          >
            {isSubmitting ? "Saving..." : "Continue"}
          </Button>
        </div>
      </div>
    );
  }

  // Sales Channels Step
  if (currentStep === "sales_channels") {
    return (
      <div className="max-w-xl mx-auto">
        <div className="mb-6">
          <button
            onClick={() => setCurrentStep("business_type")}
            className="text-sm text-gray-500 hover:text-gray-700 mb-4"
          >
            ← Back
          </button>
        </div>

        <div className="text-center space-y-4 mb-8">
          <h1 className="text-4xl font-display font-bold text-gray-900">
            Where would you like to sell?
          </h1>
          <p className="text-xl text-gray-600">
            Pick as many as you like – you can always change these later.
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-8">
          <div className="grid grid-cols-1 gap-3 mb-6">
            {salesChannelOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => toggleSelection(option.value, salesChannels, setSalesChannels)}
                className={`p-4 text-left border rounded-lg transition-colors ${
                  salesChannels.includes(option.value)
                    ? 'border-cley-blue bg-blue-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{option.label}</div>
                    {option.description && (
                      <p className="text-sm text-gray-600 mt-1">{option.description}</p>
                    )}
                  </div>
                  {salesChannels.includes(option.value) && (
                    <div className="w-5 h-5 bg-cley-blue rounded-full flex items-center justify-center flex-shrink-0 ml-3">
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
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

          <Button
            onClick={handleSalesChannelsSubmit}
            disabled={salesChannels.length === 0 || isSubmitting}
            className="w-full bg-cley-blue hover:opacity-90 text-white font-medium py-3 text-lg rounded-lg border-0"
          >
            {isSubmitting ? "Saving..." : "Continue"}
          </Button>
        </div>
      </div>
    );
  }

  // Product Types Step
  if (currentStep === "product_types") {
    return (
      <div className="max-w-xl mx-auto">
        <div className="mb-6">
          <button
            onClick={() => setCurrentStep("sales_channels")}
            className="text-sm text-gray-500 hover:text-gray-700 mb-4"
          >
            ← Back
          </button>
        </div>

        <div className="text-center space-y-4 mb-8">
          <h1 className="text-4xl font-display font-bold text-gray-900">
            What will you sell?
          </h1>
          <p className="text-xl text-gray-600">
            Pick what you want to start with.
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-8">
          <div className="grid grid-cols-1 gap-3 mb-6">
            {productTypeOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => toggleSelection(option.value, productTypes, setProductTypes)}
                className={`p-4 text-left border rounded-lg transition-colors ${
                  productTypes.includes(option.value)
                    ? 'border-cley-blue bg-blue-50'
                    : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{option.label}</div>
                    {option.description && (
                      <p className="text-sm text-gray-600 mt-1">{option.description}</p>
                    )}
                  </div>
                  {productTypes.includes(option.value) && (
                    <div className="w-5 h-5 bg-cley-blue rounded-full flex items-center justify-center flex-shrink-0 ml-3">
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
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

          <Button
            onClick={handleProductTypesSubmit}
            disabled={productTypes.length === 0 || isSubmitting}
            className="w-full bg-cley-blue hover:opacity-90 text-white font-medium py-3 text-lg rounded-lg border-0"
          >
            {isSubmitting ? "Saving..." : "Continue"}
          </Button>
        </div>
      </div>
    );
  }

  // Store Setup Step
  if (currentStep === "store_setup") {
    return (
      <div className="max-w-xl mx-auto">
        <div className="mb-6">
          <button
            onClick={() => setCurrentStep("product_types")}
            className="text-sm text-gray-500 hover:text-gray-700 mb-4"
          >
            ← Back
          </button>
        </div>

        <div className="text-center space-y-4 mb-8">
          <h1 className="text-4xl font-display font-bold text-gray-900">
            Name your store
          </h1>
          <p className="text-xl text-gray-600">
            You can always change this later.
          </p>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-8">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Store Name
              </label>
              <input
                type="text"
                placeholder="My Awesome Store"
                value={storeName}
                onChange={(e) => handleStoreNameChange(e.target.value)}
                maxLength={100}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cley-blue"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Store URL
              </label>
              <div className="flex items-center">
                <span className="text-gray-500 text-sm mr-2">cley.me/</span>
                <input
                  type="text"
                  placeholder="my-store"
                  value={storeUrl}
                  onChange={(e) => setStoreUrl(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                  maxLength={50}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cley-blue"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description (Optional)
              </label>
              <textarea
                placeholder="Tell customers about your store..."
                value={storeDescription}
                onChange={(e) => setStoreDescription(e.target.value)}
                maxLength={500}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cley-blue"
              />
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <Button
              onClick={handleStoreSetupSubmit}
              disabled={!storeName.trim() || !storeUrl.trim() || isSubmitting}
              className="w-full bg-cley-blue hover:opacity-90 text-white font-medium py-3 text-lg rounded-lg border-0"
            >
              {isSubmitting ? "Creating your store..." : "Create Store"}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

// Shop Home Component
function ShopHome({ setShopSubMenu }: { setShopSubMenu: (menu: "home" | "products" | "collections" | "inventory" | null) => void }) {
  const [stores, setStores] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(["setup-guide"]));
  const [storeSettings, setStoreSettings] = useState<{[key: string]: any}>({});

  useEffect(() => {
    fetchStores();
  }, []);

  const fetchStores = async () => {
    try {
      const response = await storeApi.getStores();
      setStores(response.stores || []);
      // Initialize store settings
      const settings: any = {};
      response.stores?.forEach((store: any) => {
        settings[store.id] = {
          status: store.status,
          allowReviews: store.allowReviews,
          enableInventoryTracking: store.enableInventoryTracking,
          lowStockThreshold: store.lowStockThreshold || 5
        };
      });
      setStoreSettings(settings);
    } catch (error) {
      console.error("Failed to fetch stores:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId);
    } else {
      newExpanded.add(sectionId);
    }
    setExpandedSections(newExpanded);
  };

  const handleStoreStatusUpdate = async (storeId: string, status: string) => {
    try {
      await storeApi.updateStoreStatus(storeId, status as any);
      setStoreSettings(prev => ({
        ...prev,
        [storeId]: { ...prev[storeId], status }
      }));
      await fetchStores(); // Refresh stores
      
      // Show success message
      const { toast } = await import('@/hooks/use-toast');
      toast({
        title: "Success",
        description: `Store status updated to ${status}`,
      });
    } catch (error: any) {
      console.error("Failed to update store status:", error);
      
      // Show error message to user
      const { toast } = await import('@/hooks/use-toast');
      let errorMessage = "Failed to update store status";
      
      if (error?.response?.data?.message) {
        if (Array.isArray(error.response.data.message)) {
          errorMessage = error.response.data.message.join(', ');
        } else {
          errorMessage = error.response.data.message;
        }
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const handleStoreSettingsUpdate = async (storeId: string, updates: any) => {
    try {
      await storeApi.updateStore(storeId, updates);
      setStoreSettings(prev => ({
        ...prev,
        [storeId]: { ...prev[storeId], ...updates }
      }));
      
      // Show success message
      const { toast } = await import('@/hooks/use-toast');
      toast({
        title: "Success",
        description: "Store settings updated successfully",
      });
    } catch (error: any) {
      console.error("Failed to update store settings:", error);
      
      // Show error message to user
      const { toast } = await import('@/hooks/use-toast');
      let errorMessage = "Failed to update store settings";
      
      if (error?.response?.data?.message) {
        if (Array.isArray(error.response.data.message)) {
          errorMessage = error.response.data.message.join(', ');
        } else {
          errorMessage = error.response.data.message;
        }
      }
      
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cley-blue mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Get ready to sell</h2>
        <p className="text-gray-600">
          Based on what you've told us, here's a guide to get started. As your business grows,
          you'll get fresh tips and insights here.
        </p>
      </div>

      {/* Accordion Sections */}
      <div className="space-y-4">
        {/* Setup Guide Section */}
        <div className="bg-white rounded-lg border border-gray-200">
          <button
            onClick={() => toggleSection("setup-guide")}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
          >
            <div className="text-left">
            <h3 className="text-lg font-semibold text-gray-900">Setup guide</h3>
            <p className="text-sm text-gray-600">
              Use this personalized guide to get your store up and running.
            </p>
          </div>
            <ChevronDown 
              size={20} 
              className={`text-gray-400 transition-transform ${expandedSections.has("setup-guide") ? "rotate-180" : ""}`} 
            />
          </button>
          
          {expandedSections.has("setup-guide") && (
            <div className="px-6 pb-6 border-t border-gray-200">
              <div className="flex items-center space-x-2 mb-4 pt-4">
                {(() => {
                  const hasProducts = stores.some(store => (store.totalProducts || 0) > 0);
                  const hasActiveStore = stores.some(store => store.status === 'active');
                  const completedSteps = (hasProducts ? 1 : 0) + (hasActiveStore ? 1 : 0);
                  const totalSteps = 5; // Total setup steps
                  const percentage = (completedSteps / totalSteps) * 100;
                  
                  return (
                    <>
                      <span className="text-sm font-medium text-gray-600">{completedSteps} / {totalSteps} completed</span>
          <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div className="bg-gray-900 h-2 rounded-full transition-all duration-300" style={{ width: `${percentage}%` }}></div>
          </div>
                    </>
                  );
                })()}
        </div>

        {/* Add products section */}
        <div className="border-t pt-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h4 className="font-semibold text-gray-900 mb-2 flex items-center">
                      <span className={`w-6 h-6 rounded-full border-2 mr-3 ${
                        stores.some(store => (store.totalProducts || 0) > 0) 
                          ? 'border-green-500 bg-green-500' 
                          : 'border-gray-300'
                      }`}>
                        {stores.some(store => (store.totalProducts || 0) > 0) && (
                          <span className="text-white text-xs flex items-center justify-center h-full">✓</span>
                        )}
                      </span>
                      {stores.some(store => (store.totalProducts || 0) > 0) ? 'Manage your products' : 'Add your first product'}
              </h4>
              <p className="text-sm text-gray-600 ml-9 mb-4">
                      {stores.some(store => (store.totalProducts || 0) > 0) 
                        ? 'You have products! Manage your inventory, pricing, and product details.'
                        : 'Write a description, add photos, and set pricing for the products you plan to sell.'
                      }
              </p>
              <div className="flex items-center space-x-3 ml-9">
                <Button 
                  onClick={() => setShopSubMenu("products")}
                  className="bg-gray-900 hover:bg-gray-800 text-white font-medium px-6 py-2 rounded-lg border-0"
                >
                        {stores.some(store => (store.totalProducts || 0) > 0) ? 'Manage Products' : 'Add product'}
                </Button>
                <Button variant="outline" className="font-medium px-6 py-2 rounded-lg">
                  Import products
                </Button>
              </div>
            </div>
                  <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                    <ShoppingBag size={24} className="text-gray-400" />
            </div>
          </div>
        </div>

              {/* Manage digital products */}
              <div className="border-t pt-4 mt-4">
                <h4 className="font-semibold text-gray-900 mb-2 flex items-center">
                  <span className="w-6 h-6 rounded-full border-2 border-gray-300 mr-3"></span>
                  Manage your digital products
                </h4>
                <p className="text-sm text-gray-600 ml-9">
                  Upload and organize your digital downloads, courses, and other digital offerings.
                </p>
      </div>
            </div>
          )}
        </div>

        {/* Store Settings Section */}
        <div className="bg-white rounded-lg border border-gray-200">
          <button
            onClick={() => toggleSection("store-settings")}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
          >
            <div className="text-left">
              <h3 className="text-lg font-semibold text-gray-900">Store settings</h3>
              <p className="text-sm text-gray-600">
                Manage your store status, inventory tracking, and other preferences.
              </p>
            </div>
            <ChevronDown 
              size={20} 
              className={`text-gray-400 transition-transform ${expandedSections.has("store-settings") ? "rotate-180" : ""}`} 
            />
          </button>
          
          {expandedSections.has("store-settings") && (
            <div className="px-6 pb-6 border-t border-gray-200">
              <div className="space-y-6 pt-4">
                {stores.map((store) => (
                  <div key={store.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="font-semibold text-gray-900">{store.name}</h4>
                        <p className="text-sm text-gray-600">cley.me/{store.storeUrl}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          store.status === 'active' ? 'bg-green-100 text-green-800' :
                          store.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                          store.status === 'paused' ? 'bg-orange-100 text-orange-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {store.status}
                        </span>
                      </div>
                    </div>

                    {/* Store Status Controls */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm font-medium">Store Status</Label>
                        <Select
                          value={storeSettings[store.id]?.status || store.status}
                          onValueChange={(value) => handleStoreStatusUpdate(store.id, value)}
                        >
                          <SelectTrigger className="mt-1">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="draft">Draft</SelectItem>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="paused">Paused</SelectItem>
                            <SelectItem value="archived">Archived</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label className="text-sm font-medium">Low Stock Threshold</Label>
                        <Input
                          type="number"
                          value={storeSettings[store.id]?.lowStockThreshold || 5}
                          onChange={(e) => handleStoreSettingsUpdate(store.id, { 
                            lowStockThreshold: parseInt(e.target.value) 
                          })}
                          className="mt-1"
                          min="1"
                        />
                      </div>
                    </div>

                    {/* Additional Settings */}
                    <div className="mt-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label className="text-sm font-medium">Allow Reviews</Label>
                          <p className="text-xs text-gray-500">Let customers leave reviews on products</p>
                        </div>
                        <Switch
                          checked={storeSettings[store.id]?.allowReviews ?? true}
                          onCheckedChange={(checked) => handleStoreSettingsUpdate(store.id, { 
                            allowReviews: checked 
                          })}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <Label className="text-sm font-medium">Inventory Tracking</Label>
                          <p className="text-xs text-gray-500">Track stock levels and send low stock alerts</p>
                        </div>
                        <Switch
                          checked={storeSettings[store.id]?.enableInventoryTracking ?? true}
                          onCheckedChange={(checked) => handleStoreSettingsUpdate(store.id, { 
                            enableInventoryTracking: checked 
                          })}
                        />
                      </div>
                    </div>

                    {/* Store Stats */}
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <p className="text-2xl font-bold text-gray-900">{store.totalProducts || 0}</p>
                          <p className="text-sm text-gray-600">Products</p>
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-gray-900">{store.totalOrders || 0}</p>
                          <p className="text-sm text-gray-600">Orders</p>
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-gray-900">
                            {store.currency || 'USD'} {typeof store.totalRevenue === 'number' ? store.totalRevenue.toFixed(2) : (store.totalRevenue || '0.00')}
                          </p>
                          <p className="text-sm text-gray-600">Revenue</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Online Store Section */}
        <div className="bg-white rounded-lg border border-gray-200">
          <button
            onClick={() => toggleSection("online-store")}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
          >
            <div className="text-left">
              <h3 className="text-lg font-semibold text-gray-900">Set up your online store</h3>
              <p className="text-sm text-gray-600">
                Customize your store appearance and configure sales channels.
              </p>
            </div>
            <ChevronDown 
              size={20} 
              className={`text-gray-400 transition-transform ${expandedSections.has("online-store") ? "rotate-180" : ""}`} 
            />
          </button>
          
          {expandedSections.has("online-store") && (
            <div className="px-6 pb-6 border-t border-gray-200">
              <div className="pt-4">
                <p className="text-gray-600 mb-4">Configure your store's appearance and sales channels.</p>
                <Button variant="outline" className="font-medium px-6 py-2 rounded-lg">
                  Customize Store
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Launch Store Section */}
        <div className="bg-white rounded-lg border border-gray-200">
          <button
            onClick={() => toggleSection("launch-store")}
            className="w-full px-6 py-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
          >
            <div className="text-left">
              <h3 className="text-lg font-semibold text-gray-900">Launch your online store</h3>
              <p className="text-sm text-gray-600">
                Make your store live and start accepting orders.
              </p>
            </div>
            <ChevronDown 
              size={20} 
              className={`text-gray-400 transition-transform ${expandedSections.has("launch-store") ? "rotate-180" : ""}`} 
            />
          </button>
          
          {expandedSections.has("launch-store") && (
            <div className="px-6 pb-6 border-t border-gray-200">
              <div className="pt-4">
                <p className="text-gray-600 mb-4">Ready to go live? Make sure everything is set up correctly.</p>
                <Button className="bg-green-600 hover:bg-green-700 text-white font-medium px-6 py-2 rounded-lg">
                  Launch Store
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Toast notifications */}
      <Toaster />
    </div>
  );
}

// Collections Management Component
function CollectionsManagement() {
  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Collections</h2>
        <p className="text-gray-600">Group your products into collections</p>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
        <Package size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Create collections</h3>
        <p className="text-gray-600 mb-6">
          Collections coming soon
        </p>
      </div>
    </div>
  );
}

// Inventory Management Component
function InventoryManagement() {
  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Inventory</h2>
        <p className="text-gray-600">Manage your product inventory</p>
      </div>
      <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
        <BarChart3 size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Track inventory</h3>
        <p className="text-gray-600 mb-6">
          Inventory management coming soon
        </p>
      </div>
    </div>
  );
}

// Product Management Component
function ProductManagement({ currency, setCurrency }: { currency: string; setCurrency: (currency: string) => void }) {
  const [stores, setStores] = useState<any[]>([]);
  const [selectedStore, setSelectedStore] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"createdAt" | "updatedAt" | "title" | "price" | "inventoryQuantity">("createdAt");
  const [sortOrder, setSortOrder] = useState<"ASC" | "DESC">("DESC");
  const [availabilityFilter, setAvailabilityFilter] = useState<"all" | "in_stock" | "low_stock" | "out_of_stock">("all");
  
  // Dialog states for bulk operations
  const [showBulkTagsDialog, setShowBulkTagsDialog] = useState(false);
  const [showBulkPriceDialog, setShowBulkPriceDialog] = useState(false);
  const [bulkTagsInput, setBulkTagsInput] = useState("");
  const [bulkPriceInput, setBulkPriceInput] = useState("");

  useEffect(() => {
    fetchStores();
  }, []);

  const fetchStores = async () => {
    try {
      const response = await storeApi.getStores(false);
      setStores(response.stores || []);
      if (response.stores && response.stores.length > 0) {
        setSelectedStore(response.stores[0]);
        fetchProducts(response.stores[0].id);
      }
    } catch (error) {
      console.error("Failed to fetch stores:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchProducts = async (storeId: string) => {
    try {
      const response = await productApi.getProducts(storeId, false);
      setProducts(response.products || []);
    } catch (error) {
      console.error("Failed to fetch products:", error);
    }
  };

  const handleSaveProduct = () => {
    setShowAddProduct(false);
    setEditingProduct(null);
    if (selectedStore) {
      fetchProducts(selectedStore.id);
    }
  };

  const handleCancelProduct = () => {
    setShowAddProduct(false);
    setEditingProduct(null);
  };

  // Enhanced handlers for new API endpoints
  const handleSearchProducts = async () => {
    if (!selectedStore || !searchQuery.trim()) return;
    
    try {
      const searchParams = {
        search: searchQuery,
        sortBy,
        sortOrder,
        ...(availabilityFilter !== "all" && { availability: availabilityFilter })
      };
      
      const response = await productApi.searchProducts(selectedStore.id, searchParams);
      setProducts(response.products || []);
    } catch (error) {
      console.error("Failed to search products:", error);
    }
  };

  const handleBulkUpdateTags = async () => {
    if (!selectedStore || selectedProducts.length === 0 || !bulkTagsInput.trim()) return;
    
    try {
      const tags = bulkTagsInput.split(',').map(t => t.trim()).filter(Boolean);
      await productApi.bulkUpdateTags(selectedStore.id, {
        productIds: selectedProducts,
        tags
      });
      
      // Refresh products
      await fetchProducts(selectedStore.id);
      setSelectedProducts([]);
      setShowBulkTagsDialog(false);
      setBulkTagsInput("");
    } catch (error) {
      console.error("Failed to bulk update tags:", error);
    }
  };

  const handleBulkUpdatePrice = async () => {
    if (!selectedStore || selectedProducts.length === 0 || !bulkPriceInput.trim()) return;
    
    try {
      const price = parseFloat(bulkPriceInput);
      if (isNaN(price)) return;
      
      await productApi.bulkUpdatePrice(selectedStore.id, {
        productIds: selectedProducts,
        price
      });
      
      // Refresh products
      await fetchProducts(selectedStore.id);
      setSelectedProducts([]);
      setShowBulkPriceDialog(false);
      setBulkPriceInput("");
    } catch (error) {
      console.error("Failed to bulk update price:", error);
    }
  };

  const handleDuplicateProduct = async (productId: string) => {
    if (!selectedStore) return;
    
    try {
      await productApi.duplicateProduct(selectedStore.id, productId);
      await fetchProducts(selectedStore.id);
    } catch (error) {
      console.error("Failed to duplicate product:", error);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (!selectedStore) return;
    
    try {
      await productApi.deleteProduct(selectedStore.id, productId);
      await fetchProducts(selectedStore.id);
    } catch (error) {
      console.error("Failed to delete product:", error);
    }
  };

  const handlePublishProduct = async (productId: string, isPublished: boolean) => {
    if (!selectedStore) return;
    
    try {
      await productApi.publishProduct(selectedStore.id, productId, isPublished);
      await fetchProducts(selectedStore.id);
    } catch (error) {
      console.error("Failed to update product publish status:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cley-blue mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show product editor
  if (showAddProduct || editingProduct) {
    return (
      <ProductEditor
        product={editingProduct}
        storeId={selectedStore?.id}
        currency={currency}
        setCurrency={setCurrency}
        onSave={handleSaveProduct}
        onCancel={handleCancelProduct}
      />
    );
  }

  if (products.length === 0 && !showAddProduct) {
    return (
      <div className="max-w-4xl">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Products</h2>
          <p className="text-gray-600">Manage your store products</p>
        </div>

        {/* Empty State */}
        <div className="bg-white rounded-lg border border-gray-200 p-12 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShoppingBag size={32} className="text-gray-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            Add your first product
          </h3>
          <p className="text-gray-600 mb-6 max-w-md mx-auto">
            Write a description, add photos, and set pricing for the products you plan to sell.
          </p>
          <div className="flex items-center justify-center space-x-4">
            <Button
              onClick={() => setShowAddProduct(true)}
              className="bg-gray-900 hover:bg-gray-800 text-white font-medium px-6 py-3 rounded-lg border-0"
            >
              Add product
            </Button>
            <Button
              variant="outline"
              className="font-medium px-6 py-3 rounded-lg"
            >
              Import products
            </Button>
          </div>
        </div>

        {/* Additional Cards */}
        <div className="mt-6 bg-white rounded-lg border border-gray-200 p-6">
          <h4 className="font-semibold text-gray-900 mb-2">Manage your digital products</h4>
          <p className="text-sm text-gray-600">
            Sell digital downloads, services, or subscriptions
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Products</h2>
          <p className="text-gray-600">{products.length} products</p>
        </div>
        <Button
          onClick={() => setShowAddProduct(true)}
          className="bg-gray-900 hover:bg-gray-800 text-white font-medium px-6 py-3 rounded-lg border-0"
        >
          Add product
        </Button>
      </div>

      {/* Search and Filters - Mobile Responsive */}
      <div className="mb-6 bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search Input - Full width on mobile */}
          <div className="flex-1">
            <Input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
            />
          </div>
          
          {/* Filters - Stack on mobile, inline on desktop */}
          <div className="flex flex-col sm:flex-row gap-3 lg:gap-4">
            <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="createdAt">Created Date</SelectItem>
                <SelectItem value="updatedAt">Updated Date</SelectItem>
                <SelectItem value="title">Title</SelectItem>
                <SelectItem value="price">Price</SelectItem>
                <SelectItem value="inventoryQuantity">Stock</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={sortOrder} onValueChange={(value: any) => setSortOrder(value)}>
              <SelectTrigger className="w-full sm:w-[140px]">
                <SelectValue placeholder="Order" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="DESC">Newest First</SelectItem>
                <SelectItem value="ASC">Oldest First</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={availabilityFilter} onValueChange={(value: any) => setAvailabilityFilter(value)}>
              <SelectTrigger className="w-full sm:w-[160px]">
                <SelectValue placeholder="Filter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Products</SelectItem>
                <SelectItem value="in_stock">In Stock</SelectItem>
                <SelectItem value="low_stock">Low Stock</SelectItem>
                <SelectItem value="out_of_stock">Out of Stock</SelectItem>
              </SelectContent>
            </Select>
            
            <Button
              onClick={handleSearchProducts}
              className="bg-cley-blue hover:bg-blue-700 text-white px-6 py-2 rounded-lg whitespace-nowrap"
            >
              Search
            </Button>
          </div>
        </div>
      </div>

      {/* Bulk Actions - Mobile Responsive */}
      {selectedProducts.length > 0 && (
        <div className="mb-4 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span className="text-blue-800 font-medium">
              {selectedProducts.length} product{selectedProducts.length !== 1 ? 's' : ''} selected
            </span>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <Button
                onClick={() => setShowBulkTagsDialog(true)}
                variant="outline"
                size="sm"
                className="w-full sm:w-auto"
              >
                Update Tags
              </Button>
              <Button
                onClick={() => setShowBulkPriceDialog(true)}
                variant="outline"
                size="sm"
                className="w-full sm:w-auto"
              >
                Update Price
              </Button>
              <Button
                onClick={() => setSelectedProducts([])}
                variant="ghost"
                size="sm"
                className="w-full sm:w-auto"
              >
                Clear Selection
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Products List */}
      <div className="bg-white rounded-lg border border-gray-200">
        <div className="divide-y divide-gray-200">
          {products.map((product) => (
            <div key={product.id} className={`p-4 hover:bg-gray-50 transition-colors ${selectedProducts.includes(product.id) ? 'bg-blue-50' : ''}`}>
              {/* Mobile Layout */}
              <div className="block sm:hidden">
                <div className="flex items-start space-x-3 mb-3">
                  <input
                    type="checkbox"
                    checked={selectedProducts.includes(product.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedProducts([...selectedProducts, product.id]);
                      } else {
                        setSelectedProducts(selectedProducts.filter(id => id !== product.id));
                      }
                    }}
                    className="w-4 h-4 text-cley-blue border-gray-300 rounded focus:ring-cley-blue mt-1"
                  />
                  <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0 cursor-pointer" onClick={() => setEditingProduct(product)}>
                    {product.images && product.images.length > 0 ? (
                      <img
                        src={product.images[0].imageUrl}
                        alt={product.title}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    ) : (
                      <ShoppingBag size={20} className="text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setEditingProduct(product)}>
                    <h4 className="font-medium text-gray-900 truncate">{product.title}</h4>
                    <div className="mt-1 space-y-1">
                      <div className="text-sm text-gray-600">
                        {currency === "NGN" ? "₦" : "$"}{typeof product.price === 'number' ? product.price.toFixed(2) : product.price || "0.00"}
                      </div>
                      <div className="text-sm text-gray-500">
                        {product.inventoryQuantity || 0} in stock
                      </div>
                      {product.tags && product.tags.length > 0 && (
                        <div className="text-xs text-gray-500">
                          {product.tags.slice(0, 2).join(', ')}
                          {product.tags.length > 2 && ` +${product.tags.length - 2} more`}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {product.isPublished ? (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                        Published
                      </span>
                    ) : (
                      <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                        Draft
                      </span>
                    )}
                    {product.status === 'active' ? (
                      <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                        Active
                      </span>
                    ) : (
                      <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded">
                        {product.status}
                      </span>
                    )}
                    {product.type === 'digital' && (
                      <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded flex items-center space-x-1">
                        <span>📄</span>
                        <span>Digital</span>
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    <Button
                      onClick={() => setEditingProduct(product)}
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                    >
                      <Edit3 size={14} />
                    </Button>
                    <Button
                      onClick={() => handleDuplicateProduct(product.id)}
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                    >
                      <Copy size={14} />
                    </Button>
                    <Button
                      onClick={() => handlePublishProduct(product.id, !product.isPublished)}
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                    >
                      {product.isPublished ? "Hide" : "Show"}
                    </Button>
                    <Button
                      onClick={() => {
                        if (confirm(`Are you sure you want to delete "${product.title}"?`)) {
                          handleDeleteProduct(product.id);
                        }
                      }}
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                    >
                      <X size={14} />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Desktop Layout */}
              <div className="hidden sm:flex items-center space-x-4">
                <input
                  type="checkbox"
                  checked={selectedProducts.includes(product.id)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedProducts([...selectedProducts, product.id]);
                    } else {
                      setSelectedProducts(selectedProducts.filter(id => id !== product.id));
                    }
                  }}
                  className="w-4 h-4 text-cley-blue border-gray-300 rounded focus:ring-cley-blue"
                />

                <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0 cursor-pointer" onClick={() => setEditingProduct(product)}>
                  {product.images && product.images.length > 0 ? (
                    <img
                      src={product.images[0].imageUrl}
                      alt={product.title}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  ) : (
                    <ShoppingBag size={24} className="text-gray-400" />
                  )}
                </div>

                <div className="flex-1 min-w-0 cursor-pointer" onClick={() => setEditingProduct(product)}>
                  <h4 className="font-medium text-gray-900 truncate">{product.title}</h4>
                  <div className="flex items-center space-x-4 mt-1">
                    <span className="text-sm text-gray-600">
                      {currency === "NGN" ? "₦" : "$"}{typeof product.price === 'number' ? product.price.toFixed(2) : product.price || "0.00"}
                    </span>
                    <span className="text-sm text-gray-500">
                      {product.inventoryQuantity || 0} in stock
                    </span>
                    {product.tags && product.tags.length > 0 && (
                      <span className="text-xs text-gray-500">
                        {product.tags.slice(0, 2).join(', ')}
                        {product.tags.length > 2 && ` +${product.tags.length - 2} more`}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  {product.isPublished ? (
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                      Published
                    </span>
                  ) : (
                    <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                      Draft
                    </span>
                  )}
                  {product.status === 'active' ? (
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                      Active
                    </span>
                  ) : (
                    <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded">
                      {product.status}
                    </span>
                  )}
                  {product.type === 'digital' && (
                    <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded flex items-center space-x-1">
                      <span>📄</span>
                      <span>Digital</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center space-x-1">
                  <Button
                    onClick={() => setEditingProduct(product)}
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                  >
                    <Edit3 size={16} />
                  </Button>
                  <Button
                    onClick={() => handleDuplicateProduct(product.id)}
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                  >
                    <Copy size={16} />
                  </Button>
                  <Button
                    onClick={() => handlePublishProduct(product.id, !product.isPublished)}
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                  >
                    {product.isPublished ? "Hide" : "Show"}
                  </Button>
                  <Button
                    onClick={() => {
                      if (confirm(`Are you sure you want to delete "${product.title}"?`)) {
                        handleDeleteProduct(product.id);
                      }
                    }}
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                  >
                    <X size={16} />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bulk Update Tags Dialog */}
      <Dialog open={showBulkTagsDialog} onOpenChange={setShowBulkTagsDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Update Tags</DialogTitle>
            <DialogDescription>
              Update tags for {selectedProducts.length} selected product{selectedProducts.length !== 1 ? 's' : ''}. 
              Enter tags separated by commas.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="bulk-tags">Tags</Label>
              <Input
                id="bulk-tags"
                placeholder="e.g., premium, sale, featured"
                value={bulkTagsInput}
                onChange={(e) => setBulkTagsInput(e.target.value)}
              />
              <p className="text-sm text-gray-500 mt-1">
                Separate multiple tags with commas
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowBulkTagsDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleBulkUpdateTags} disabled={!bulkTagsInput.trim()}>
              Update Tags
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Update Price Dialog */}
      <Dialog open={showBulkPriceDialog} onOpenChange={setShowBulkPriceDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Update Price</DialogTitle>
            <DialogDescription>
              Update the price for {selectedProducts.length} selected product{selectedProducts.length !== 1 ? 's' : ''}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="bulk-price">New Price</Label>
              <div className="flex items-center space-x-2">
                <span className="text-gray-500">{currency === "NGN" ? "₦" : "$"}</span>
                <Input
                  id="bulk-price"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={bulkPriceInput}
                  onChange={(e) => setBulkPriceInput(e.target.value)}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowBulkPriceDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleBulkUpdatePrice} disabled={!bulkPriceInput.trim() || isNaN(parseFloat(bulkPriceInput))}>
              Update Price
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AppearanceContent() {
  return (
    <div className="max-w-4xl">
      <div className="bg-white rounded-lg p-8 text-center border border-gray-200">
        <Palette size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Appearance Settings</h3>
        <p className="text-gray-600">Customize your page appearance.</p>
      </div>
    </div>
  );
}

function EventsContent() {
  return (
    <div className="max-w-4xl">
      <div className="bg-white rounded-lg p-8 text-center border border-gray-200">
        <Calendar size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Events Coming Soon</h3>
        <p className="text-gray-600">Event management features will be available soon.</p>
      </div>
    </div>
  );
}

function AudienceContent() {
  return (
    <div className="max-w-4xl">
      <div className="bg-white rounded-lg p-8 text-center border border-gray-200">
        <Users size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Audience Analytics</h3>
        <p className="text-gray-600">Track your audience growth and engagement.</p>
      </div>
    </div>
  );
}

function AnalyticsContent() {
  return (
    <div className="max-w-4xl">
      <div className="bg-white rounded-lg p-8 text-center border border-gray-200">
        <BarChart3 size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Analytics Dashboard</h3>
        <p className="text-gray-600">View detailed analytics and insights.</p>
      </div>
    </div>
  );
}

function SettingsContent() {
  return (
    <div className="max-w-4xl">
      <div className="bg-white rounded-lg p-8 text-center border border-gray-200">
        <Settings size={48} className="mx-auto text-gray-400 mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Account Settings</h3>
        <p className="text-gray-600">Manage your account and preferences.</p>
      </div>
    </div>
  );
}

// Orders Management Component
function OrdersManagement() {
  const [orders, setOrders] = useState<any[]>([]);
  const [stores, setStores] = useState<any[]>([]);
  const [selectedStore, setSelectedStore] = useState<string>("");
  const [filters, setFilters] = useState({
    status: "all",
    startDate: "",
    endDate: "",
    page: 1,
    limit: 20
  });
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState<any>(null);

  useEffect(() => {
    fetchStores();
  }, []);

  useEffect(() => {
    if (selectedStore) {
      fetchOrders();
    }
  }, [selectedStore, filters]);

  const fetchStores = async () => {
    try {
      const response = await storeApi.getStores();
      setStores(response.stores || []);
      if (response.stores?.length > 0) {
        setSelectedStore(response.stores[0].id);
      }
    } catch (error) {
      console.error("Failed to fetch stores:", error);
    }
  };

  const fetchOrders = async () => {
    if (!selectedStore) return;
    
    setIsLoading(true);
    try {
      // Convert "all" to empty string for API
      const apiFilters = {
        ...filters,
        status: filters.status === "all" ? "" : filters.status
      };
      const response = await orderApi.getStoreOrders(selectedStore, apiFilters);
      setOrders(response.orders || []);
      setPagination(response.pagination);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId: string, status: string) => {
    try {
      await orderApi.updateOrderStatus(selectedStore, orderId, { status });
      await fetchOrders();
      
      const { toast } = await import('@/hooks/use-toast');
      toast({
        title: "Success",
        description: `Order status updated to ${status}`,
      });
    } catch (error: any) {
      const { toast } = await import('@/hooks/use-toast');
      toast({
        title: "Error",
        description: "Failed to update order status",
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'confirmed': return 'bg-blue-100 text-blue-800';
      case 'processing': return 'bg-purple-100 text-purple-800';
      case 'shipped': return 'bg-indigo-100 text-indigo-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      case 'refunded': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading && !orders.length) {
    return (
      <div className="max-w-6xl">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cley-blue mx-auto mb-4"></div>
          <p className="text-gray-600">Loading orders...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Orders</h2>
        <p className="text-gray-600">Manage and track customer orders</p>
      </div>

      {/* Store Selector */}
      <div className="mb-6">
        <Label className="text-sm font-medium">Select Store</Label>
        <Select value={selectedStore} onValueChange={setSelectedStore}>
          <SelectTrigger className="mt-1 w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {stores.map((store) => (
              <SelectItem key={store.id} value={store.id}>
                {store.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <Label className="text-sm font-medium">Status</Label>
            <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="processing">Processing</SelectItem>
                <SelectItem value="shipped">Shipped</SelectItem>
                <SelectItem value="delivered">Delivered</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="refunded">Refunded</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label className="text-sm font-medium">Start Date</Label>
            <Input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
              className="mt-1"
            />
          </div>
          
          <div>
            <Label className="text-sm font-medium">End Date</Label>
            <Input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
              className="mt-1"
            />
          </div>
          
          <div className="flex items-end">
            <Button 
              onClick={() => setFilters(prev => ({ ...prev, page: 1 }))}
              className="w-full"
            >
              Apply Filters
            </Button>
          </div>
        </div>
      </div>

      {/* Orders List */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        {orders.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingCart size={32} className="text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No orders found</h3>
            <p className="text-gray-600 max-w-md mx-auto">Orders will appear here once customers start making purchases. Share your store link to start receiving orders!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {orders.map((order) => (
              <div key={order.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">#{order.orderNumber}</h3>
                    <p className="text-sm text-gray-600">{order.customer?.firstName} {order.customer?.lastName}</p>
                    <p className="text-sm text-gray-500">{order.customer?.email}</p>
                  </div>
                  <div className="text-right">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                    <p className="text-lg font-semibold text-gray-900 mt-2">
                      {order.currency} {typeof order.totalAmount === 'number' ? order.totalAmount.toFixed(2) : order.totalAmount}
                    </p>
                    <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Shipping Address</h4>
                    <p className="text-sm text-gray-600">
                      {order.shippingAddress?.address}<br />
                      {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.postalCode}<br />
                      {order.shippingAddress?.country}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">Order Items</h4>
                    <div className="space-y-1">
                      {order.items?.map((item: any, index: number) => (
                        <p key={index} className="text-sm text-gray-600">
                          {item.quantity}x {item.productSnapshot?.title || 'Product'}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Select
                      value={order.status}
                      onValueChange={(value) => handleStatusUpdate(order.id, value)}
                    >
                      <SelectTrigger className="w-40">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="confirmed">Confirmed</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="shipped">Shipped</SelectItem>
                        <SelectItem value="delivered">Delivered</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                        <SelectItem value="refunded">Refunded</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button variant="outline" size="sm">
                    View Details
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} orders
              </p>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFilters(prev => ({ ...prev, page: prev.page - 1 }))}
                  disabled={pagination.page <= 1}
                  className="flex items-center space-x-1"
                >
                  <ChevronLeft size={16} />
                  <span>Previous</span>
                </Button>
                <span className="px-3 py-1 text-sm text-gray-600">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFilters(prev => ({ ...prev, page: prev.page + 1 }))}
                  disabled={pagination.page >= pagination.totalPages}
                  className="flex items-center space-x-1"
                >
                  <span>Next</span>
                  <ChevronRight size={16} />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Transactions Management Component
function TransactionsManagement() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [stores, setStores] = useState<any[]>([]);
  const [selectedStore, setSelectedStore] = useState<string>("");
  const [filters, setFilters] = useState({
    status: "all",
    startDate: "",
    endDate: "",
    page: 1,
    limit: 20
  });
  const [isLoading, setIsLoading] = useState(true);
  const [pagination, setPagination] = useState<any>(null);

  useEffect(() => {
    fetchStores();
  }, []);

  useEffect(() => {
    if (selectedStore) {
      fetchTransactions();
    }
  }, [selectedStore, filters]);

  const fetchStores = async () => {
    try {
      const response = await storeApi.getStores();
      setStores(response.stores || []);
      if (response.stores?.length > 0) {
        setSelectedStore(response.stores[0].id);
      }
    } catch (error) {
      console.error("Failed to fetch stores:", error);
    }
  };

  const fetchTransactions = async () => {
    if (!selectedStore) return;
    
    setIsLoading(true);
    try {
      // Convert "all" to empty string for API
      const apiFilters = {
        ...filters,
        status: filters.status === "all" ? "" : filters.status
      };
      const response = await transactionApi.getStoreTransactions(selectedStore, apiFilters);
      setTransactions(response.transactions || []);
      setPagination(response.pagination);
    } catch (error) {
      console.error("Failed to fetch transactions:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'failed': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      case 'refunded': return 'bg-blue-100 text-blue-800';
      case 'disputed': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading && !transactions.length) {
    return (
      <div className="max-w-6xl">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cley-blue mx-auto mb-4"></div>
          <p className="text-gray-600">Loading transactions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Transactions</h2>
        <p className="text-gray-600">Track payment transactions and revenue</p>
      </div>

      {/* Store Selector */}
      <div className="mb-6">
        <Label className="text-sm font-medium">Select Store</Label>
        <Select value={selectedStore} onValueChange={setSelectedStore}>
          <SelectTrigger className="mt-1 w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {stores.map((store) => (
              <SelectItem key={store.id} value={store.id}>
                {store.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <Label className="text-sm font-medium">Status</Label>
            <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
                <SelectItem value="refunded">Refunded</SelectItem>
                <SelectItem value="disputed">Disputed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label className="text-sm font-medium">Start Date</Label>
            <Input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
              className="mt-1"
            />
          </div>
          
          <div>
            <Label className="text-sm font-medium">End Date</Label>
            <Input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
              className="mt-1"
            />
          </div>
          
          <div className="flex items-end">
            <Button 
              onClick={() => setFilters(prev => ({ ...prev, page: 1 }))}
              className="w-full"
            >
              Apply Filters
            </Button>
          </div>
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        {transactions.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CreditCard size={32} className="text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No transactions found</h3>
            <p className="text-gray-600 max-w-md mx-auto">Payment transactions will appear here once customers make purchases. Track your revenue and payment processing here.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {transactions.map((transaction) => (
              <div key={transaction.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      {transaction.description}
                    </h3>
                    <p className="text-sm text-gray-600">Order: {transaction.metadata?.orderNumber}</p>
                    <p className="text-sm text-gray-500">
                      {transaction.processor} • {transaction.method}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(transaction.status)}`}>
                      {transaction.status}
                    </span>
                    <p className="text-lg font-semibold text-gray-900 mt-1">
                      {transaction.currency} {typeof transaction.amount === 'number' ? transaction.amount.toFixed(2) : transaction.amount}
                    </p>
                    <p className="text-sm text-gray-500">
                      Net: {transaction.currency} {typeof transaction.netAmount === 'number' ? transaction.netAmount.toFixed(2) : transaction.netAmount}
                    </p>
                    <p className="text-sm text-gray-500">
                      {new Date(transaction.processedAt).toLocaleDateString() !== '1/1/1970' 
                        ? new Date(transaction.processedAt).toLocaleDateString() 
                        : new Date(transaction.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">Platform Fee: {transaction.currency} {typeof transaction.platformFee === 'number' ? transaction.platformFee.toFixed(2) : transaction.platformFee}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Processor Fee: {transaction.currency} {typeof transaction.processorFee === 'number' ? transaction.processorFee.toFixed(2) : transaction.processorFee}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Processed: {new Date(transaction.processedAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} transactions
              </p>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFilters(prev => ({ ...prev, page: prev.page - 1 }))}
                  disabled={pagination.page <= 1}
                  className="flex items-center space-x-1"
                >
                  <ChevronLeft size={16} />
                  <span>Previous</span>
                </Button>
                <span className="px-3 py-1 text-sm text-gray-600">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFilters(prev => ({ ...prev, page: prev.page + 1 }))}
                  disabled={pagination.page >= pagination.totalPages}
                  className="flex items-center space-x-1"
                >
                  <span>Next</span>
                  <ChevronRight size={16} />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Balance Management Component
function BalanceManagement() {
  const [balance, setBalance] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [stores, setStores] = useState<any[]>([]);
  const [selectedStore, setSelectedStore] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [showPayoutModal, setShowPayoutModal] = useState(false);
  const [payoutAmount, setPayoutAmount] = useState("");
  const [payoutMethod, setPayoutMethod] = useState("bank_transfer");

  useEffect(() => {
    fetchStores();
  }, []);

  useEffect(() => {
    if (selectedStore) {
      fetchBalance();
      fetchBalanceHistory();
    }
  }, [selectedStore]);

  const fetchStores = async () => {
    try {
      const response = await storeApi.getStores();
      setStores(response.stores || []);
      if (response.stores?.length > 0) {
        setSelectedStore(response.stores[0].id);
      }
    } catch (error) {
      console.error("Failed to fetch stores:", error);
    }
  };

  const fetchBalance = async () => {
    if (!selectedStore) return;
    
    try {
      const response = await balanceApi.getStoreBalance(selectedStore);
      setBalance(response.balance);
    } catch (error) {
      console.error("Failed to fetch balance:", error);
    }
  };

  const fetchBalanceHistory = async () => {
    if (!selectedStore) return;
    
    try {
      const response = await balanceApi.getBalanceHistory(selectedStore);
      setHistory(response.history || []);
    } catch (error) {
      console.error("Failed to fetch balance history:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePayout = async () => {
    if (!selectedStore || !payoutAmount) return;
    
    try {
      await balanceApi.initiatePayout(selectedStore, {
        amount: parseFloat(payoutAmount),
        currency: balance?.currency || "NGN",
        payoutMethod
      });
      
      setShowPayoutModal(false);
      setPayoutAmount("");
      await fetchBalance();
      
      const { toast } = await import('@/hooks/use-toast');
      toast({
        title: "Success",
        description: "Payout initiated successfully",
      });
    } catch (error: any) {
      const { toast } = await import('@/hooks/use-toast');
      toast({
        title: "Error",
        description: "Failed to initiate payout",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cley-blue mx-auto mb-4"></div>
          <p className="text-gray-600">Loading balance...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Store Balance</h2>
        <p className="text-gray-600">Manage your store earnings and request payouts</p>
      </div>

      {/* Store Selector */}
      <div className="mb-6">
        <Label className="text-sm font-medium">Select Store</Label>
        <Select value={selectedStore} onValueChange={setSelectedStore}>
          <SelectTrigger className="mt-1 w-64">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {stores.map((store) => (
              <SelectItem key={store.id} value={store.id}>
                {store.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Balance Overview */}
      {balance && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Available</p>
                <p className="text-2xl font-bold text-green-600 mt-1">
                  {balance.currency} {typeof balance.available === 'number' ? balance.available.toFixed(2) : balance.available}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-green-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-yellow-600 mt-1">
                  {balance.currency} {typeof balance.pending === 'number' ? balance.pending.toFixed(2) : balance.pending}
                </p>
              </div>
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Processing</p>
                <p className="text-2xl font-bold text-blue-600 mt-1">
                  {balance.currency} {typeof balance.processing === 'number' ? balance.processing.toFixed(2) : balance.processing}
                </p>
              </div>
              <RefreshCw className="h-8 w-8 text-blue-600" />
            </div>
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {balance.currency} {typeof balance.total === 'number' ? balance.total.toFixed(2) : balance.total}
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-gray-900" />
            </div>
          </div>
        </div>
      )}

      {/* Payout Section */}
      <div className="bg-white rounded-lg border border-gray-200 p-6 mb-8 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Request Payout</h3>
            <p className="text-sm text-gray-600">Withdraw your available earnings to your bank account</p>
          </div>
          <Button 
            onClick={() => setShowPayoutModal(true)}
            disabled={!balance || balance.available <= 0}
            className="bg-green-600 hover:bg-green-700 flex items-center space-x-2"
          >
            <span>Request Payout</span>
            <CreditCard size={16} />
          </Button>
        </div>
      </div>

      {/* Balance History */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Balance History</h3>
          <p className="text-sm text-gray-600 mt-1">Track your balance changes over time</p>
        </div>
        
        {history.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <DollarSign size={32} className="text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No balance history</h3>
            <p className="text-gray-600 max-w-md mx-auto">Balance transactions will appear here once you start earning. Track your payouts and earnings here.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {history.map((transaction) => (
              <div key={transaction.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">{transaction.description}</h4>
                    <p className="text-sm text-gray-600">
                      {transaction.transactionType} • {new Date(transaction.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`text-lg font-semibold ${
                      transaction.transactionType === 'earning' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.transactionType === 'earning' ? '+' : '-'}{transaction.currency} {typeof transaction.amount === 'number' ? transaction.amount.toFixed(2) : transaction.amount}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Payout Modal */}
      <Dialog open={showPayoutModal} onOpenChange={setShowPayoutModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request Payout</DialogTitle>
            <DialogDescription>
              Enter the amount you want to withdraw from your available balance.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label className="text-sm font-medium">Amount</Label>
              <Input
                type="number"
                value={payoutAmount}
                onChange={(e) => setPayoutAmount(e.target.value)}
                placeholder="0.00"
                max={balance?.available || 0}
                className="mt-1"
              />
              <p className="text-xs text-gray-500 mt-1">
                Available: {balance?.currency} {typeof balance?.available === 'number' ? balance.available.toFixed(2) : balance?.available}
              </p>
            </div>
            
            <div>
              <Label className="text-sm font-medium">Payout Method</Label>
              <Select value={payoutMethod} onValueChange={setPayoutMethod}>
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="paystack">Paystack</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPayoutModal(false)}>
              Cancel
            </Button>
            <Button onClick={handlePayout} disabled={!payoutAmount || parseFloat(payoutAmount) <= 0}>
              Request Payout
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}