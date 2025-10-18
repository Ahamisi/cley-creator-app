# Frontend Public Pages Implementation Prompt

## 🎯 **Task Overview**
Create public-facing pages for Cleyverse that don't require user authentication. These pages should be accessible to anyone and optimized for SEO, visibility, and user experience.

---

## 📁 **Directory Structure to Create**

### **Required Directories:**
```
app/
├── [username]/                    # Dynamic user profiles (cley.me/username)
│   ├── page.tsx                  # Main profile page
│   ├── links/
│   │   └── page.tsx             # All links view
│   ├── products/
│   │   ├── page.tsx             # User's products
│   │   └── [slug]/
│   │       └── page.tsx         # Individual product page
│   └── events/
│       ├── page.tsx             # User's events
│       └── [slug]/
│           └── page.tsx         # Individual event page
├── products/                     # Global product marketplace
│   ├── page.tsx                 # Product listing page
│   ├── [slug]/
│   │   └── page.tsx             # Individual product page
│   └── category/
│       └── [category]/
│           └── page.tsx         # Category pages
├── events/                       # Global event marketplace
│   ├── page.tsx                 # Event listing page
│   ├── [slug]/
│   │   └── page.tsx             # Individual event page
│   └── category/
│       └── [category]/
│           └── page.tsx         # Event category pages
├── creators/                     # Creator discovery
│   ├── page.tsx                 # Creator listing page
│   ├── [username]/
│   │   └── page.tsx             # Creator profile page
│   └── category/
│       └── [category]/
│           └── page.tsx         # Creator category pages
└── search/                       # Search functionality
    ├── page.tsx                 # Search results page
    └── [query]/
        └── page.tsx             # Specific search results
```

---

## 🎯 **Page Requirements & Features**

### **1. User Profile Pages (`[username]/page.tsx`)**

#### **Features:**
- **Profile Header:** Avatar, name, bio, social links
- **Link Grid:** Display user's links in customizable layout
- **Product Showcase:** Featured products (if any)
- **Event Listings:** Upcoming events (if any)
- **Analytics Widget:** Public stats (views, clicks)
- **Share Buttons:** Social media sharing
- **QR Code:** Generate QR code for profile

