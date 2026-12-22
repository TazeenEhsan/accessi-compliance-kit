<?php
/**
 * Enqueues the admin bundle and localizes data for the React scan UI.
 *
 * @package AccessibilityComplianceKitForWooCommerce
 */

namespace AccessibilityComplianceKitForWooCommerce\Admin;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use AccessibilityComplianceKitForWooCommerce\Fixes\FixManager;
use AccessibilityComplianceKitForWooCommerce\Scanner\ScanExporter;
use AccessibilityComplianceKitForWooCommerce\Scanner\ScannerAssets;
use AccessibilityComplianceKitForWooCommerce\Scanner\ScanStorage;
use AccessibilityComplianceKitForWooCommerce\Utils\Options;

/**
 * Enqueues `build/admin.js` + `assets/css/admin.css` on the plugin's admin page
 * only, and localizes the data the React app needs (docs/admin.md §2).
 */
class ScanPage {

	const HANDLE = 'tazeen-store-accessibility-kit-for-woocommerce-admin';

	/**
	 * Hook the conditional enqueue.
	 *
	 * @return void
	 */
	public function register() {
		add_action( 'admin_enqueue_scripts', array( $this, 'maybe_enqueue' ) );
	}

	/**
	 * Enqueue the admin bundle only on the plugin's own admin page.
	 *
	 * @param string $hook_suffix Current admin page hook suffix.
	 * @return void
	 */
	public function maybe_enqueue( $hook_suffix ) {
		if ( 'toplevel_page_' . AdminMenu::MENU_SLUG !== $hook_suffix ) {
			return;
		}

		$asset_file = TSAKW_PATH . 'build/admin.asset.php';

		if ( ! file_exists( $asset_file ) ) {
			return;
		}

		$asset = require $asset_file;

		wp_enqueue_script(
			self::HANDLE,
			TSAKW_URL . 'build/admin.js',
			$asset['dependencies'],
			$asset['version'],
			true
		);

		wp_enqueue_style(
			self::HANDLE,
			TSAKW_URL . 'assets/css/admin.css',
			array(),
			TSAKW_VERSION
		);

		wp_localize_script( self::HANDLE, 'accessibilityComplianceKitForWooCommerceAdmin', $this->localized_data() );
	}

	/**
	 * Build the data localized to the admin React app (docs/admin.md §2).
	 *
	 * @return array
	 */
	private function localized_data() {
		return array(
			'ajaxUrl'        => admin_url( 'admin-ajax.php' ),
			'guideUrl'       => admin_url( 'admin.php?page=' . GuidePage::MENU_SLUG ),
			'homeUrl'        => home_url( '/' ),
			'scannerToken'   => wp_create_nonce( 'accessibility_compliance_kit_for_woocommerce_scan_handshake' ),
			'exportUrl'      => ScanExporter::download_url(),
			'reviewPrompt'   => ( new ReviewPrompt( new ScanStorage() ) )->localized_data(),
			'prefillUrl'     => $this->prefill_url(),
			'storePages'     => $this->store_pages(),
			'lastScanId'     => Options::get_last_scan_id(),
			'scanQueryVar'   => ScannerAssets::QUERY_VAR,
			'nonces'         => array(
				'runScan'           => wp_create_nonce( 'accessibility_compliance_kit_for_woocommerce_run_scan' ),
				'getScan'           => wp_create_nonce( 'accessibility_compliance_kit_for_woocommerce_get_scan' ),
				'getScans'          => wp_create_nonce( 'accessibility_compliance_kit_for_woocommerce_get_scans' ),
				'saveSettings'      => wp_create_nonce( 'accessibility_compliance_kit_for_woocommerce_save_settings' ),
				'generateStatement' => wp_create_nonce( 'accessibility_compliance_kit_for_woocommerce_generate_statement' ),
				'getAltAudit'       => wp_create_nonce( 'accessibility_compliance_kit_for_woocommerce_get_alt_audit' ),
				'fillAlt'           => wp_create_nonce( 'accessibility_compliance_kit_for_woocommerce_fill_alt' ),
				'reviewPrompt'      => wp_create_nonce( 'accessibility_compliance_kit_for_woocommerce_review_prompt' ),
			),
			'severityLabels' => array(
				'critical' => __( 'Critical', 'tazeen-store-accessibility-kit-for-woocommerce' ),
				'serious'  => __( 'Serious', 'tazeen-store-accessibility-kit-for-woocommerce' ),
				'moderate' => __( 'Moderate', 'tazeen-store-accessibility-kit-for-woocommerce' ),
				'minor'    => __( 'Minor', 'tazeen-store-accessibility-kit-for-woocommerce' ),
			),
			'fixes'          => $this->fixes_data(),
			'activeFixes'    => Options::get_active_fixes(),
			'settings'       => Options::get_settings(),
			'statement'      => $this->statement_data(),
		);
	}

	/**
	 * Build the current statement page state (docs/admin.md §7) so the
	 * Dashboard tab can render its status card without an extra AJAX round-trip.
	 *
	 * @return array
	 */
	private function statement_data() {
		$settings = Options::get_settings();
		$page_id  = isset( $settings['statement_page_id'] ) ? absint( $settings['statement_page_id'] ) : 0;

		if ( ! $page_id || 'page' !== get_post_type( $page_id ) ) {
			return array(
				'pageId'   => 0,
				'editLink' => '',
			);
		}

		return array(
			'pageId'   => $page_id,
			'editLink' => get_edit_post_link( $page_id, 'raw' ),
		);
	}

