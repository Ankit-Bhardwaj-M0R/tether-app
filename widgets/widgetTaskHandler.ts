import type { WidgetTaskHandlerProps } from 'react-native-android-widget';
import { TetherWidgetSmall, TetherWidgetMedium, TetherWidgetLarge } from './TetherWidget';
import { readWidgetData, getStoredConnectionId } from '@/lib/widgetData';
import type { WidgetData } from '@/lib/widgetData';
import React from 'react';

const PENDING_DATA: WidgetData = {
  connectionName: 'Tether',
  startDate: new Date().toISOString(),
  streakCount: 0,
  partnerLastActive: null,
  checklistItems: [],
  lastUpdated: new Date().toISOString(),
};

const nameToWidget: Record<string, React.ComponentType<{ data: WidgetData }>> = {
  TetherSmall: TetherWidgetSmall,
  TetherMedium: TetherWidgetMedium,
  TetherLarge: TetherWidgetLarge,
};

export async function widgetTaskHandler(props: WidgetTaskHandlerProps): Promise<void> {
  const { widgetInfo, widgetAction, renderWidget } = props;
  const Widget = nameToWidget[widgetInfo.widgetName];

  if (!Widget) return;

  switch (widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED': {
      const connectionId = getStoredConnectionId();
      if (!connectionId) {
        renderWidget(React.createElement(Widget, { data: { ...PENDING_DATA, connectionName: 'Waiting for connection…' } }));
        return;
      }

      const data = readWidgetData();
      if (!data) {
        renderWidget(React.createElement(Widget, { data: PENDING_DATA }));
        return;
      }

      // Show stale warning if data is older than 1 hour
      const isStale = Date.now() - new Date(data.lastUpdated).getTime() > 60 * 60 * 1000;
      renderWidget(React.createElement(Widget, { data: isStale ? { ...data, connectionName: `${data.connectionName} ⚠` } : data }));
      break;
    }

    case 'WIDGET_CLICK': {
      // Opening the app is handled by system via intent
      break;
    }

    default:
      break;
  }
}
