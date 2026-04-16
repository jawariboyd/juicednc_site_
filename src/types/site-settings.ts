/**
 * Types for the site-wide editable settings exposed from WordPress via an
 * ACF Options Page. See src/lib/queries/site-settings.ts for the matching
 * GraphQL query and required WP setup.
 *
 * All fields are optional so the app renders cleanly when the options page
 * hasn't been configured yet (fresh WP install, missing plugin, etc.).
 */

export interface SiteSettingsFields {
  headerAnnouncement?: string | null;
}

export interface SiteSettingsQueryResult {
  siteSettings?: {
    siteSettingsFields?: SiteSettingsFields | null;
  } | null;
}
