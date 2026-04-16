/**
 * GraphQL query for site-wide editable settings managed from WordPress.
 * Endpoint: NEXT_PUBLIC_WORDPRESS_API_URL (WPGraphQL + WPGraphQL for ACF)
 *
 * Required WP setup (ACF Options Page — requires ACF Pro OR the free
 * "ACF Options Page" add-on plugin):
 *
 *   1. Register the options page. Add to the active theme's functions.php
 *      (or a small custom mu-plugin):
 *
 *        if (function_exists('acf_add_options_page')) {
 *          acf_add_options_page([
 *            'page_title'         => 'Site Settings',
 *            'menu_title'         => 'Site Settings',
 *            'menu_slug'          => 'site-settings',
 *            'capability'         => 'edit_posts',
 *            'show_in_graphql'    => true,
 *            'graphql_field_name' => 'siteSettings',
 *          ]);
 *        }
 *
 *   2. Create an ACF field group "Site Settings":
 *        - Location: Options Page → Site Settings
 *        - Show in GraphQL: ✓
 *        - GraphQL Field Name: siteSettingsFields
 *        - Field: "Header Announcement" (Text)
 *            - Field name: header_announcement (becomes headerAnnouncement in GraphQL)
 *            - Show in GraphQL: ✓
 *            - Instructions: "Short tagline shown in the top utility strip.
 *              Leave blank to use the default."
 *
 *   3. Edit the value in WP Admin → Site Settings.
 */
import { gql } from "@apollo/client";

export const GET_SITE_SETTINGS = gql`
  query GetSiteSettings {
    siteSettings {
      siteSettingsFields {
        headerAnnouncement
      }
    }
  }
`;
