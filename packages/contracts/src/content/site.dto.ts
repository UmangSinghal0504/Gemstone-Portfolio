import { z } from 'zod';

import { mediaAssetDtoSchema } from './media.dto';
import { resolvedLinkDtoSchema } from './link.dto';
import { seoMetadataDtoSchema } from './seo.dto';

export const siteContactDtoSchema = z.object({
  email: z.string().optional(),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  addressLine1: z.string().optional(),
  addressLine2: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  postalCode: z.string().optional(),
  country: z.string().optional(),
  businessHours: z.string().optional(),
});

export const siteSocialLinkDtoSchema = z.object({
  platform: z.string(),
  url: z.string().url(),
});

export const siteBrandDtoSchema = z.object({
  logo: mediaAssetDtoSchema.optional(),
  logoDark: mediaAssetDtoSchema.optional(),
  favicon: mediaAssetDtoSchema.optional(),
  ogDefaultImage: mediaAssetDtoSchema.optional(),
});

export const siteMaintenanceDtoSchema = z.object({
  enabled: z.boolean(),
  message: z.string().optional(),
});

export const siteMapsDtoSchema = z.object({
  googleMapsEmbedUrl: z.string().optional(),
});

export const siteSettingsDtoSchema = z.object({
  businessName: z.string(),
  legalName: z.string().optional(),
  tagline: z.string().optional(),
  foundedYear: z.number().optional(),
  description: z.string().optional(),
  contact: siteContactDtoSchema.optional(),
  social: z.array(siteSocialLinkDtoSchema).optional(),
  maps: siteMapsDtoSchema.optional(),
  defaultCurrency: z.string().optional(),
  brand: siteBrandDtoSchema.optional(),
  maintenanceMode: siteMaintenanceDtoSchema.optional(),
  defaultSeo: seoMetadataDtoSchema.optional(),
});

export const navigationMenuItemDtoSchema: z.ZodType<NavigationMenuItemDto> = z.lazy(() =>
  z.object({
    label: z.string(),
    href: z.string(),
    openInNewTab: z.boolean(),
    children: z.array(navigationMenuItemDtoSchema).optional(),
  }),
);

export interface NavigationMenuItemDto {
  label: string;
  href: string;
  openInNewTab: boolean;
  children?: NavigationMenuItemDto[];
}

export const navigationCtaDtoSchema = z.object({
  enabled: z.boolean(),
  label: z.string().optional(),
  href: z.string().optional(),
});

export const navigationDtoSchema = z.object({
  menuItems: z.array(navigationMenuItemDtoSchema),
  ctaButton: navigationCtaDtoSchema.optional(),
});

export const footerColumnDtoSchema = z.object({
  heading: z.string(),
  links: z.array(resolvedLinkDtoSchema),
});

export const footerDtoSchema = z.object({
  aboutText: z.string().optional(),
  columns: z.array(footerColumnDtoSchema).optional(),
  legalLinks: z.array(resolvedLinkDtoSchema).optional(),
  showSocial: z.boolean().optional(),
  newsletterEnabled: z.boolean().optional(),
  copyrightText: z.string().optional(),
});

export type SiteSettingsDto = z.infer<typeof siteSettingsDtoSchema>;
export type NavigationDto = z.infer<typeof navigationDtoSchema>;
export type FooterDto = z.infer<typeof footerDtoSchema>;
