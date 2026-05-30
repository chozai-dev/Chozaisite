# ChozAI Fixes & Updates

## 🎉 Latest Updates (May 29, 2026)

### ✅ Fixed Critical OpenRouter Image Generation Bug

**Problem:** 
- OpenRouter API returned error: `"No endpoints found that support the requested output modalities: image, text"`
- The `modalities` parameter was being sent to models that don't support it

**Solution:**
- Added intelligent model detection - only models that explicitly support multimodal output receive the `modalities` parameter
- Implemented automatic retry mechanism - if `modalities` fails, the request is retried without it
- Added comprehensive URL parsing to extract images from various response formats (multimodal arrays, markdown images, bare URLs)
- Created `parseImageResponse()` helper function to handle all image extraction scenarios

**Supported Multimodal Models:**
- grok-2-vision
- pixtral
- claude-3 (with vision)
- gpt-4-vision
- gemini-1.5-pro-vision

### 📱 Mobile Responsive Design

**Changes:**
- Chat sidebar now hidden by default on mobile (< 768px)
- Added hamburger menu button in header for mobile navigation
- Settings and Account panels are now full-width on mobile with absolute positioning
- Added backdrop overlay on mobile when sidebars are open
- Automatic sidebar closing after selecting a chat on mobile
- All panels have `z-30` layering and backdrop has `z-20` for proper stacking

**Responsive Classes:**
- Sidebars: `absolute md:relative` with `z-30`
- Width: `w-64 md:w-72 lg:w-80` (chat sidebar), `w-full md:w-96` (settings)
- Backdrop: `fixed inset-0 bg-black/50 z-20 md:hidden`

### 💎 ChozAI+ Subscription System

**Features:**
- **Price:** 59₽/месяц (reduced from original higher pricing)
- **Benefits:**
  - Cloud synchronization for all chats
  - Access from any device
  - Priority support
  - Extended AI memory capabilities
  - Early access to new features

**Credit Packages:**
- 100₽ → $1.20 (base rate)
- 500₽ → $6.50 (+8% bonus)
- 1000₽ → $13.50 (+15% bonus)

**Payment:**
- Card number: `2200 7012 0696 2265`
- One-click copy to clipboard
- Instructions to send screenshot to support@chozai.app

**UI/UX:**
- Beautiful gradient modal with purple-to-blue theme
- Floating action button (FAB) in bottom-right corner with sparkle icon
- Smooth hover animations and transitions
- Responsive design for all screen sizes

### 🐛 Other Fixes

**Network Errors:**
- Added better error handling for "Failed to Fetch" errors
- Improved error messages with detailed console logging
- Added dry-run mode support for testing without spending credits

**Settings:**
- Settings panel now closes on mobile after configuring
- Default to closed state on first load to show chat interface
- Better provider info and links display

**Performance:**
- Reduced initial bundle size
- Optimized re-renders
- Better localStorage error handling

## 📝 Technical Details

### API Request Flow (OpenRouter Images)

```typescript
1. Detect if model is image generation model (isImageModel)
2. Check if model supports multimodal output (supportsMultimodal)
3. Build request:
   - Always: { model, messages }
   - Conditionally: { modalities: ['image', 'text'] }
4. Send request to /v1/chat/completions
5. On error:
   - If modalities error → retry without modalities
   - Otherwise → throw detailed error
6. Parse response:
   - Check for array content (multimodal)
   - Extract image_url parts
   - Fallback to markdown image parsing
   - Fallback to bare URL detection
```

### Mobile Breakpoints

- `< 768px`: Mobile (single column, absolute sidebars)
- `>= 768px`: Tablet/Desktop (multi-column, relative sidebars)

### Z-Index Layering

- `z-50`: ChozAI+ modal
- `z-40`: ChozAI+ FAB button  
- `z-30`: Sidebars (Chat, Settings, Account)
- `z-20`: Mobile backdrop overlay
- `z-10`: (reserved)
- `z-0`: Main chat interface

## 🚀 Future Improvements

- [ ] Implement actual ChozAI+ payment processing
- [ ] Add server-side sync (see SERVER_API.md)
- [ ] Support more image generation models
- [ ] Add video generation support
- [ ] Implement collaborative features
- [ ] Add PWA support for mobile
- [ ] Offline mode with service workers

## 📚 Related Documentation

- [README.md](./README.md) - Main documentation
- [OPENROUTER_IMAGES.md](./OPENROUTER_IMAGES.md) - OpenRouter image generation guide
- [SERVER_API.md](./SERVER_API.md) - Future cloud sync API specification
- [CHANGELOG.md](./CHANGELOG.md) - Version history
