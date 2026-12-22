=== Store Accessibility Kit for WooCommerce – Accessibility Checker & WCAG Fixes ===
Contributors: tazeenehsan
Tags: accessibility, woocommerce, wcag, ada, eaa
Requires at least: 6.5
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 1.2.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

WooCommerce accessibility checker for WCAG 2.1 AA, EAA and ADA. Scan store pages, switch on real fixes, publish a statement. No overlay, no account.

== Description ==

**Find and fix the accessibility problems that cost your store sales, and keep a record of your progress.**

Store Accessibility Kit is an accessibility checker built for WooCommerce. It scans your shop, product, cart, checkout and account pages for WCAG 2.1 A/AA issues, tells you in plain English what is wrong and where, and fixes the most common WooCommerce problems with a switch, all without an overlay widget, an account, or any data leaving your site.

It is free, with no paid tier, no sign-up and no scan limits.

= What you can do in your first five minutes =

1. **Scan your whole store in one click.** Press **Scan all key store pages** and the plugin checks your home page, shop, newest product, top category, cart, checkout and My Account pages one after another, then shows a table of detected issues per page.
2. **See exactly what to fix.** Each issue shows the WCAG rule, the element and its CSS selector, the HTML, why it was flagged and how to fix it, grouped by Critical, Serious, Moderate and Minor.
3. **Switch on fixes.** Thirteen opt-in fixes repair the markup behind the most common store problems: missing product alt text, unlabelled checkout and search fields, icon-only cart buttons, unlabelled quantity buttons, missing focus outlines, missing skip links, blocked zoom and more.
4. **Publish an accessibility statement.** Create an EAA-oriented statement page in one click and edit it like any other page.

= Why store owners choose it =

* **Built for WooCommerce, not adapted to it.** It finds your store's key pages, scans them as a logged-in shopper would see them, and ships fixes for WooCommerce markup: product images, checkout fields, prices, cart and wishlist icons, and quantity steppers.
* **Real fixes, not an overlay.** Overlay widgets put a toolbar on top of an inaccessible page. Disability advocates and regulators have criticised them, and they have not stopped lawsuits. This plugin changes the page's own markup, and only for the fixes you turn on.
* **Desktop and mobile scans.** Scan at desktop width or at phone width (390px), so the mobile menu, filters and sticky add-to-cart bars that only appear on phones are checked too.
* **Private by design.** The scan engine is bundled with the plugin and runs in your own browser. There are no external requests, no telemetry and no account. Results stay in your own database.
* **Nothing changes until you say so.** Every fix is off by default, can be switched on one at a time, and stops the moment you switch it off.
* **Honest about what it can do.** Results are reported as *detected issues* for you to review. No plugin can make a store "100% compliant", and this one does not claim to.

= Why accessibility matters for a WooCommerce store =

About 1 in 6 people live with a disability. A shopper who can't read a low-contrast price, can't reach the checkout button with a keyboard, or hears only "button, button, button" from a screen reader will buy somewhere else.

The law has caught up too:

* The **European Accessibility Act (EAA)** has applied across the EU since June 28, 2025, and covers most online shops selling to EU consumers. It points to EN 301 549, which is built on **WCAG 2.1 Level AA**.
* In the US, courts have repeatedly applied the **Americans with Disabilities Act (ADA)** to online stores, and demand letters usually cite WCAG 2.1 AA.
* **Section 508**, Ontario's **AODA** and many other laws also point back to WCAG.

Store Accessibility Kit checks your store against that standard, fixes what it safely can, and shows you what still needs a person.

= Accessibility checker =

