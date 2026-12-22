<?php
/**
 * Accessible names for unlabelled form fields outside checkout
 * (WCAG 1.3.1 Info and Relationships, 3.3.2 Labels or Instructions,
 * 4.1.2 Name, Role, Value).
 *
 * @package AccessibilityComplianceKitForWooCommerce
 */

namespace AccessibilityComplianceKitForWooCommerce\Fixes;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Search boxes, newsletter sign-ups, coupon fields and review forms added by
 * themes and other plugins often have a placeholder but no label. The shared
 * `fixes` bundle gives every visible field that has no accessible name an
 * `aria-label` taken from its placeholder or title, or "Search" for search
 * fields. Fields that already have a label are never touched. Checkout fields
 * are covered server-side by the separate "Checkout field labels" fix.
 */
class FormFieldLabelsFix extends AbstractFix {

	/**
	 * {@inheritDoc}
	 */
	public function id() {
		return 'form_field_labels';
	}

	/**
	 * {@inheritDoc}
	 */
	public function label() {
		return __( 'Search and form field labels', 'tazeen-store-accessibility-kit-for-woocommerce' );
	}

	/**
	 * {@inheritDoc}
	 */
	public function description() {
		// phpcs:ignore Generic.Files.LineLength.TooLong -- single translatable string, cannot be wrapped without breaking translation context.
		return __( 'Gives search boxes, newsletter, coupon and review fields that have no label an accessible name from their placeholder. Labelled fields are not changed (WCAG 1.3.1, 4.1.2).', 'tazeen-store-accessibility-kit-for-woocommerce' );
	}

	/**
	 * {@inheritDoc}
	 */
	public function applies_to() {
		return array( 'cart', 'product', 'global' );
	}

	/**
	 * {@inheritDoc}
	 */
	public function register() {
		add_action( 'wp_enqueue_scripts', array( $this, 'enqueue' ) );
	}

	/**
	 * Enqueue the shared fixes bundle with this fix's translated fallback label.
	 *
	 * @return void
	 */
	public function enqueue() {
		$this->enqueue_fixes_bundle(
			'accessibilityComplianceKitForWooCommerceFormFieldLabels',
			array(
				'enabled'     => true,
				'searchLabel' => __( 'Search', 'tazeen-store-accessibility-kit-for-woocommerce' ),
			)
		);
	}
}
