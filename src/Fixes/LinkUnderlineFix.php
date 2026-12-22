<?php
/**
 * Underline links inside text (WCAG 1.4.1 Use of Color).
 *
 * @package AccessibilityComplianceKitForWooCommerce
 */

namespace AccessibilityComplianceKitForWooCommerce\Fixes;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Many themes show links in body text by colour alone, which colour-blind and
 * low-vision shoppers cannot tell apart from the surrounding text. The scoped
 * rules in `frontend-fixes.css` underline links inside post, page, product
 * description and review text. Buttons, menus and product cards are left alone.
 */
class LinkUnderlineFix extends AbstractFix {

	/**
	 * {@inheritDoc}
	 */
	public function id() {
		return 'link_underline';
	}

	/**
	 * {@inheritDoc}
	 */
	public function label() {
		return __( 'Underline links in text', 'tazeen-store-accessibility-kit-for-woocommerce' );
	}

	/**
	 * {@inheritDoc}
	 */
	public function description() {
		// phpcs:ignore Generic.Files.LineLength.TooLong -- single translatable string, cannot be wrapped without breaking translation context.
		return __( 'Underlines links inside page, post, product description and review text so they don\'t rely on colour alone. Buttons and menus are not changed (WCAG 1.4.1).', 'tazeen-store-accessibility-kit-for-woocommerce' );
	}

	/**
	 * {@inheritDoc}
	 */
	public function applies_to() {
		return array( 'product', 'global' );
	}

	/**
	 * {@inheritDoc}
	 */
	public function register() {
		add_action( 'wp_enqueue_scripts', array( $this, 'enqueue' ) );
	}

	/**
	 * Enqueue the scoped stylesheet.
	 *
	 * @return void
	 */
	public function enqueue() {
		$this->enqueue_fixes_stylesheet();
	}
}
