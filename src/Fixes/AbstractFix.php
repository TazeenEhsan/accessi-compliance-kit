<?php
/**
 * Base class every auto-fix extends.
 *
 * @package AccessibilityComplianceKitForWooCommerce
 */

namespace AccessibilityComplianceKitForWooCommerce\Fixes;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use AccessibilityComplianceKitForWooCommerce\Utils\Options;

/**
 * Contract for auto-fixes (proposal §5.6). Fixes never interact with each
 * other and must repair markup rather than hide violations (proposal §4.3).
 */
abstract class AbstractFix {

	/**
	 * Stable slug used as the settings key, e.g. `product_image_alt`.
	 *
	 * @return string
	 */
	abstract public function id();

	/**
	 * Translated label for the Settings UI.
	 *
	 * @return string
	 */
	abstract public function label();

	/**
	 * Translated one-line description for the Settings UI.
	 *
	 * @return string
	 */
	abstract public function description();

	/**
	 * Contexts this fix applies to: 'product', 'checkout', 'cart', 'global'.
	 *
	 * @return string[]
	 */
	abstract public function applies_to();

	/**
	 * Hook this fix's filters/actions. Called only when `is_enabled()` is true.
	 *
	 * @return void
	 */
	abstract public function register();

	/**
	 * Whether this fix is turned on in `accessibility_compliance_kit_for_woocommerce_active_fixes`.
	 * All fixes ship disabled (proposal §9); absence of the key means off.
	 *
	 * @return bool
	 */
	public function is_enabled() {
		$active_fixes = Options::get_active_fixes();

		return ! empty( $active_fixes[ $this->id() ] );
	}

	/**
	 * Enqueue the shared `fixes` front-end bundle and localize this fix's
	 * data under `$object_name`. Bails quietly when the bundle is not built.
	 *
	 * @param string $object_name JS global the bundle reads this fix's data from.
	 * @param array  $data        Data to localize; should include `enabled => true`.
	 * @return void
	 */
	protected function enqueue_fixes_bundle( $object_name, array $data ) {
		$asset_file = TSAKW_PATH . 'build/fixes.asset.php';

		if ( ! file_exists( $asset_file ) ) {
			return;
		}

		$asset = require $asset_file;

		wp_enqueue_script(
			'tazeen-store-accessibility-kit-for-woocommerce-fixes',
			TSAKW_URL . 'build/fixes.js',
			$asset['dependencies'],
			$asset['version'],
			true
		);

		wp_localize_script( 'tazeen-store-accessibility-kit-for-woocommerce-fixes', $object_name, $data );
	}

	/**
	 * Enqueue the shared `frontend-fixes.css` stylesheet, whose rules are all
	 * scoped to per-fix `body_class` flags.
	 *
	 * @return void
	 */
	protected function enqueue_fixes_stylesheet() {
		wp_enqueue_style(
			'tazeen-store-accessibility-kit-for-woocommerce-frontend-fixes',
			TSAKW_URL . 'assets/css/frontend-fixes.css',
			array(),
			TSAKW_VERSION
		);
	}
}
