# Cleyverse Logo Assets

This folder contains the official Cleyverse logo files.

## Logo Files Needed

Please add your logo files here:

- `cley-logo.svg` - Main SVG logo
- `cley-logo.png` - PNG version for fallback
- `cley-logo-32.png` - 32px version
- `cley-logo-64.png` - 64px version

## Usage

The logo component will automatically use these files when available:

```tsx
import Image from "next/image";

<Image 
  src="/logos/cley-logo.svg" 
  alt="Cleyverse" 
  width={32} 
  height={32} 
/>
```
