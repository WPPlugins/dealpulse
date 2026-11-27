=== DealPulse ===
Contributors: wpextenderdev
Tags: woocommerce, countdown timer, sale, discount, urgency
Requires at least: 6.5
Tested up to: 7.1
Requires PHP: 7.4
Requires Plugins: woocommerce
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Run rule-based WooCommerce promo deals with countdown urgency and dynamic discounts.

== Description ==

DealPulse lets you create scheduled WooCommerce deals with countdown timers, stock progress bars, product-page call-to-actions and dynamic discounts, driven by flexible product and time rules.

* Rule-based deals (products, categories, tags, price, stock status, date, day, time)
* Countdown timers, stock progress bars and product call-to-actions
* Percentage and fixed discounts
* Inventory and stock-urgency tools
* Multilingual-ready (Polylang, WPML-style locale handling, TranslatePress and more)
* Compatible with WooCommerce HPOS

A separate, optional DealPulse Pro add-on adds recurring, evergreen and cart discount schedules, sticky bars, custom text, sale badges, analytics and import/export. That code is not part of this plugin.

== Source code ==

The JavaScript and CSS files in the `dist/` folder are compiled. Their human-readable source code is included in this plugin, in the `src/` folder, together with `package.json` and `webpack.config.js`.

To build from source: install Node.js 18 or later, run `npm install` in the plugin folder, then run `npm run build`.

== Third-party credits ==

* Open Sans (`assets/library/fonts/open-sans/`) - font by the Open Sans Project Authors, licensed under the SIL Open Font License 1.1. The licence text is included as `OFL.txt` in the same folder.
* The admin app is built with the React and `@wordpress/*` packages that ship with WordPress core; these are loaded from WordPress and are not bundled.

== Compatibility ==

DealPulse includes built-in compatibility for:

* Currency switchers: Aelia Currency Switcher, FOX / WOOCS Currency Switcher, CURCY Multi Currency, Currency Switcher for WooCommerce (Algoritmika), WPML WooCommerce Multilingual & Multicurrency, Price Based on Country, Multi-currency for WooCommerce (TIV.NET)
* Multilingual: Polylang, WPML, TranslatePress, Weglot, Linguise
* Product bundles: YITH WooCommerce Product Bundles
* Themes: Flatsome (quick view)
* Caching: WP Rocket, LiteSpeed Cache, W3 Total Cache, WooCommerce Cache Handler

Deal prices are computed in the store base currency and converted once to the visitor's currency. Page caches are purged when a deal is saved, deleted, starts or ends.

== Installation ==

1. Install and activate WooCommerce.
2. Upload the plugin to `/wp-content/plugins/` or install it from the Plugins screen.
3. Activate DealPulse and open DealPulse in the admin menu.

== Frequently Asked Questions ==

= Does it require WooCommerce? =
Yes. DealPulse shows a notice and stays inactive until WooCommerce is active.

= Is DealPulse free? What is DealPulse Pro? =
DealPulse is free and fully functional on its own. DealPulse Pro is a separate, optional add-on sold on wpextender.dev that adds extra features (recurring, evergreen and cart discount schedules, sticky bars, custom text, sale badges, analytics, import/export). Pro features are not included in this plugin, and every feature included in this plugin works without a license.

= Does it work with my currency switcher or caching plugin? =
See the Compatibility section. Developers can add support for other plugins with the `wpext_dealpulse_compatibilities` filter.

= Is my data removed when I delete the plugin? =
Only if you enable "Delete all data" in the plugin settings before deleting it. Deactivating the plugin never deletes data.

== Changelog ==

= 1.0.0 =
* Initial release.
