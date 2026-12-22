<?php
/**
 * "Opens in a new tab" warning for links that open a new window
 * (WCAG 3.2.5 Change on Request, technique G201).
 *
 * @package AccessibilityComplianceKitForWooCommerce
 */

namespace AccessibilityComplianceKitForWooCommerce\Fixes;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Links with `target="_blank"` move screen-reader and keyboard users to a new
 * window without warning. The shared `fixes` bundle appends a visually hidden
 * "(opens in a new tab)" text to each such link (or to its `aria-label`, if it
 * has one), so the warning is part of the link's accessible name. Nothing
 * visible changes and the link still opens where the author intended.
 */
class NewTabWarningFix extends AbstractFix {

	/**
	 * {@inheritDoc}
	 */
	public function id() {
		return 'new_tab_warning';
	}

	/**
	 * {@inheritDoc}
	 */
	public function label() {
		return __( 'New tab warnings', 'tazeen-store-accessibility-kit-for-woocommerce' );
	}

	/**
	 * {@inheritDoc}
	 */
	public function description() {
		// phpcs:ignore Generic.Files.LineLength.TooLong -- single translatable string, cannot be wrapped without breaking translation context.
		return __( 'Tells screen-reader users when a link opens in a new tab, using hidden text. Nothing visible changes (WCAG 3.2.5).', 'tazeen-store-accessibility-kit-for-woocommerce' );
	}

	/**
	 * {@inheritDoc}
	 */
	public function applies_to() {
		return array( 'global' );
	}

	/**
	 * {@inheritDoc}
	 */
	public function register() {
		add_action( 'wp_enqueue_scripts', array( $this, 'enqueue' ) );
	}

	/**
	 * Enqueue the shared fixes bundle with this fix's translated warning text.
	 *
	 * @return void
	 */
	public function enqueue() {
		$this->enqueue_fixes_bundle(
			'accessibilityComplianceKitForWooCommerceNewTabWarning',
			array(
				'enabled' => true,
				'text'    => __( '(opens in a new tab)', 'tazeen-store-accessibility-kit-for-woocommerce' ),
			)
		);
	}
}
