"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Search, Globe, Image as ImageIcon } from "lucide-react";
import { authApi, Platform, SupportedPlatformsResponse, UserOnboardingStatus } from "@/lib/api";

interface AddLinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLinkAdded: () => void;
  editingLink?: {
    id: string;
    title: string;
    url: string;
    layout?: string;
    isFeatured?: boolean;
    openInNewTab?: boolean;
  } | null;
}

export function AddLinkModal({ isOpen, onClose, onLinkAdded, editingLink }: AddLinkModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [userCategory, setUserCategory] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  
  // For showing "Inspired by your interests" section
  const [showSuggestions, setShowSuggestions] = useState(true);
  
  // For link settings panel
  const [selectedPlatform, setSelectedPlatform] = useState<Platform | null>(null);
  const [linkTitle, setLinkTitle] = useState("");
  const [linkUrl, setLinkUrl] = useState("");
  const [isFeatured, setIsFeatured] = useState(true);
  const [openInNewTab, setOpenInNewTab] = useState(true);
  const [activeTab, setActiveTab] = useState<'settings' | 'layout'>('settings');
  const [activeSubTab, setActiveSubTab] = useState<'settings' | 'image'>('settings');
  const [layout, setLayout] = useState<'classic' | 'featured'>('featured');

  useEffect(() => {
    if (isOpen) {
      fetchUserCategory();
      fetchPlatforms();
      setSearchQuery("");
      setShowSuggestions(true);
      
      // If editing, pre-fill the form
      if (editingLink) {
        setLinkTitle(editingLink.title);
        setLinkUrl(editingLink.url);
        setLayout(editingLink.layout === 'featured' ? 'featured' : 'classic');
        setIsFeatured(editingLink.isFeatured ?? true);
        setOpenInNewTab(editingLink.openInNewTab ?? true);
        
        // Create a mock platform for editing
        setSelectedPlatform({
          id: 'editing',
          name: 'Edit Link',
          domain: new URL(editingLink.url).hostname,
          icon: '',
          category: 'custom',
          subcategory: '',
          color: '#666',
          verified: false,
          patterns: [],
          description: 'Editing existing link'
        });
        setActiveTab('settings');
      } else {
        // Reset for new link
        setSelectedPlatform(null);
        setLinkTitle("");
        setLinkUrl("");
        setLayout('featured');
        setIsFeatured(true);
        setOpenInNewTab(true);
      }
    }
  }, [isOpen, editingLink]);

  useEffect(() => {
    if (searchQuery) {
      setShowSuggestions(false);
      fetchPlatforms(searchQuery);
    } else {
      setShowSuggestions(true);
      fetchPlatforms();
    }
  }, [searchQuery]);

  const fetchUserCategory = async () => {
    try {
      const userData: UserOnboardingStatus = await authApi.getOnboardingStatus();
      setUserCategory(userData.user.category || "");
    } catch (error) {
      console.error("Failed to fetch user category:", error);
    }
  };

  const fetchPlatforms = async (search?: string) => {
    try {
      setIsLoading(true);
      const response: SupportedPlatformsResponse = await authApi.getSupportedPlatforms(
        undefined,
        search
      );
      
      const allPlatforms: Platform[] = [];
      Object.values(response.platforms).forEach(categoryPlatforms => {
        allPlatforms.push(...categoryPlatforms);
      });
      
      // Filter out social media platforms
      const nonSocialPlatforms = allPlatforms.filter(platform => 
        !['instagram', 'youtube', 'tiktok', 'twitter', 'facebook', 'linkedin', 'pinterest', 'snapchat', 'spotify'].includes(platform.id.toLowerCase())
      );
      
      setPlatforms(nonSocialPlatforms);
    } catch (error) {
      console.error("Failed to fetch platforms:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPlatform = (platform: Platform) => {
    setSelectedPlatform(platform);
    setLinkTitle(platform.name);
    setLinkUrl(`https://${platform.domain}`);
    setIsFeatured(true);
    setOpenInNewTab(true);
  };

  const handleCreateLink = async () => {
    if (!linkTitle.trim() || !linkUrl.trim()) return;
    
    try {
      setIsCreating(true);
      
      if (editingLink) {
        // Update existing link
        await authApi.updateLink(editingLink.id, {
          title: linkTitle.trim(),
          url: linkUrl.trim(),
          layout: layout,
          isFeatured,
          openInNewTab
        });
      } else {
        // Create new link
        await authApi.createLink({
          title: linkTitle.trim(),
          url: linkUrl.trim(),
          layout: layout,
          isFeatured,
          openInNewTab
        });
      }
      
      onLinkAdded();
      onClose();
      // Reset state
      setSelectedPlatform(null);
      setLinkTitle("");
      setLinkUrl("");
    } catch (error) {
      console.error(`Failed to ${editingLink ? 'update' : 'create'} link:`, error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleSelectCustomLink = () => {
    // Smart URL detection
    let url = searchQuery.trim();
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
      url = `https://${url}`;
    }
    
    setSelectedPlatform({
      id: 'custom',
      name: 'Custom Link',
      domain: searchQuery.trim(),
      icon: '',
      category: 'custom',
      subcategory: '',
      color: '#666',
      verified: false,
      patterns: [],
      description: 'Custom link'
    });
    setLinkTitle(searchQuery.trim());
    setLinkUrl(url);
    setIsFeatured(true);
    setOpenInNewTab(true);
  };

  // Get suggested platforms based on user's category
  const getSuggestedPlatforms = () => {
    if (!userCategory) return platforms.slice(0, 6);
    
    const categoryPlatforms = platforms.filter(
      p => p.category?.toLowerCase() === userCategory.toLowerCase()
    );
    const otherPlatforms = platforms.filter(
      p => p.category?.toLowerCase() !== userCategory.toLowerCase()
    );
    
    return [...categoryPlatforms.slice(0, 4), ...otherPlatforms.slice(0, 2)];
  };

  if (!isOpen) return null;

  const suggestedPlatforms = getSuggestedPlatforms();
  const hasResults = platforms.length > 0;

  return (
    <>
      {/* Backdrop with blur */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-30 backdrop-blur-sm z-40"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold text-gray-900">Enter URL or Browse Apps</h2>
              <button
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <Input
                type="text"
                placeholder="URL or App"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-3 text-lg border-gray-300 rounded-lg focus:ring-2 focus:ring-cley-blue focus:border-transparent"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X size={20} />
                </button>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Show "Inspired by your interests" when not searching */}
            {showSuggestions && !searchQuery && (
              <div className="mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-700">Inspired by your interests</h3>
                  <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                    <Search size={20} className="text-gray-400" />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-4 mb-6">
                  {suggestedPlatforms.slice(0, 6).map((platform) => (
                    <div
                      key={platform.id}
                      className="flex flex-col items-center p-4 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
                      onClick={() => handleSelectPlatform(platform)}
                    >
                      <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-2">
                        {platform.icon ? (
                          <img src={platform.icon} alt={platform.name} className="w-10 h-10" />
                        ) : (
                          <Globe size={32} className="text-gray-400" />
                        )}
                      </div>
                      <span className="text-sm font-medium text-center">{platform.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Search Results */}
            {searchQuery && (
              <div className="space-y-2">
                {isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cley-blue mx-auto"></div>
                  </div>
                ) : hasResults ? (
                  platforms.map((platform) => (
                    <div
                      key={platform.id}
                      className="flex items-start justify-between p-4 hover:bg-gray-50 rounded-lg transition-colors border border-gray-200"
                    >
                      <div className="flex items-start space-x-3 flex-1">
                        <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          {platform.icon ? (
                            <img src={platform.icon} alt={platform.name} className="w-8 h-8" />
                          ) : (
                            <Globe size={24} className="text-gray-400" />
                          )}
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{platform.name}</h4>
                          <p className="text-sm text-gray-500">{platform.description}</p>
                        </div>
                      </div>
                      <Button
                        onClick={() => handleSelectPlatform(platform)}
                        disabled={isCreating}
                        className="ml-4 bg-white border border-cley-blue text-cley-blue hover:bg-blue-50"
                      >
                        Add
                      </Button>
                    </div>
                  ))
                ) : (
                  /* Custom Link Option */
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Globe size={48} className="text-gray-400 mx-auto mb-3" />
                    <h4 className="font-semibold text-gray-900 mb-2">Add "{searchQuery}" as custom link</h4>
                    <p className="text-sm text-gray-500 mb-4">{searchQuery.startsWith('http') ? searchQuery : `https://${searchQuery}`}</p>
                    <Button
                      onClick={handleSelectCustomLink}
                      disabled={isCreating}
                      className="bg-cley-blue hover:opacity-90 text-white"
                    >
                      Add Custom Link
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Link Settings Panel - Shows when platform selected */}
      {selectedPlatform && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
            {/* Settings Header */}
            <div className="bg-gray-100 p-4 flex items-center justify-between border-b">
              <h3 className="text-lg font-semibold">{selectedPlatform.name}</h3>
              <button
                onClick={() => setSelectedPlatform(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-200">
              <button 
                onClick={() => setActiveTab('settings')}
                className={`flex-1 py-3 px-4 text-center font-medium border-b-2 ${
                  activeTab === 'settings' ? 'border-black' : 'border-transparent text-gray-500'
                }`}
              >
                Link Settings
              </button>
              <button 
                onClick={() => setActiveTab('layout')}
                className={`flex-1 py-3 px-4 text-center font-medium border-b-2 ${
                  activeTab === 'layout' ? 'border-black' : 'border-transparent text-gray-500'
                }`}
              >
                Layout
              </button>
              <button className="px-4 py-2 m-2 bg-green-500 text-white rounded-full text-sm font-medium">
                New
              </button>
            </div>

            {/* Settings Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {activeTab === 'settings' ? (
                <>
                  {/* Platform Description */}
                  <div>
                    <h4 className="font-semibold text-lg mb-2">{selectedPlatform.name}</h4>
                    <p className="text-gray-600 text-sm">{selectedPlatform.description}</p>
                  </div>

                  {/* Sub Navigation */}
                  <div className="flex space-x-4 border-b border-gray-200">
                    <button
                      onClick={() => setActiveSubTab('settings')}
                      className={`pb-2 px-1 font-medium text-sm ${
                        activeSubTab === 'settings'
                          ? 'border-b-2 border-cley-blue text-cley-blue'
                          : 'text-gray-500'
                      }`}
                    >
                      Settings
                    </button>
                    <button
                      onClick={() => setActiveSubTab('image')}
                      className={`pb-2 px-1 font-medium text-sm ${
                        activeSubTab === 'image'
                          ? 'border-b-2 border-cley-blue text-cley-blue'
                          : 'text-gray-500'
                      }`}
                    >
                      Image/Thumbnail
                    </button>
                  </div>

                  {activeSubTab === 'settings' ? (
                    <>

              {/* Title Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title
                </label>
                <Input
                  type="text"
                  value={linkTitle}
                  onChange={(e) => setLinkTitle(e.target.value)}
                  placeholder="Enter link title"
                  className="w-full"
                />
              </div>

              {/* URL Input */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL
                </label>
                <Input
                  type="text"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="Enter URL"
                  className="w-full"
                />
              </div>

              {/* Link Behavior */}
              <div>
                <h4 className="font-semibold mb-2">How would you like the link to behave?</h4>
                <p className="text-sm text-gray-600 mb-4">When a visitor selects this link:</p>
                
                <div className="space-y-3">
                  <label className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="linkBehavior"
                      checked={openInNewTab}
                      onChange={() => setOpenInNewTab(true)}
                      className="w-5 h-5 text-cley-blue"
                    />
                    <span>Go directly to URL</span>
                  </label>
                  
                  <label className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="linkBehavior"
                      checked={!openInNewTab}
                      onChange={() => setOpenInNewTab(false)}
                      className="w-5 h-5 text-cley-blue"
                    />
                    <span>Embed {selectedPlatform.name} on your page</span>
                  </label>
                </div>
              </div>

              {/* Featured Toggle */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h4 className="font-medium">Featured Link</h4>
                  <p className="text-sm text-gray-600">Make this link stand out</p>
                </div>
                <button
                  onClick={() => setIsFeatured(!isFeatured)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    isFeatured ? 'bg-green-500' : 'bg-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      isFeatured ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

                  {/* Feedback Link */}
                  <div className="text-center text-sm text-gray-600">
                    Got ideas? We're listening!{' '}
                    <a href="#" className="text-purple-600 underline">
                      Share feedback
                    </a>
                  </div>
                </>
              ) : (
                /* Image/Thumbnail Tab */
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-purple-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <ImageIcon size={32} className="text-purple-600" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Add Thumbnail</h3>
                  <p className="text-gray-600 mb-6">Add a Thumbnail or Icon to this Link.</p>
                  <Button className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-full">
                    Set Thumbnail
                  </Button>
                </div>
              )}
            </>
          ) : (
            /* Layout Tab Content */
            <div className="space-y-4">
              <h3 className="text-lg font-semibold mb-4">Choose a layout for your link</h3>
              
              {/* Classic Layout */}
              <button
                onClick={() => {
                  setLayout('classic');
                  setIsFeatured(false);
                }}
                className={`w-full p-4 border-2 rounded-lg transition-colors ${
                  layout === 'classic'
                    ? 'border-black'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      layout === 'classic' ? 'border-black' : 'border-gray-300'
                    }`}>
                      {layout === 'classic' && (
                        <div className="w-3 h-3 rounded-full bg-black"></div>
                      )}
                    </div>
                    <div className="text-left">
                      <h4 className="font-semibold">Classic</h4>
                      <p className="text-sm text-gray-600">Efficient, direct and compact.</p>
                    </div>
                  </div>
                  <div className="w-32 h-12 bg-teal-600 rounded-full flex items-center px-4">
                    <div className="w-6 h-6 bg-white rounded-full"></div>
                  </div>
                </div>
              </button>

              {/* Featured Layout */}
              <button
                onClick={() => {
                  setLayout('featured');
                  setIsFeatured(true);
                }}
                className={`w-full p-4 border-2 rounded-lg transition-colors ${
                  layout === 'featured'
                    ? 'border-black'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      layout === 'featured' ? 'border-black' : 'border-gray-300'
                    }`}>
                      {layout === 'featured' && (
                        <div className="w-3 h-3 rounded-full bg-black"></div>
                      )}
                    </div>
                    <div className="text-left">
                      <h4 className="font-semibold">Featured</h4>
                      <p className="text-sm text-gray-600">Make your link stand out with a larger, more attractive display.</p>
                    </div>
                  </div>
                  <div className="w-32 h-20 bg-gradient-to-br from-orange-400 to-pink-500 rounded-lg"></div>
                </div>
                
                {layout === 'featured' && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveTab('settings');
                        setActiveSubTab('image');
                      }}
                      className="w-full border border-gray-300 text-gray-700 hover:bg-gray-50"
                    >
                      <ImageIcon size={20} className="mr-2" />
                      Add thumbnail
                    </Button>
                  </div>
                )}
              </button>
            </div>
          )}
            </div>

            {/* Save Button */}
            <div className="p-6 border-t bg-white">
              <Button
                onClick={handleCreateLink}
                disabled={!linkTitle.trim() || !linkUrl.trim() || isCreating}
                className="w-full bg-cley-blue hover:opacity-90 text-white py-3 text-lg font-semibold rounded-full"
              >
                {isCreating ? (editingLink ? "Updating..." : "Adding...") : (editingLink ? "Update Link" : "Add to Profile")}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

