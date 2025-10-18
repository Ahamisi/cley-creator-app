# 🎨 Icon Usage Guide - Cleyverse

This project includes **TWO powerful icon libraries** to give you maximum flexibility:

## 📦 Installed Icon Libraries

### 1. **Lucide React** 
- Website: https://lucide.dev
- Package: `lucide-react`
- Style: Clean, consistent line icons
- Best for: UI elements, navigation, common actions

### 2. **Phosphor Icons**
- Website: https://phosphoricons.com
- Package: `@phosphor-icons/react`
- Style: Flexible with 6 weight variations
- Best for: Rich visual elements, decorative icons, varied styles

---

## 🚀 Quick Start

### Lucide React Examples

```tsx
import { Home, User, Settings, Heart, Menu } from "lucide-react";

function MyComponent() {
  return (
    <>
      {/* Basic usage */}
      <Home size={24} />
      
      {/* With color */}
      <User size={24} color="#0662BB" />
      
      {/* With Tailwind classes */}
      <Settings size={24} className="text-cley-blue" />
      
      {/* With stroke width */}
      <Heart size={24} strokeWidth={1.5} />
    </>
  );
}
```

### Phosphor Icons Examples

```tsx
import { House, UserCircle, Gear, Heart } from "@phosphor-icons/react";

function MyComponent() {
  return (
    <>
      {/* Basic usage - default is "regular" weight */}
      <House size={24} />
      
      {/* With weight variations */}
      <UserCircle size={24} weight="thin" />
      <UserCircle size={24} weight="light" />
      <UserCircle size={24} weight="regular" />
      <UserCircle size={24} weight="bold" />
      <UserCircle size={24} weight="fill" />
      <UserCircle size={24} weight="duotone" />
      
      {/* With color */}
      <Gear size={24} color="#0662BB" />
      
      {/* Duotone style */}
      <Heart size={24} weight="duotone" className="text-cley-yellow" />
    </>
  );
}
```

---

## ⚖️ When to Use Which?

### Use **Lucide React** for:
- ✅ Navigation icons (menu, home, back)
- ✅ Form controls (search, filter, close)
- ✅ Status indicators (check, x, alert)
- ✅ Common UI actions (edit, delete, share)
- ✅ When you need consistent stroke-based icons

### Use **Phosphor Icons** for:
- ✅ Feature-rich sections needing visual variety
- ✅ Marketing/landing pages
- ✅ When you need filled/duotone styles
- ✅ Icons that need different weights
- ✅ More decorative or illustrative needs

---

## 🎯 Phosphor Weight Guide

Phosphor offers **6 different weights**:

| Weight | Description | Use Case |
|--------|-------------|----------|
| `thin` | Very light stroke | Subtle, minimalist designs |
| `light` | Light stroke | Clean, airy interfaces |
| `regular` | Normal stroke (default) | Most common use |
| `bold` | Heavy stroke | Emphasis, headers |
| `fill` | Solid filled | Active states, selected items |
| `duotone` | Two-tone with opacity | Rich, decorative elements |

```tsx
// Example: Navigation with different weights
<House size={24} weight="light" />     // Inactive
<House size={24} weight="fill" />      // Active
<House size={24} weight="duotone" />   // Hover
```

---

## 🎨 Using with Cley Brand Colors

```tsx
import { Heart } from "lucide-react";
import { House } from "@phosphor-icons/react";
import { COLORS } from "@/lib/constants";

// Direct color prop
<Heart size={24} color={COLORS.blue} />
<House size={24} color={COLORS.yellow} />

// With Tailwind classes (preferred)
<Heart size={24} className="text-cley-blue" />
<House size={24} className="text-cley-yellow" />

// With gradient background
<div className="gradient-primary p-4">
  <Heart size={24} className="text-white" />
</div>
```

---

## 📏 Consistent Sizing

Use the `ICON_SIZE` constants from `@/lib/constants`:

```tsx
import { ICON_SIZE } from "@/lib/constants";
import { Home } from "lucide-react";
import { House } from "@phosphor-icons/react";

// Small (16px) - Inline with text
<Home size={ICON_SIZE.sm} />

// Medium (24px) - Default for most UI
<Home size={ICON_SIZE.md} />

// Large (32px) - Section headers
<House size={ICON_SIZE.lg} weight="duotone" />

// Extra Large (48px) - Hero sections
<House size={ICON_SIZE.xl} weight="fill" />
```

---

## 🔄 Common Icon Mappings

When switching between libraries, here are equivalent icons:

| Concept | Lucide | Phosphor |
|---------|--------|----------|
| Home | `Home` | `House` |
| User | `User` | `User` or `UserCircle` |
| Settings | `Settings` | `Gear` |
| Menu | `Menu` | `List` |
| Search | `Search` | `MagnifyingGlass` |
| Email | `Mail` | `Envelope` |
| Notifications | `Bell` | `Bell` |
| Calendar | `Calendar` | `Calendar` |
| Like/Love | `Heart` | `Heart` |
| Favorite | `Star` | `Star` |

---

## 💡 Best Practices

1. **Import only what you need** - Both libraries support tree-shaking
   ```tsx
   // ✅ Good
   import { Home, User } from "lucide-react";
   
   // ❌ Avoid
   import * as Icons from "lucide-react";
   ```

2. **Use Tailwind classes for colors** when possible
   ```tsx
   // ✅ Preferred
   <Home className="text-cley-blue" />
   
   // ⚠️ Less flexible
   <Home color="#0662BB" />
   ```

3. **Maintain consistency** - Pick one library for each section
   ```tsx
   // ✅ Good - Use one library per component/section
   function Navigation() {
     return <Home /><User /><Settings />; // All Lucide
   }
   
   // ❌ Avoid mixing unnecessarily
   function Navigation() {
     return <Home /><UserCircle /><Settings />; // Mixed
   }
   ```

4. **Use semantic names** when importing similar icons
   ```tsx
   import { Home as LucideHome } from "lucide-react";
   import { House as PhosphorHome } from "@phosphor-icons/react";
   ```

---

## 🎬 Animation Examples

Both libraries work great with Tailwind animations:

```tsx
// Spinning icon (loading)
<Gear size={24} className="animate-spin text-cley-blue" />

// Pulse animation (notification)
<Bell size={24} className="animate-pulse text-cley-yellow" />

// Bounce animation (attention)
<Heart size={24} className="animate-bounce text-red-500" weight="fill" />
```

---

## 📚 Additional Resources

- **Lucide**: https://lucide.dev/icons
- **Phosphor**: https://phosphoricons.com
- **Icons Example File**: `src/lib/icons-example.tsx`

---

**Happy icon hunting! 🎨**

