<?php
/**
 * Tests for LinkUnderlineFix.
 *
 * @package AccessibilityComplianceKitForWooCommerce
 */

namespace AccessibilityComplianceKitForWooCommerce\Tests\Fixes;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use AccessibilityComplianceKitForWooCommerce\Fixes\LinkUnderlineFix;
use Brain\Monkey;
use Brain\Monkey\Functions;
use PHPUnit\Framework\TestCase;

/**
 * @covers \AccessibilityComplianceKitForWooCommerce\Fixes\LinkUnderlineFix
 * @covers \AccessibilityComplianceKitForWooCommerce\Fixes\AbstractFix
 */
class LinkUnderlineFixTest extends TestCase {

	protected function setUp(): void {
		parent::setUp();
		Monkey\setUp();

		Functions\stubs(
			array(
				'__' => function ( $text ) {
					return $text;
				},
			)
		);
	}

	protected function tearDown(): void {
		Monkey\tearDown();
		parent::tearDown();
	}

	public function test_enqueue_loads_the_scoped_frontend_stylesheet() {
		Functions\expect( 'wp_enqueue_style' )
			->once()
			->with(
				'tazeen-store-accessibility-kit-for-woocommerce-frontend-fixes',
				TSAKW_URL . 'assets/css/frontend-fixes.css',
				array(),
				TSAKW_VERSION
			);

		( new LinkUnderlineFix() )->enqueue();

		$this->addToAssertionCount( 1 );
	}

	public function test_id_and_contexts() {
		$fix = new LinkUnderlineFix();

		$this->assertSame( 'link_underline', $fix->id() );
		$this->assertSame( array( 'product', 'global' ), $fix->applies_to() );
	}

	public function test_register_hooks_the_enqueue_callback() {
		Functions\expect( 'add_action' )
			->once()
			->with( 'wp_enqueue_scripts', \Mockery::type( 'array' ) );

		( new LinkUnderlineFix() )->register();

		$this->addToAssertionCount( 1 );
	}

	public function test_is_disabled_until_switched_on() {
		Functions\when( 'get_option' )->justReturn( array() );

		$this->assertFalse( ( new LinkUnderlineFix() )->is_enabled() );
	}
}
