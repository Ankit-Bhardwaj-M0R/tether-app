# UI_DESIGN.md — Tether App

## Design Philosophy

**"Intimate warmth meets confident simplicity."**

Tether is not a productivity app. It's an emotional object — like a physical keepsake digitized. The UI should feel warm, personal, and alive. Think: a handwritten note you carry in your pocket, not a dashboard.

**Core aesthetic**: Soft dark mode. Warm blacks (not cold #000000). Cream and amber accents. Organic curves. Subtle glows. Text that feels like it was chosen with care.

---

## Color System

```typescript
// constants/design.ts

export const colors = {
  // Backgrounds
  bg: {
    base: '#0F0E0D',        // warm black (not pure black)
    surface: '#1A1917',     // card backgrounds
    elevated: '#242220',    // modals, sheets
    overlay: 'rgba(15,14,13,0.85)',
  },

  // Brand
  brand: {
    amber: '#E8A838',       // primary accent — warm gold
    amberSoft: '#F2C06A',   // lighter for text on dark
    amberDim: 'rgba(232,168,56,0.15)',  // glow / tint backgrounds
    blush: '#E8856A',       // secondary — soft terracotta
    blushDim: 'rgba(232,133,106,0.12)',
  },

  // Text
  text: {
    primary: '#F5F0E8',     // cream white
    secondary: '#A09880',   // muted warm gray
    tertiary: '#5C5648',    // very muted
    inverse: '#0F0E0D',
  },

  // Status
  status: {
    online: '#5DBD7A',      // green — partner is active
    offline: '#5C5648',
    pending: '#E8A838',
    error: '#E86A6A',
  },

  // Borders
  border: {
    subtle: 'rgba(255,255,255,0.06)',
    medium: 'rgba(255,255,255,0.12)',
    strong: 'rgba(255,255,255,0.20)',
    brand: 'rgba(232,168,56,0.30)',
  },
} as const;
```

---

## Typography

```typescript
export const typography = {
  // Display — used for connection names, big moments
  display: {
    fontFamily: 'Fraunces_700Bold',  // serif, beautiful, intimate
    sizes: { xl: 48, lg: 36, md: 28 },
  },

  // Heading — section titles, labels
  heading: {
    fontFamily: 'DM_Sans_600SemiBold',
    sizes: { lg: 22, md: 18, sm: 15 },
  },

  // Body — checklist items, descriptions
  body: {
    fontFamily: 'DM_Sans_400Regular',
    sizes: { lg: 17, md: 15, sm: 13 },
  },

  // Mono — dates, tokens, technical
  mono: {
    fontFamily: 'JetBrains_Mono_400Regular',
    sizes: { md: 14, sm: 12 },
  },
};

// Load in app/_layout.tsx via expo-google-fonts:
// useFonts({ Fraunces_700Bold, DM_Sans_400Regular, DM_Sans_600SemiBold, JetBrainsMono_400Regular })
```

### Font Loading
```bash
npx expo install @expo-google-fonts/fraunces @expo-google-fonts/dm-sans @expo-google-fonts/jetbrains-mono
```

---

## Spacing & Radius

```typescript
export const spacing = {
  xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48, xxxl: 64,
};

export const radius = {
  sm: 8, md: 16, lg: 24, xl: 32, full: 9999,
};
```

---

## Component Design Specs

### Connection Card
The hero element of the app.

```
┌─────────────────────────────────────────┐
│  ●  online                              │  ← green dot if partner active
│                                         │
│         My GF 💛                        │  ← Fraunces 36px, cream
│    Together since March 3, 2025         │  ← DM Sans 13px, muted
│                                         │
│  ┌───────────────────────────────────┐  │
│  │  🔥 12-day streak               │  │  ← amber badge
│  └───────────────────────────────────┘  │
│                                         │
│  [  Rename  ]      [  Checklist  ]     │  ← secondary actions
└─────────────────────────────────────────┘
```

- Background: `bg.surface` with `border.brand` border (1px)
- Subtle amber glow behind it: `box-shadow: 0 0 60px rgba(232,168,56,0.08)`
- Breathing animation on the card when partner is online (scale 1.0 → 1.005 → 1.0, 3s loop)

### Checklist Item

```
┌──────────────────────────────────────────┐
│  ○   Call me tonight          [A]        │
│  ○   Send a selfie 📸         [B]        │  ← checked: strikethrough + fade
│  ○   Tell me something good   [A]        │
└──────────────────────────────────────────┘
```

- Unchecked circle: `border.medium`, 22px diameter
- Checked: amber fill with white checkmark, animates in with spring
- `[A]` / `[B]` = avatar initials, 18px, `bg.elevated`
- Checked items slide + fade out after 1.5s

### Welcome Screen / "Make a Connection" Button

```
                    ✦ Tether ✦
                (Fraunces display)


          [    Make a Connection    ]
           ← amber gradient button →
              rounded-full, 56px tall
```

- Full screen warm dark background
- Subtle radial gradient: amber glow from center, very dim
- Button: `brand.amber` gradient (left: #E8A838, right: #F2C06A)
- Button text: `text.inverse` (dark), `heading.md`
- Animated shimmer on button (CSS/Animated)

### Invite Sheet (Bottom Sheet)

After tapping "Make a Connection":

```
┌───────────────────────────────────────┐
│                                       │
│         Waiting for them…             │
│   •  •  •  • pulsing dots            │
│                                       │
│  ┌───────────────────────────────┐   │
│  │  tether.app/invite/a3f9...    │   │  ← copyable, truncated
│  └───────────────────────────────┘   │
│                                       │
│  [  Share via WhatsApp / SMS  ]      │
│  [  Copy Link                 ]      │
│                                       │
└───────────────────────────────────────┘
```

### Tab Bar

Three tabs: **Connection** | **Checklist** | **Settings**

- Background: `bg.elevated` with blur (iOS: `BlurView`)
- Active icon: `brand.amber`
- Inactive: `text.tertiary`
- No labels — icon-only with tooltip on long-press
- Icons: use `lucide-react-native`

---

## Animations

Use `react-native-reanimated` (v3) for all animations.

| Element | Animation | Spec |
|---|---|---|
| Connection card | Breathing when partner online | scale 1→1.005→1, 3s, loop |
| Online dot | Pulse ring | opacity 1→0, scale 1→2, 1.5s, loop |
| Checklist check | Spring check + fade-out | spring stiffness 180 |
| Waiting dots | Stagger bounce | 3 dots, 300ms offset each |
| Link card | Shimmer | linear gradient sweep, 2s loop |
| Tab switch | Fade + slide up 4px | 200ms ease |
| Connection established | Confetti burst | use `react-native-confetti-cannon` |

---

## Dark Mode Only

v1 is dark mode only. No light mode toggle. The warm dark palette IS the brand.

---

## Accessibility

- All interactive elements: minimum 44×44 touch target
- Color contrast ratio: minimum 4.5:1 for body text
- All icons have `accessibilityLabel`
- Reduced motion: check `useReducedMotion()` from Reanimated — disable pulse/breathe animations

---

## Assets Needed

```
assets/
├── icon.png              (1024×1024)
├── splash.png            (1284×2778 for iPhone 14 Pro Max)
├── adaptive-icon.png     (Android, 1024×1024)
└── fonts/                (loaded via expo-google-fonts)
```

### App Icon Concept
A thin golden thread (∞ or simple knot) on warm dark background. No text on the icon.
