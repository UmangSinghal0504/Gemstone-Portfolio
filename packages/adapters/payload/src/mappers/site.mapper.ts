import {
  footerDtoSchema,
  navigationDtoSchema,
  siteSettingsDtoSchema,
  type FooterDto,
  type NavigationDto,
  type NavigationMenuItemDto,
  type SiteSettingsDto,
} from '@gemstone/contracts';

import { mapResolvedLink } from './link.mapper';
import { mapMediaAsset } from './media.mapper';
import { mapSiteDefaultSeo } from './seo.mapper';

export function mapSiteSettings(raw: Record<string, unknown>): SiteSettingsDto | null {
  const businessName = String(raw.businessName ?? '').trim();
  if (!businessName) return null;

  const contact = raw.contact as Record<string, unknown> | undefined;
  const brand = raw.brand as Record<string, unknown> | undefined;
  const maps = raw.maps as Record<string, unknown> | undefined;
  const maintenanceMode = raw.maintenanceMode as Record<string, unknown> | undefined;
  const social = Array.isArray(raw.social) ? raw.social : [];

  const dto: SiteSettingsDto = {
    businessName,
    legalName: (raw.legalName as string | undefined) ?? undefined,
    tagline: (raw.tagline as string | undefined) ?? undefined,
    foundedYear: typeof raw.foundedYear === 'number' ? raw.foundedYear : undefined,
    description: (raw.description as string | undefined) ?? undefined,
    defaultCurrency: (raw.defaultCurrency as string | undefined) ?? undefined,
    contact: contact
      ? {
          email: (contact.email as string | undefined) ?? undefined,
          phone: (contact.phone as string | undefined) ?? undefined,
          whatsapp: (contact.whatsapp as string | undefined) ?? undefined,
          addressLine1: (contact.addressLine1 as string | undefined) ?? undefined,
          addressLine2: (contact.addressLine2 as string | undefined) ?? undefined,
          city: (contact.city as string | undefined) ?? undefined,
          state: (contact.state as string | undefined) ?? undefined,
          postalCode: (contact.postalCode as string | undefined) ?? undefined,
          country: (contact.country as string | undefined) ?? undefined,
          businessHours: (contact.businessHours as string | undefined) ?? undefined,
        }
      : undefined,
    social: social
      .map((item) => {
        if (!item || typeof item !== 'object') return null;
        const s = item as Record<string, unknown>;
        const platform = String(s.platform ?? '');
        const url = String(s.url ?? '');
        if (!platform || !url) return null;
        return { platform, url };
      })
      .filter((s): s is NonNullable<typeof s> => s !== null),
    maps: maps
      ? {
          googleMapsEmbedUrl: (maps.googleMapsEmbedURL as string | undefined) ?? undefined,
        }
      : undefined,
    brand: brand
      ? {
          logo: mapMediaAsset(brand.logo),
          logoDark: mapMediaAsset(brand.logoDark),
          favicon: mapMediaAsset(brand.favicon),
          ogDefaultImage: mapMediaAsset(brand.ogDefaultImage),
        }
      : undefined,
    maintenanceMode: maintenanceMode
      ? {
          enabled: Boolean(maintenanceMode.enabled),
          message: (maintenanceMode.message as string | undefined) ?? undefined,
        }
      : undefined,
    defaultSeo: mapSiteDefaultSeo(raw.defaultSeo, businessName),
  };

  return siteSettingsDtoSchema.parse(dto);
}

function mapMenuItem(raw: unknown): NavigationMenuItemDto | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Record<string, unknown>;
  const resolved = mapResolvedLink(item);
  if (!resolved) return null;

  const childrenRaw = Array.isArray(item.children) ? item.children : [];
  const children = childrenRaw
    .map(mapMenuItem)
    .filter((c): c is NavigationMenuItemDto => c !== null);

  return {
    label: resolved.label,
    href: resolved.href,
    openInNewTab: resolved.openInNewTab,
    children: children.length > 0 ? children : undefined,
  };
}

export function mapNavigation(raw: Record<string, unknown>): NavigationDto {
  const menuItemsRaw = Array.isArray(raw.menuItems) ? raw.menuItems : [];
  const menuItems = menuItemsRaw
    .map(mapMenuItem)
    .filter((m): m is NavigationMenuItemDto => m !== null);

  const cta = raw.ctaButton as Record<string, unknown> | undefined;

  return navigationDtoSchema.parse({
    menuItems,
    ctaButton: cta
      ? {
          enabled: Boolean(cta.enabled),
          label: (cta.label as string | undefined) ?? undefined,
          href: (cta.url as string | undefined) ?? undefined,
        }
      : undefined,
  });
}

export function mapFooter(raw: Record<string, unknown>): FooterDto {
  const columnsRaw = Array.isArray(raw.columns) ? raw.columns : [];
  const columns = columnsRaw
    .map((col) => {
      if (!col || typeof col !== 'object') return null;
      const c = col as Record<string, unknown>;
      const heading = String(c.heading ?? '').trim();
      if (!heading) return null;
      const linksRaw = Array.isArray(c.links) ? c.links : [];
      const links = linksRaw.map(mapResolvedLink).filter((l): l is NonNullable<typeof l> => !!l);
      return { heading, links };
    })
    .filter((c): c is NonNullable<typeof c> => c !== null);

  const legalRaw = Array.isArray(raw.legalLinks) ? raw.legalLinks : [];
  const legalLinks = legalRaw.map(mapResolvedLink).filter((l): l is NonNullable<typeof l> => !!l);

  return footerDtoSchema.parse({
    aboutText: (raw.aboutText as string | undefined) ?? undefined,
    columns: columns.length > 0 ? columns : undefined,
    legalLinks: legalLinks.length > 0 ? legalLinks : undefined,
    showSocial: raw.showSocial != null ? Boolean(raw.showSocial) : undefined,
    newsletterEnabled:
      raw.newsletterEnabled != null ? Boolean(raw.newsletterEnabled) : undefined,
    copyrightText: (raw.copyrightText as string | undefined) ?? undefined,
  });
}