* Scans any page on your site with the bundled [axe-core](https://github.com/dequelabs/axe-core) engine, the open-source engine behind many professional testing tools. It runs about 70 WCAG 2.0/2.1 A and AA rules plus best-practice checks.
* **Scan all key store pages** in one click: home, shop, newest product, largest product category, cart, checkout and My Account. Pages your store doesn't have are skipped.
* One-click **key store page** buttons fill in the URL for you, or paste any URL on your site.
* **Desktop (1280px) or mobile (390px)** scan width.
* Scans run as you, logged in, so you can scan the cart and checkout with products in the basket.
* "Scan this page" button in the admin bar on every front-end page.
* Results grouped by severity, with the rule, element, CSS selector, HTML snippet, explanation and a link to remediation guidance.
* Scan history, so you can see your issue count fall as you fix things.
* **Export scan history to CSV** for your records, an auditor or your developer.

= Thirteen opt-in fixes (all OFF by default) =

WooCommerce fixes:

* **Product image alt text.** Fills in missing alt text on product images using the product title. (WCAG 1.1.1)
* **Checkout field labels.** Adds a screen-reader label to checkout fields that only show a placeholder. (WCAG 1.3.1, 4.1.2)
* **Screen reader price label.** Announces "Price:" before prices, so they aren't read as a bare number.
* **Icon button labels.** Names icon-only cart, search and wishlist buttons, and "+" / "−" quantity buttons, so a screen reader says "Increase quantity" instead of "plus". (WCAG 4.1.2)

Site-wide fixes:

* **Visible focus states.** A high-contrast outline on the link, button or field a keyboard user is on. (WCAG 2.4.7)
* **Skip to main content link.** Appears when a keyboard user presses Tab, and is added only if your theme doesn't already have one. (WCAG 2.4.1)
* **Empty link names.** Names links that have no text, such as linked product thumbnails. (WCAG 2.4.4)
* **Search and form field labels.** *New in 1.2.* Names unlabelled search boxes and newsletter, coupon and review fields from their placeholder. Fields that have a label are not changed. (WCAG 1.3.1, 4.1.2)
* **New tab warnings.** *New in 1.2.* Tells screen-reader users when a link opens in a new tab, with hidden text. Nothing visible changes. (WCAG 3.2.5)
* **Underline links in text.** *New in 1.2.* Underlines links inside page, post, product description and review text so they don't rely on color alone. Buttons and menus are untouched. (WCAG 1.4.1)
* **Respect "reduce motion".** *New in 1.2.* For visitors who turned on "reduce motion" on their device, stops animations and smooth scrolling and pauses autoplaying videos. Everyone else sees no change. (WCAG 2.3.3, 2.2.2)
* **Allow pinch-zoom.** Removes `user-scalable=no` and low `maximum-scale` values so visitors can zoom on mobile. (WCAG 1.4.4)
* **Reset positive tabindex.** Restores the natural keyboard order when a theme hard-codes `tabindex` values above 0. (WCAG 2.4.3)

Turn fixes on one at a time and check your store as you go. Switching a fix off removes its effect immediately, with nothing left behind.

= Tools for the issues a fix can't solve =

* **Color contrast checker.** *New in 1.2.* Check any text and background color pair against WCAG AA and AAA, and the 3:1 minimum for buttons, icons and form borders. When a color fails, it suggests the closest color that passes, so you can fix your price, sale badge or button colors without a redesign.
* **Product image alt text audit.** Lists published products whose featured image has no alt text and fills them from the product title in one confirmed click. It never overwrites alt text that already exists.
* **Alt text column in the Media Library.** *New in 1.2.* See every image's alt text at a glance, with missing alt text flagged in red, and filter the library to show only the images that still need it.

= Accessibility statement generator =

* Creates an "Accessibility Statement" page from an EAA-oriented template: your commitment, conformance status, known limitations, how visitors can report a barrier, and the date of last review.
* The page is a draft. Nothing is published until you publish it.
* Link it from your footer next to your privacy policy, where visitors and regulators expect it.

= Stay on track =

* Dashboard widget with your last scan's results.
* Admin-bar notice when your last scan detected critical issues.
* Optional weekly email reminder to scan again.
* A searchable User Guide inside the plugin, with step-by-step help and a FAQ.

= Privacy =

The plugin makes **no external requests**. The scan engine is bundled, scans run in your own browser against your own pages, and results are stored only in your WordPress database. There is no telemetry, no phone-home and no account. The only link that leaves your site is the optional "Leave a review" button, which you choose to click.

= What this plugin is not =

* It is **not an overlay or toolbar**. It adds no floating accessibility button or widget for visitors to manage. It fixes the page itself.
* It is **not a guarantee of legal compliance**. Automated checks find a part of what a full audit covers. Keyboard flows, how useful your alt text is, and how clear your content is still need a person. Nothing here is legal advice.

= Source code and credits =

* [Source code on GitHub](https://github.com/TazeenEhsan/accessi-compliance-kit/tree/dev)
* The scan engine is [axe-core](https://github.com/dequelabs/axe-core) by Deque Systems, bundled under its MPL-2.0 license. This plugin is not affiliated with Deque Systems.

== Installation ==

= Requirements =

* WordPress 6.5 or newer
* WooCommerce 8.0 or newer, installed and active
* PHP 7.4 or newer

= Steps =

1. Go to **Plugins → Add New**, search for "Store Accessibility Kit", then install and activate it. Or upload the zip under **Plugins → Add New → Upload Plugin**.
2. Open **WooCommerce → Accessibility**.
3. Add a product to your cart, so the cart and checkout pages show their full forms.
4. On the **Scan** tab, click **Scan all key store pages**.
5. Open each page's results and start with Critical and Serious issues.
6. On the **Settings** tab, switch on the fixes that match what you found, one at a time, and check your store after each.
7. Run the scan again at **Mobile** screen size.
8. Create your accessibility statement from the **Dashboard** tab, edit it, and link it from your footer.

== Frequently Asked Questions ==

= Will this make my store legally compliant with the EAA or ADA? =

No plugin can do that, and you should be wary of any that claims to. This plugin finds many WCAG 2.1 A/AA issues automatically, fixes several common ones when you switch them on, and helps you document your progress with a statement. Full conformance also needs manual testing. Nothing in this plugin is legal advice.

= Does the European Accessibility Act apply to my store? =

The EAA has applied across the EU since June 28, 2025, and generally covers online shops selling to EU consumers. Micro-enterprises (fewer than 10 employees **and** under €2M annual turnover) are exempt from the service requirements. If you are unsure, ask a legal professional.

= Is this an accessibility overlay? Does it add a toolbar to my site? =

No. There is no floating accessibility button, toolbar or visitor widget. Overlays layer a menu on top of an inaccessible page; this plugin reports the real issues and, only for the fixes you enable, corrects the page's own markup. The only visible changes come from fixes you turn on: a focus outline, a skip link that appears on keyboard focus, and underlined links in text.

= Can I scan my whole store at once? =

Yes, your key pages. **Scan all key store pages** checks your home, shop, newest product, largest product category, cart, checkout and My Account pages one after another. You can scan any other page by URL. There is no background crawler: scans run in your browser while the Scan tab is open, so they never put load on your server.

= Can I scan the mobile version of my store? =

Yes. Choose **Mobile (390px)** as the screen size before scanning. The page is laid out at phone width, so mobile menus, filters and sticky bars are checked.

= Why do my cart and checkout scans look empty? =

With an empty cart, WooCommerce shows an empty cart page and sends the checkout back to the cart. Add any product to your cart first. Scans run as you, so they see your cart.

= Does any of my data leave my site? =

No. The scanner is bundled inside the plugin and runs in your own browser, and results are stored in your own database. The plugin makes no external requests.

= Do I need an account or a license key? Is there a Pro version? =

No. There is no account, no license key, no scan limit and no paid tier. Everything described on this page is free.

= What does a scan check? =

Each scan runs axe-core against the page you choose: about 70 WCAG 2.0/2.1 A and AA rules plus best-practice checks. These include color contrast, missing alt text, form labels, link and button names, headings, landmarks, ARIA usage, page language and zoom. Automated checks find a part of all accessibility issues, so a clean scan is a good baseline, not proof of conformance.

= How do I fix low color contrast? =

Open the **Contrast** tab, enter your text and background colors, and it shows whether they pass WCAG AA and AAA. If they fail, it suggests the closest color that passes. Change that color in your theme's settings or the Site Editor, then scan again.

= Will the fixes change how my store looks? =

Most fixes are invisible: they add screen-reader text and attributes. Four have a visible effect by design. "Visible focus states" outlines the element a keyboard user is on. "Skip to main content link" appears when focused. "Underline links in text" underlines links inside text. "Respect reduce motion" stops animations, but only for visitors who asked their device for less motion.

= Why are all fixes off by default? =

Every theme is different, and the plugin never changes your store without your permission. Turn fixes on one at a time and check your store as you go. Each one switches off just as quickly.

= Does it work with block themes, Elementor and other page builders? =

The scanner checks the final HTML a page produces, so it works with any theme or builder. Fixes rely on standard WordPress and WooCommerce hooks. The skip link needs a theme that calls `wp_body_open()` (all block themes do), and the checkout labels fix applies to the classic checkout form. Turn fixes on one at a time and check your pages.

= Does it work with caching plugins? =

Yes. After you switch a fix on or off, clear your page cache so visitors get the updated pages.

= Will the skip link duplicate the one in my theme? =

No. The link is added only when the page has a main content area and no skip link of its own.

= Does the alt text audit overwrite existing alt text? =

Never. It only fills empty alt text, after you confirm, using the product title. You can edit it afterwards in the Media Library or on the product.

= A scan reports issues from my theme or another plugin. Can this plugin fix them? =

The scanner reports everything it detects on the page, whatever its source. The thirteen fixes cover common storefront problems. For anything else, each issue's guidance tells you or your developer what to change in the theme or plugin it comes from.

= What user role do I need? =

Scanning and changing settings require the `manage_options` capability (Administrators). The Media Library alt text column is visible to anyone who can open the Media Library.

= Where can I get help or report a bug? =

Use the [support forum](https://wordpress.org/support/plugin/tazeen-store-accessibility-kit-for-woocommerce/) or open an issue on [GitHub](https://github.com/TazeenEhsan/accessi-compliance-kit). If you have a moment, a [review](https://wordpress.org/support/plugin/tazeen-store-accessibility-kit-for-woocommerce/reviews/#new-post) helps other store owners find the plugin.

== Screenshots ==

1. Scan results grouped by severity, with the element, selector, reason and fix for each detected issue.
2. Settings tab: one switch per fix, all OFF by default.
3. Accessibility statement generator.
4. Dashboard widget with the last scan's results.
5. Scan all key store pages: detected issues per page in one table.
6. Color contrast checker with pass/fail results and a suggested passing color.

== Changelog ==

= 1.2.0 =
* New: **Scan all key store pages.** One click scans your home, shop, newest product, largest category, cart, checkout and My Account pages, and shows detected issues per page.
* New: **Key store page buttons** fill in the scan URL for you.
* New: **Desktop or mobile scans.** Choose a 1280px or 390px screen size. Scans now lay the page out at a real screen width.
* New: **Contrast** tab. Check any color pair against WCAG AA/AAA and get the closest passing color.
* New: **Alt text column and "Missing alt text" filter** in Media → Library (list view).
* New fix: **Search and form field labels** (WCAG 1.3.1, 4.1.2). Off by default.
* New fix: **New tab warnings** (WCAG 3.2.5). Off by default.
* New fix: **Underline links in text** (WCAG 1.4.1). Off by default.
* New fix: **Respect "reduce motion"** (WCAG 2.3.3, 2.2.2). Off by default.
* Improved: the **Icon button labels** fix now also names "+" / "−" quantity buttons.
* Rewrote the readme and updated the User Guide.

= 1.1.0 =
* New fix: **Skip to main content link** (WCAG 2.4.1) — hidden until keyboard focus, never duplicates a theme's own skip link. Off by default.
* New fix: **Allow pinch-zoom** (WCAG 1.4.4) — removes `user-scalable=no` and `maximum-scale` below 2 from the viewport meta tag. Off by default.
* New fix: **Reset positive tabindex** (WCAG 2.4.3) — resets `tabindex` above 0 to 0, keeping the original in a data attribute. Off by default.
* New: **Alt text** tab lists published products with a featured image that has no alt text, with one confirmed action to fill empty alt text from the product title. Never overwrites existing alt text.
* New: **Export CSV** button in the History tab (administrators only, nonce-protected, spreadsheet-formula safe).
* New: a single dismissible "leave a review" prompt on the plugin page, shown after three completed scans. "Maybe later" snoozes it for 30 days, "Already did" hides it permanently.
* The plugin now has nine fixes; the User Guide, Settings, and readme describe all of them. New fixes are not enabled for existing sites.
* Rewrote the readme short description, tags, and FAQ.

= 1.0.5 =
* Simplified the display name to "Store Accessibility Kit for WooCommerce" (dropped "Tazeen" from the plugin header, readme, admin UI, and banners). The plugin slug/text domain (`tazeen-store-accessibility-kit-for-woocommerce`) is unchanged — it's required by WordPress.org and stays as-is; if you activated a prior version, no action is needed.
* Refreshed the WordPress.org banner and header artwork to match the current plugin name (was still showing the pre-rename "Accessi Compliance Kit" branding).
* Substantially expanded the readme: sharper short description, more relevant tags, a "why this matters" explainer tying the fixes to specific WCAG success criteria, a "how it works" walkthrough, requirements list, credits, and a dozen FAQ entries covering the most common questions.

= 1.0.4 =
* Updated the plugin display name to "Tazeen Store Accessibility Kit for WooCommerce" in the plugin header, readme, and documentation.

= 1.0.3 =
* Completed the internal rename to "Tazeen Store Accessibility Kit for WooCommerce"; if you activated a prior version, deactivate and reactivate after updating.

= 1.0.2 =
* Renamed plugin internals to "Tazeen Store Accessibility Kit for WooCommerce": constants, classes, and text domain now use the TSAKW/Tazeen Store naming convention.
* Plugin main file renamed to tazeen-store-accessibility-kit-for-woocommerce.php; translation file renamed to match.

= 1.0.1 =
* Renamed from "Accessi Compliance Kit" to "Accessibility Compliance Kit for WooCommerce" prior to first public release.
* Plugin slug/text domain changed to "tazeen-store-accessibility-kit-for-woocommerce" per WordPress.org plugin review.

= 1.0.0 =
* Initial release.
* Single-page accessibility scanner (axe-core, bundled) with severity-grouped results and scan history.
* Six optional fixes: product image alt text, checkout field labels, visible focus states, icon button labels, screen reader price label, empty link names — all individually toggleable, all OFF by default.
* One-click Accessibility Statement page generator (English template).
* Dashboard widget, admin-bar scan shortcut, critical-issue admin-bar notice, opt-in weekly email reminder.

== Upgrade Notice ==

= 1.2.0 =
Adds a one-click scan of all key store pages, mobile scans, a color contrast checker, a Media Library alt text column and four new opt-in fixes. New fixes are off by default; nothing changes on your store until you switch them on.

= 1.1.0 =
Adds three opt-in fixes (skip link, pinch-zoom, positive tabindex), a product image alt text audit, CSV export of scan history, and a one-time review prompt. New fixes are off by default; nothing changes on your store until you enable them.

= 1.0.5 =
Display name simplified to "Store Accessibility Kit for WooCommerce"; refreshed listing artwork and readme. No functional changes, no action needed.

= 1.0.4 =
Plugin display name updated to Tazeen Store Accessibility Kit for WooCommerce; no action needed.

= 1.0.3 =
Internal rename to Tazeen Store Accessibility Kit for WooCommerce; if you activated a prior version, deactivate and reactivate after updating.

= 1.0.1 =
Plugin renamed prior to first public release; no action needed.
