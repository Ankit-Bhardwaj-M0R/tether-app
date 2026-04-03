import React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';
import type { WidgetData } from '@/lib/widgetData';

interface WidgetProps {
  data: WidgetData;
}

const AMBER = '#E8A838';
const CREAM = '#F5F0E8';
const MUTED = '#A09880';
const BG = '#1A1917';
const TERTIARY = '#5C5648';
const BORDER = 'rgba(232,168,56,0.15)';

function CheckDot({ checked }: { checked: boolean }) {
  return (
    <FlexWidget
      style={{
        width: 14,
        height: 14,
        borderRadius: 7,
        backgroundColor: checked ? AMBER : 'transparent',
        borderWidth: 1.5,
        borderColor: checked ? AMBER : TERTIARY,
      }}
    />
  );
}

export function TetherWidgetSmall({ data }: WidgetProps) {
  return (
    <FlexWidget
      style={{
        width: 'match_parent',
        height: 'match_parent',
        backgroundColor: BG,
        borderRadius: 24,
        padding: 16,
        flexDirection: 'column',
        justifyContent: 'space-between',
        borderWidth: 1,
        borderColor: BORDER,
      }}
    >
      <TextWidget
        text={data.connectionName}
        style={{ fontSize: 17, color: CREAM, fontFamily: 'Fraunces-Bold' }}
      />
      <FlexWidget style={{ flexDirection: 'column', gap: 6 }}>
        {data.checklistItems.slice(0, 2).map((item, i) => (
          <FlexWidget key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <CheckDot checked={item.checked} />
            <TextWidget
              text={item.text}
              style={{
                fontSize: 11,
                color: item.checked ? TERTIARY : CREAM,
              }}
            />
          </FlexWidget>
        ))}
        {data.checklistItems.length === 0 && (
          <TextWidget
            text="Add something…"
            style={{ fontSize: 11, color: TERTIARY }}
          />
        )}
      </FlexWidget>
      <TextWidget
        text={new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        style={{ fontSize: 11, color: MUTED }}
      />
    </FlexWidget>
  );
}

export function TetherWidgetMedium({ data }: WidgetProps) {
  return (
    <FlexWidget
      style={{
        width: 'match_parent',
        height: 'match_parent',
        backgroundColor: BG,
        borderRadius: 24,
        padding: 18,
        flexDirection: 'column',
        gap: 10,
        borderWidth: 1,
        borderColor: BORDER,
      }}
    >
      <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <TextWidget
          text={data.connectionName}
          style={{ fontSize: 20, color: CREAM, fontFamily: 'Fraunces-Bold' }}
        />
        {data.partnerLastActive && (
          <FlexWidget style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <FlexWidget
              style={{
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: isRecentlyActive(data.partnerLastActive) ? '#5DBD7A' : TERTIARY,
              }}
            />
          </FlexWidget>
        )}
      </FlexWidget>

      <TextWidget
        text={new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
        style={{ fontSize: 12, color: MUTED }}
      />

      <FlexWidget style={{ flexDirection: 'column', gap: 8, flex: 1 }}>
        {data.checklistItems.slice(0, 5).map((item, i) => (
          <FlexWidget key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <CheckDot checked={item.checked} />
            <TextWidget
              text={item.text}
              style={{ fontSize: 12, color: item.checked ? TERTIARY : CREAM }}
            />
          </FlexWidget>
        ))}
        {data.checklistItems.length === 0 && (
          <TextWidget text="Your list is empty — add something ✨" style={{ fontSize: 12, color: TERTIARY }} />
        )}
      </FlexWidget>

      {data.streakCount >= 2 && (
        <TextWidget
          text={`🔥 ${data.streakCount}-day streak`}
          style={{ fontSize: 11, color: AMBER }}
        />
      )}
    </FlexWidget>
  );
}

export function TetherWidgetLarge({ data }: WidgetProps) {
  return (
    <FlexWidget
      style={{
        width: 'match_parent',
        height: 'match_parent',
        backgroundColor: BG,
        borderRadius: 24,
        padding: 20,
        flexDirection: 'column',
        gap: 12,
        borderWidth: 1,
        borderColor: BORDER,
      }}
    >
      <TextWidget
        text={data.connectionName}
        style={{ fontSize: 22, color: CREAM, fontFamily: 'Fraunces-Bold' }}
      />
      <TextWidget
        text={new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        style={{ fontSize: 12, color: MUTED }}
      />

      <FlexWidget style={{ flexDirection: 'column', gap: 10, flex: 1 }}>
        {data.checklistItems.map((item, i) => (
          <FlexWidget key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <CheckDot checked={item.checked} />
            <TextWidget
              text={item.text}
              style={{ fontSize: 13, color: item.checked ? TERTIARY : CREAM }}
            />
          </FlexWidget>
        ))}
        {data.checklistItems.length === 0 && (
          <TextWidget text="Add something to your checklist…" style={{ fontSize: 13, color: TERTIARY }} />
        )}
      </FlexWidget>

      <FlexWidget style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        {data.streakCount >= 2 && (
          <TextWidget text={`🔥 ${data.streakCount}-day streak`} style={{ fontSize: 12, color: AMBER }} />
        )}
        <TextWidget
          text={`Updated ${formatLastUpdated(data.lastUpdated)}`}
          style={{ fontSize: 10, color: TERTIARY }}
        />
      </FlexWidget>
    </FlexWidget>
  );
}

function isRecentlyActive(lastActive: string): boolean {
  return Date.now() - new Date(lastActive).getTime() < 5 * 60 * 1000;
}

function formatLastUpdated(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  return `${Math.floor(diffMins / 60)}h ago`;
}
