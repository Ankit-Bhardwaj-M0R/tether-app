# WIDGET.md — Tether Homescreen Widget

## Overview

The widget is the most technically complex feature. This doc covers both platforms.

---

## Android Widget

**Library**: `react-native-android-widget`
**Docs**: https://github.com/sAleksovski/react-native-android-widget

### Setup

```bash
npx expo install react-native-android-widget
npx expo run:android  # requires native build (not Expo Go)
```

### Widget Sizes

| Size Name | Grid Cells | Approx px (mdpi) | Component |
|---|---|---|---|
| Small | 2×2 | 110×110 | `TetherWidgetSmall` |
| Medium | 3×3 | 180×180 | `TetherWidgetMedium` |
| Large | 4×4 | 250×250 | `TetherWidgetLarge` |

### Widget Components

```tsx
// widgets/TetherWidget.tsx

import { FlexWidget, TextWidget, ImageWidget } from 'react-native-android-widget';

interface WidgetData {
  connectionName: string;
  startDate: string;
  streakCount: number;
  partnerLastActive: string;
  checklistItems: Array<{ text: string; checked: boolean }>;
}

export function TetherWidgetSmall({ data }: { data: WidgetData }) {
  return (
    <FlexWidget
      style={{
        width: 'match_parent',
        height: 'match_parent',
        backgroundColor: '#1A1917',
        borderRadius: 24,
        padding: 16,
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Connection Name */}
      <TextWidget
        text={data.connectionName}
        style={{ fontSize: 18, color: '#F5F0E8', fontFamily: 'Fraunces-Bold' }}
      />

      {/* Date */}
      <TextWidget
        text={new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        style={{ fontSize: 12, color: '#A09880' }}
      />

      {/* Top 2 checklist items */}
      {data.checklistItems.slice(0, 2).map((item, i) => (
        <FlexWidget key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <FlexWidget
            style={{
              width: 16, height: 16, borderRadius: 8,
              backgroundColor: item.checked ? '#E8A838' : 'transparent',
              borderWidth: 1.5,
              borderColor: item.checked ? '#E8A838' : '#5C5648',
            }}
          />
          <TextWidget
            text={item.text}
            style={{
              fontSize: 11,
              color: item.checked ? '#5C5648' : '#F5F0E8',
              textDecoration: item.checked ? 'line-through' : 'none',
            }}
          />
        </FlexWidget>
      ))}
    </FlexWidget>
  );
}
```

### Widget Registration

```tsx
// app/_layout.tsx (or index.tsx)
import { registerWidgetTaskHandler } from 'react-native-android-widget';
import { widgetTaskHandler } from '../widgets/widgetTaskHandler';

registerWidgetTaskHandler(widgetTaskHandler);
```

```tsx
// widgets/widgetTaskHandler.ts
import { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { getWidgetData } from '../lib/widgetData';
import { TetherWidgetSmall, TetherWidgetMedium, TetherWidgetLarge } from './TetherWidget';

const nameToWidget: Record<string, React.FC> = {
  TetherSmall: TetherWidgetSmall,
  TetherMedium: TetherWidgetMedium,
  TetherLarge: TetherWidgetLarge,
};

export async function widgetTaskHandler(props: WidgetTaskHandlerProps) {
  const widgetInfo = props.widgetInfo;
  const Widget = nameToWidget[widgetInfo.widgetName];

  switch (props.widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED': {
      const data = await getWidgetData();
      props.renderWidget(<Widget data={data} />);
      break;
    }
    case 'WIDGET_CLICK': {
      // Open app on tap
      break;
    }
  }
}
```

### Android app.json Config

