'use client';

import { usePathname } from 'next/navigation';
import type { ReactElement } from 'react';

import type { NavigationDto, SiteSettingsDto } from '@gemstone/contracts';
import { SiteHeader } from '@gemstone/ui';

export interface SiteHeaderClientProps {
  navigation: NavigationDto | null;
  settings: SiteSettingsDto | null;
}

/** Thin client wrapper that supplies the active pathname for nav highlighting. */
export function SiteHeaderClient({ navigation, settings }: SiteHeaderClientProps): ReactElement {
  const pathname = usePathname();
  return <SiteHeader navigation={navigation} settings={settings} activePath={pathname} />;
}