#### **SEO Requirements:**
```tsx
// Example metadata
export const metadata = {
  title: `${username} - Cleyverse Profile`,
  description: `Check out ${username}'s links, products, and events on Cleyverse`,
  openGraph: {
    title: `${username} - Cleyverse Profile`,
    description: `Check out ${username}'s links, products, and events on Cleyverse`,
    url: `https://cley.me/${username}`,
    images: [`https://cley.me/api/og/${username}`],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${username} - Cleyverse Profile`,
    description: `Check out ${username}'s links, products, and events on Cleyverse`,
  },
}
```

### **2. Product Pages (`products/[slug]/page.tsx`)**

#### **Features:**
- **Product Gallery:** Image carousel with zoom
- **Product Details:** Title, description, price, variants
- **Add to Cart:** Direct purchase functionality
- **Related Products:** Recommendations
- **Reviews Section:** Customer reviews and ratings
- **Share & Wishlist:** Social sharing and save for later
- **Vendor Info:** Creator profile link

#### **SEO Requirements:**
```tsx
// Example metadata
export const metadata = {
  title: `${product.title} - ${product.vendor.name} | Cleyverse`,
  description: product.description,
  openGraph: {
    title: `${product.title} - ${product.vendor.name}`,
    description: product.description,
    url: `https://cley.biz/products/${product.slug}`,
    images: [product.images[0]],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${product.title} - ${product.vendor.name}`,
    description: product.description,
  },
}
```

### **3. Event Pages (`events/[slug]/page.tsx`)**

#### **Features:**
- **Event Header:** Title, date, location, organizer
- **Event Description:** Detailed event info
- **Ticket Purchase:** Eventbrite-style ticket selection
- **Vendor Marketplace:** Event vendors and products
- **Event Map:** Location and venue details
- **Social Features:** Share event, add to calendar
- **Offline Payment:** NFC/RFID payment options

#### **SEO Requirements:**
```tsx
// Example metadata
export const metadata = {
  title: `${event.title} - ${event.date} | Cleyverse Events`,
  description: event.description,
  openGraph: {
    title: `${event.title} - ${event.date}`,
    description: event.description,
    url: `https://cley.live/events/${event.slug}`,
    images: [event.coverImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${event.title} - ${event.date}`,
    description: event.description,
  },
}
```

---

## 🛠 **Additional Technologies to Implement**

### **1. SEO & Performance**
```bash
npm install next-seo
npm install @next/bundle-analyzer
npm install next-sitemap
npm install @vercel/analytics
```

### **2. Image Optimization**
```bash
npm install next/image
npm install @next/image
npm install sharp
```

### **3. Search & Filtering**
```bash
npm install fuse.js
npm install react-select
npm install @headlessui/react
```

### **4. Social Sharing**
```bash
npm install react-share
npm install qrcode
npm install html2canvas
```

### **5. Analytics & Tracking**
```bash
npm install @vercel/analytics
npm install gtag
npm install hotjar
```

### **6. Performance Monitoring**
```bash
npm install @sentry/nextjs
npm install web-vitals
npm install lighthouse
```

---

## 🎨 **UI/UX Requirements**

### **Design System:**
- **Responsive Design:** Mobile-first approach
- **Dark Mode:** Toggle between light/dark themes
- **Loading States:** Skeleton loaders for all pages
- **Error Handling:** 404, 500, and custom error pages
- **Accessibility:** WCAG 2.1 AA compliance

### **Components to Create:**
```tsx
// Core components needed
- ProfileHeader
- LinkGrid
- ProductCard
- EventCard
- SearchBar
- FilterSidebar
- Pagination
- ShareModal
- QRCodeGenerator
- ImageGallery
- ReviewSection
- VendorInfo
- EventMap
- TicketSelector
- OfflinePayment
```

---

## 📊 **SEO & Visibility Features**

### **1. Dynamic Sitemap Generation**
```tsx
// app/sitemap.ts
export default function sitemap() {
  return [
    {
      url: 'https://cley.me',
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    // Add dynamic routes for users, products, events
  ]
}
```

### **2. Robots.txt**
```txt
# app/robots.txt
User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin/
Disallow: /dashboard/

Sitemap: https://cley.me/sitemap.xml
```

### **3. Open Graph Images**
```tsx
// app/api/og/[username]/route.ts
export async function GET(request: Request) {
  // Generate dynamic OG images for each profile
}
```

### **4. Structured Data (JSON-LD)**
```tsx
// Add to each page
const structuredData = {
  "@context": "https://schema.org",
  "@type": "Person",
  "name": username,
  "url": `https://cley.me/${username}`,
  "sameAs": socialLinks
}
```

---

## 🚀 **Performance Requirements**

### **Core Web Vitals Targets:**
- **LCP (Largest Contentful Paint):** < 2.5s
- **FID (First Input Delay):** < 100ms
- **CLS (Cumulative Layout Shift):** < 0.1

### **Optimization Strategies:**
- **Image Optimization:** WebP format, lazy loading
- **Code Splitting:** Dynamic imports for heavy components
- **Caching:** Redis for API responses
- **CDN:** CloudFront for static assets
- **Compression:** Gzip/Brotli compression

---

## 🔧 **API Integration**

### **Required API Endpoints:**
```typescript
// API routes to implement
GET /api/users/[username]          # User profile data
GET /api/users/[username]/links    # User's links
GET /api/users/[username]/products # User's products
GET /api/users/[username]/events   # User's events
GET /api/products/[slug]           # Product details
GET /api/events/[slug]             # Event details
GET /api/search                    # Search functionality
GET /api/og/[username]             # Open Graph images
```

---

## 📱 **Mobile Optimization**

### **PWA Features:**
- **Service Worker:** Offline functionality
- **App Manifest:** Installable web app
- **Push Notifications:** Event updates, new products
- **Offline Storage:** Cache user data locally

### **Mobile-Specific Features:**
- **Touch Gestures:** Swipe navigation
- **Haptic Feedback:** Touch responses
- **Camera Integration:** QR code scanning
- **Geolocation:** Event location services

---

## 🎯 **Implementation Priority**

### **Phase 1 (Week 1-2):**
1. User profile pages (`[username]/page.tsx`)
2. Basic SEO setup (metadata, sitemap)
3. Core components (ProfileHeader, LinkGrid)

### **Phase 2 (Week 3-4):**
1. Product pages (`products/[slug]/page.tsx`)
2. Event pages (`events/[slug]/page.tsx`)
3. Search functionality

### **Phase 3 (Week 5-6):**
1. Advanced SEO (structured data, OG images)
2. Performance optimization
3. PWA features

### **Phase 4 (Week 7-8):**
1. Analytics integration
2. Social sharing features
3. Mobile optimization

---

## 🎨 **Design Guidelines**

### **Brand Colors:**
```css
:root {
  --cley-blue: #0662BB;
  --cley-yellow: #F9C33D;
  --cley-light-blue: #F3FDFB;
}
```

### **Typography:**
- **Headers:** Outfit font family
- **Body:** Inter font family
- **Code:** JetBrains Mono

### **Spacing:**
- **Mobile:** 16px base spacing
- **Desktop:** 24px base spacing
- **Grid:** 8px grid system

---

## 🚀 **Getting Started**

### **1. Install Dependencies:**
```bash
npm install next-seo @next/bundle-analyzer next-sitemap @vercel/analytics
npm install fuse.js react-select @headlessui/react
npm install react-share qrcode html2canvas
npm install @sentry/nextjs web-vitals
```

### **2. Create Directory Structure:**
```bash
mkdir -p app/[username]/{links,products,events}
mkdir -p app/products/[slug]
mkdir -p app/events/[slug]
mkdir -p app/creators/[username]
mkdir -p app/search/[query]
```

### **3. Set Up SEO:**
```bash
# Create sitemap.ts, robots.txt, and metadata files
```

### **4. Implement Core Pages:**
Start with `[username]/page.tsx` and build out from there.

---

## 🎯 **Success Metrics**

### **Technical Metrics:**
- **Page Load Speed:** < 2s
- **SEO Score:** 90+ on Lighthouse
- **Accessibility Score:** 95+ on Lighthouse
- **Mobile Score:** 90+ on Lighthouse

### **Business Metrics:**
- **User Engagement:** Time on page, bounce rate
- **Conversion Rate:** Link clicks, product purchases
- **Social Shares:** Share button usage
- **Search Visibility:** Organic traffic growth

---

**This implementation will create a comprehensive, SEO-optimized, and user-friendly public-facing platform for Cleyverse that doesn't require authentication and provides excellent visibility and discoverability for creators and their content.**