```json
{
  "expo": {
    "plugins": [
      [
        "react-native-android-widget",
        {
          "widgets": [
            {
              "name": "TetherSmall",
              "label": "Tether (Small)",
              "minWidth": "110dp",
              "minHeight": "110dp",
              "targetCellWidth": 2,
              "targetCellHeight": 2,
              "description": "Your connection at a glance",
              "previewImage": "./assets/widget-preview-small.png",
              "updatePeriodMillis": 900000
            },
            {
              "name": "TetherMedium",
              "label": "Tether",
              "minWidth": "180dp",
              "minHeight": "180dp",
              "targetCellWidth": 3,
              "targetCellHeight": 3,
              "description": "Connection + checklist",
              "previewImage": "./assets/widget-preview-medium.png",
              "updatePeriodMillis": 900000
            },
            {
              "name": "TetherLarge",
              "label": "Tether (Large)",
              "minWidth": "250dp",
              "minHeight": "250dp",
              "targetCellWidth": 4,
              "targetCellHeight": 4,
              "description": "Full checklist view",
              "previewImage": "./assets/widget-preview-large.png",
              "updatePeriodMillis": 900000
            }
          ]
        }
      ]
    ]
  }
}
```

---

## iOS Widget (WidgetKit)

> ⚠️ iOS widgets require a native Expo module. This cannot be done in Expo Go. Requires `expo prebuild` and Xcode.

**Approach for v1**: Use a community library or build a minimal native module.

**Option A (recommended for v1)**: `react-native-widgetkit` (community)
```bash
npx expo install react-native-widgetkit
npx expo prebuild
```

**Option B**: Expo Modules API — write a Swift widget extension that reads from shared UserDefaults (App Group), and refresh it from JS via a native module.

### iOS Data Flow

```
JS (Foreground)
  ───► writes to MMKV with App Group ID
         ───► Swift Widget reads UserDefaults(suiteName: "group.com.tether.app")
               ───► Widget renders from that data
```

### Shared UserDefaults Key Schema

```swift
// Written by JS (via native module), read by Swift widget
UserDefaults(suiteName: "group.com.tether.app")?.set([
  "connectionName": "My GF 💛",
  "startDate": "2025-03-03",
  "streakCount": 12,
  "items": [
    ["text": "Call me tonight", "checked": false],
    ["text": "Send a selfie", "checked": true],
  ],
  "lastUpdated": ISO8601DateFormatter().string(from: Date())
], forKey: "tetherWidgetData")
```

### Widget Refresh from JS

```typescript
// lib/widgetData.ts
import { NativeModules } from 'react-native';
import { MMKV } from 'react-native-mmkv';

const storage = new MMKV({ id: 'tether-widget', path: getAppGroupPath() });

export async function refreshWidgetData(connectionId: string) {
  // 1. Fetch latest data
  const data = await fetchConnectionData(connectionId);

  // 2. Write to shared storage
  storage.set('widgetData', JSON.stringify(data));

  // 3. Tell iOS to reload the widget timeline
  if (Platform.OS === 'ios') {
    NativeModules.TetherWidget?.reloadTimeline();
  }
}
```

---

## Background Refresh

```typescript
// lib/backgroundFetch.ts
import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';
import { refreshWidgetData } from './widgetData';

const WIDGET_REFRESH_TASK = 'tether-widget-refresh';

TaskManager.defineTask(WIDGET_REFRESH_TASK, async () => {
  try {
    const connectionId = getStoredConnectionId();
    if (connectionId) {
      await refreshWidgetData(connectionId);
    }
    return BackgroundFetch.BackgroundFetchResult.NewData;
  } catch {
    return BackgroundFetch.BackgroundFetchResult.Failed;
  }
});

export async function registerBackgroundFetch() {
  await BackgroundFetch.registerTaskAsync(WIDGET_REFRESH_TASK, {
    minimumInterval: 15 * 60,  // 15 minutes
    stopOnTerminate: false,
    startOnBoot: true,
  });
}
```

---

## Widget Visual Design

The widget should match the app's aesthetic:
- Background: `#1A1917` (warm dark)
- Connection name: Fraunces Bold, cream
- Date: DM Sans, muted amber
- Checklist items: small, with amber dot for unchecked / checkmark for checked
- Subtle inner border: `rgba(232,168,56,0.15)`
- Corner radius: 24dp

### Widget States

| State | Display |
|---|---|
| Active + items | Full checklist |
| Active + no items | "Add something to your checklist …" |
| Pending (not yet connected) | "Waiting for them to connect…" |
| Stale (>1hr since refresh) | Data + "⚠ tap to refresh" in corner |
