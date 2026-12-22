<?php
/**
 * Respect the visitor's "reduce motion" setting (WCAG 2.3.3 Animation from
 * Interactions, 2.2.2 Pause, Stop, Hide).
 *
 * @package AccessibilityComplianceKitForWooCommerce
 */

namespace AccessibilityComplianceKitForWooCommerce\Fixes;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Only acts for visitors whose operating system asks for reduced motion
 * (`prefers-reduced-motion: reduce`); everyone else sees the store unchanged.
 * For those visitors, `frontend-fixes.css` cuts animations, transitions and
 * smooth scrolling to near zero, and the shared `fixes` bundle pauses
 * autoplaying muted videos (hero banners, product videos) and shows their
 * controls so they can be played on request.
 */
class ReducedMotionFix extends AbstractFix {

	/**
	 * {@inheritDoc}
	 */
	public function id() {
		return 'reduced_motion';
	}

	/**
	 * {@inheritDoc}
	 */
	public function label() {
		return __( 'Respect "reduce motion"', 'tazeen-store-accessibility-kit-for-woocommerce' );
	}

	/**
	 * {@inheritDoc}
	 */
	public function description() {
		// phpcs:ignore Generic.Files.LineLength.TooLong -- single translatable string, cannot be wrapped without breaking translation context.
		return __( 'For visitors who turned on "reduce motion" in their device settings, stops animations and smooth scrolling and pauses autoplaying videos. Other visitors see no change (WCAG 2.3.3, 2.2.2).', 'tazeen-store-accessibility-kit-for-woocommerce' );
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
	 * Enqueue the scoped stylesheet and the shared fixes bundle.
	 *
	 * @return void
	 */
	public function enqueue() {
		$this->enqueue_fixes_stylesheet();
		$this->enqueue_fixes_bundle(
			'accessibilityComplianceKitForWooCommerceReducedMotion',
			array( 'enabled' => true )
		);
	}
}
