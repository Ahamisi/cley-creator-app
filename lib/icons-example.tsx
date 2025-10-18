/**
 * Icon Libraries Usage Examples
 * 
 * This project uses TWO icon libraries:
 * 1. Lucide React - https://lucide.dev
 * 2. Phosphor Icons - https://phosphoricons.com
 */

// ============================================
// LUCIDE REACT ICONS
// ============================================
import { Home, User, Settings, Heart } from "lucide-react";

export function LucideExample() {
  return (
    <>
      {/* Basic usage */}
      <Home size={24} />
      
      {/* With color */}
      <User size={24} color="#0662BB" />
      
      {/* With stroke width */}
      <Settings size={24} strokeWidth={1.5} />
      
      {/* With className for Tailwind */}
      <Heart size={24} className="text-cley-blue" />
    </>
  );
}

// ============================================
// PHOSPHOR ICONS
// ============================================
import { House, UserCircle, Gear, Heart as PhosphorHeart } from "@phosphor-icons/react";

export function PhosphorExample() {
  return (
    <>
      {/* Basic usage - default weight is "regular" */}
      <House size={24} />
      
      {/* With different weights: thin, light, regular, bold, fill, duotone */}
      <UserCircle size={24} weight="bold" />
      
      {/* With color */}
      <Gear size={24} color="#0662BB" />
      
      {/* Duotone with custom colors */}
      <PhosphorHeart size={24} weight="duotone" color="#F9C33D" />
      
      {/* With Tailwind classes */}
      <House size={24} className="text-cley-blue" weight="fill" />
    </>
  );
}

// ============================================
// COMBINED USAGE IN COMPONENTS
// ============================================
import { Home as LucideHome } from "lucide-react";
import { House as PhosphorHouse } from "@phosphor-icons/react";

export function IconComparison() {
  return (
    <div className="flex gap-4">
      {/* You can use both in the same component */}
      <LucideHome size={24} className="text-cley-blue" />
      <PhosphorHouse size={24} weight="duotone" className="text-cley-yellow" />
    </div>
  );
}

// ============================================
// ICON WEIGHT TYPES (PHOSPHOR)
// ============================================
// Phosphor offers 6 different weights:
// - "thin"     - Very light stroke
// - "light"    - Light stroke
// - "regular"  - Default/normal stroke
// - "bold"     - Heavy stroke
// - "fill"     - Solid fill
// - "duotone"  - Two-tone with opacity

// ============================================
// BEST PRACTICES
// ============================================
// 1. Use Lucide for simple, clean line icons
// 2. Use Phosphor when you need weight variations or duotone
// 3. Import only the icons you need (tree-shaking supported)
// 4. Use consistent sizing throughout your app (see ICON_SIZE in constants.ts)
// 5. Prefer Tailwind classes for colors when possible

// ============================================
// COMMON ICONS MAPPING
// ============================================
// Lucide → Phosphor equivalent:
// - Home → House
// - User → UserCircle / User
// - Settings → Gear
// - Menu → List
// - Search → MagnifyingGlass
// - Bell → Bell
// - Mail → Envelope
// - Calendar → Calendar
// - Heart → Heart
// - Star → Star