	/**
	 * Build the fix metadata (id, label, description, contexts) the Settings
	 * tab needs to render one `ToggleControl` per fix (docs/admin.md §6).
	 *
	 * @return array
	 */
	private function fixes_data() {
		return array_map(
			function ( $fix ) {
				return array(
					'id'          => $fix->id(),
					'label'       => $fix->label(),
					'description' => $fix->description(),
					'contexts'    => $fix->applies_to(),
				);
			},
			FixManager::all_fixes()
		);
	}

	/**
	 * The key pages of the store, offered as one-click scan targets and used by
	 * "Scan all key store pages": home, shop, newest product, a product
	 * category, cart, checkout and My Account. Pages that don't exist or aren't
	 * published are left out.
	 *
	 * @return array[] List of `array( 'label' => string, 'url' => string )`.
	 */
	private function store_pages() {
		$pages = array(
			array(
				'label' => __( 'Home', 'tazeen-store-accessibility-kit-for-woocommerce' ),
				'url'   => home_url( '/' ),
			),
		);

		$shop = $this->woocommerce_page_url( 'shop' );

		if ( $shop ) {
			$pages[] = array(
				'label' => __( 'Shop', 'tazeen-store-accessibility-kit-for-woocommerce' ),
				'url'   => $shop,
			);
		}

		$product = $this->newest_product_url();

		if ( $product ) {
			$pages[] = array(
				'label' => __( 'Product', 'tazeen-store-accessibility-kit-for-woocommerce' ),
				'url'   => $product,
			);
		}

		$category = $this->product_category_url();

		if ( $category ) {
			$pages[] = array(
				'label' => __( 'Category', 'tazeen-store-accessibility-kit-for-woocommerce' ),
				'url'   => $category,
			);
		}

		$wc_pages = array(
			'cart'      => __( 'Cart', 'tazeen-store-accessibility-kit-for-woocommerce' ),
			'checkout'  => __( 'Checkout', 'tazeen-store-accessibility-kit-for-woocommerce' ),
			'myaccount' => __( 'My account', 'tazeen-store-accessibility-kit-for-woocommerce' ),
		);

		foreach ( $wc_pages as $key => $label ) {
			$url = $this->woocommerce_page_url( $key );

			if ( $url ) {
				$pages[] = array(
					'label' => $label,
					'url'   => $url,
				);
			}
		}

		return $pages;
	}

	/**
	 * Permalink of a published WooCommerce page (`shop`, `cart`, `checkout`, `myaccount`).
	 *
	 * @param string $key WooCommerce page key.
	 * @return string Empty when the page isn't set up or published.
	 */
	private function woocommerce_page_url( $key ) {
		if ( ! function_exists( 'wc_get_page_id' ) ) {
			return '';
		}

		$page_id = (int) wc_get_page_id( $key );

		if ( $page_id <= 0 || 'publish' !== get_post_status( $page_id ) ) {
			return '';
		}

		return (string) get_permalink( $page_id );
	}

	/**
	 * Permalink of the most recently published product.
	 *
	 * @return string Empty when the store has no published products.
	 */
	private function newest_product_url() {
		if ( ! function_exists( 'wc_get_products' ) ) {
			return '';
		}

		$ids = wc_get_products(
			array(
				'status'  => 'publish',
				'limit'   => 1,
				'orderby' => 'date',
				'order'   => 'DESC',
				'return'  => 'ids',
			)
		);

		return empty( $ids ) ? '' : (string) get_permalink( (int) $ids[0] );
	}

	/**
	 * Link to the product category with the most products.
	 *
	 * @return string Empty when there is no non-empty product category.
	 */
	private function product_category_url() {
		$terms = get_terms(
			array(
				'taxonomy'   => 'product_cat',
				'hide_empty' => true,
				'orderby'    => 'count',
				'order'      => 'DESC',
				'number'     => 1,
			)
		);

		if ( is_wp_error( $terms ) || empty( $terms ) ) {
			return '';
		}

		$link = get_term_link( $terms[0] );

		return is_wp_error( $link ) ? '' : (string) $link;
	}

	/**
	 * Read a same-site URL to pre-fill the scan input (e.g. from the admin-bar
	 * "Scan this page" link, proposal §5.5 step 1). Off-site values are dropped.
	 *
	 * @return string
	 */
	private function prefill_url() {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only prefill value, not a state change.
		if ( ! isset( $_GET['scan_url'] ) ) {
			return '';
		}

		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only prefill value, not a state change.
		$url = esc_url_raw( wp_unslash( $_GET['scan_url'] ) );

		$site_host = wp_parse_url( home_url(), PHP_URL_HOST );
		$url_host  = wp_parse_url( $url, PHP_URL_HOST );

		if ( empty( $site_host ) || empty( $url_host ) || strtolower( $url_host ) !== strtolower( $site_host ) ) {
			return '';
		}

		return $url;
	}
}
