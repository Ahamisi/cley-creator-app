"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { 
  Instagram,
  Youtube,
  Linkedin,
  Facebook,
  Mail,
  Globe
} from "lucide-react";
import { 
  TiktokLogo,
  SpotifyLogo,
  PinterestLogo,
  SnapchatLogo,
  X
} from "@phosphor-icons/react";
import { authApi, SocialLinkPlatform, SocialLinkPlatformsResponse } from "@/lib/api";

interface SocialMediaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSocialLinkAdded: () => void;
}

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
    default: Globe
  };
  return iconMap[platform.toLowerCase()] || iconMap.default;
};

export function SocialMediaModal({ isOpen, onClose, onSocialLinkAdded }: SocialMediaModalProps) {
  const [socialPlatforms, setSocialPlatforms] = useState<SocialLinkPlatform[]>([]);
  const [existingSocialLinks, setExistingSocialLinks] = useState<string[]>([]);
  const [selectedPlatform, setSelectedPlatform] = useState<SocialLinkPlatform | null>(null);
  const [username, setUsername] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      fetchSocialPlatforms();
      fetchExistingSocialLinks();
      setError(""); // Clear any previous errors
    }
  }, [isOpen]);

  const fetchSocialPlatforms = async () => {
    try {
      const response: SocialLinkPlatformsResponse = await authApi.getSocialLinkPlatforms();
      setSocialPlatforms(response.platforms);
    } catch (error) {
      console.error("Failed to fetch social platforms:", error);
    }
  };

  const fetchExistingSocialLinks = async () => {
    try {
      const response = await authApi.getSocialLinks();
      const existingPlatforms = response.socialLinks.map(link => link.platform);
      setExistingSocialLinks(existingPlatforms);
    } catch (error) {
      console.error("Failed to fetch existing social links:", error);
    }
  };

  const handleCreateSocialLink = async () => {
    if (!selectedPlatform || !username.trim()) return;
    
    try {
      setIsCreating(true);
      setError(""); // Clear previous errors
      
      // Build URL from pattern or use provided username
      let url = username;
      if (selectedPlatform.urlPattern) {
        url = selectedPlatform.urlPattern.replace('{username}', username.replace('@', ''));
      } else if (!username.startsWith('http')) {
        url = `https://${selectedPlatform.value}.com/${username.replace('@', '')}`;
      }
      
      await authApi.createSocialLink({
        platform: selectedPlatform.value,
        username: username.replace('@', ''),
        url: url,
        iconPosition: "top",
        displayOrder: 1
      });
      
      setSelectedPlatform(null);
      setUsername("");
      onSocialLinkAdded();
      onClose();
    } catch (error: any) {
      console.error("Failed to create social link:", error);
      
      // Display the actual server error message
      let errorMessage = "Failed to add social media link. Please try again.";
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
      setIsCreating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Add Social Media</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="space-y-4">
          {!selectedPlatform ? (
            <>
              {socialPlatforms.filter(platform => !existingSocialLinks.includes(platform.value)).length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Globe size={24} className="text-gray-400" />
                  </div>
                  <h4 className="text-lg font-medium text-gray-900 mb-2">All platforms added</h4>
                  <p className="text-gray-600">You've added all available social media platforms.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 max-h-60 overflow-y-auto">
                  {socialPlatforms
                    .filter(platform => !existingSocialLinks.includes(platform.value))
                    .map((platform) => {
                      const IconComponent = getPlatformIcon(platform.value);
                      return (
                        <button
                          key={platform.value}
                          onClick={() => setSelectedPlatform(platform)}
                          className="p-3 border border-gray-200 rounded-lg hover:border-cley-blue hover:bg-blue-50 transition-colors text-left"
                        >
                          <div className="flex items-center space-x-3">
                            <IconComponent size={20} className="text-gray-600" />
                            <span className="font-medium text-sm">{platform.label}</span>
                          </div>
                        </button>
                      );
                    })}
                </div>
              )}
            </>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                  {(() => {
                    const IconComponent = getPlatformIcon(selectedPlatform.value);
                    return <IconComponent size={16} className="text-gray-600" />;
                  })()}
                </div>
                <span className="font-medium">{selectedPlatform.label}</span>
                <button
                  onClick={() => setSelectedPlatform(null)}
                  className="ml-auto text-gray-400 hover:text-gray-600"
                >
                  <X size={16} />
                </button>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Username or URL
                </label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setError(""); // Clear error when user types
                  }}
                  placeholder={selectedPlatform.urlPattern ? `@username` : "Enter your username or full URL"}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-cley-blue focus:border-transparent"
                />
              </div>
              
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-md p-3">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}
              
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setSelectedPlatform(null);
                    setUsername("");
                  }}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  disabled={isCreating}
                >
                  Back
                </button>
                <button
                  onClick={handleCreateSocialLink}
                  disabled={!username.trim() || isCreating}
                  className="px-4 py-2 bg-cley-blue hover:opacity-90 text-white rounded-md disabled:opacity-50"
                >
                  {isCreating ? "Adding..." : "Add"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
