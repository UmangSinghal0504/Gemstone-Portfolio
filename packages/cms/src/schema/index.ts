import type { CollectionConfig, GlobalConfig } from 'payload';

import { Users } from '../collections/Users';
import { Media } from '../collections/Media';
import { Pages } from '../collections/Pages';
import { Sections } from '../collections/Sections';
import { Gemstones } from '../collections/Gemstones';
import { Collections } from '../collections/Collections';
import { Categories } from '../collections/Categories';
import { Certificates } from '../collections/Certificates';
import { Origins } from '../collections/Origins';
import { Treatments } from '../collections/Treatments';
import { Laboratories } from '../collections/Laboratories';
import { Tags } from '../collections/Tags';
import { Suppliers } from '../collections/Suppliers';
import { BlogPosts } from '../collections/BlogPosts';
import { BlogCategories } from '../collections/BlogCategories';
import { Testimonials } from '../collections/Testimonials';
import { TeamMembers } from '../collections/TeamMembers';
import { Redirects } from '../collections/Redirects';
import { Inquiries } from '../collections/Inquiries';
import { Customers } from '../collections/Customers';
import { VisitorSessions } from '../collections/VisitorSessions';
import { AnalyticsEvents } from '../collections/AnalyticsEvents';
import { RecentlyViewed } from '../collections/RecentlyViewed';
import { SearchHistory } from '../collections/SearchHistory';
import { CompareHistory } from '../collections/CompareHistory';
import { TrafficDaily } from '../collections/TrafficDaily';

import { SiteSettings } from '../globals/SiteSettings';
import { Navigation } from '../globals/Navigation';
import { Footer } from '../globals/Footer';

/**
 * The complete, portable Payload schema. This subpath (`@gemstone/cms/schema`)
 * is imported ONLY by `apps/cms`. The package root (`@gemstone/cms`) stays
 * Payload-free so the adapter and public site never pull Payload.
 */
export const collections: CollectionConfig[] = [
  // Content
  Pages,
  Sections,
  // Catalog
  Gemstones,
  Collections,
  Categories,
  Certificates,
  Origins,
  Treatments,
  Laboratories,
  Tags,
  // Editorial
  BlogPosts,
  BlogCategories,
  Testimonials,
  TeamMembers,
  // Operations
  Suppliers,
  Redirects,
  Inquiries,
  Customers,
  // Intelligence (Phase 3.9B)
  VisitorSessions,
  AnalyticsEvents,
  RecentlyViewed,
  SearchHistory,
  CompareHistory,
  TrafficDaily,
  // System
  Media,
  Users,
];

export const globals: GlobalConfig[] = [SiteSettings, Navigation, Footer];
