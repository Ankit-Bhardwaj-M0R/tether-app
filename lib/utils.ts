export function formatConnectionDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

export function isOnline(lastActiveAt: string): boolean {
  const date = new Date(lastActiveAt);
  const now = new Date();
  return now.getTime() - date.getTime() < 5 * 60 * 1000; // 5 minutes
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function truncateToken(token: string): string {
  return `${token.slice(0, 8)}...`;
}

export function buildInviteLink(token: string): string {
  const domain = process.env.EXPO_PUBLIC_DEEP_LINK_DOMAIN ?? 'https://tether.app';
  return `${domain}/invite/${token}`;
}

export function isMidnightReset(resetMode: 'daily' | 'weekly' | 'manual', createdAt: Date): boolean {
  if (resetMode === 'manual') return false;
  const now = new Date();
  const created = new Date(createdAt);

  if (resetMode === 'daily') {
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return created < startOfToday;
  }

  if (resetMode === 'weekly') {
    const dayOfWeek = now.getDay();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - dayOfWeek);
    startOfWeek.setHours(0, 0, 0, 0);
    return created < startOfWeek;
  }

  return false;
}
