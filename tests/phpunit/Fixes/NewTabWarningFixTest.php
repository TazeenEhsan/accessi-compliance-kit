<?php
/**
 * Tests for NewTabWarningFix.
 *
 * @package AccessibilityComplianceKitForWooCommerce
 */

namespace AccessibilityComplianceKitForWooCommerce\Tests\Fixes;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use AccessibilityComplianceKitForWooCommerce\Fixes\NewTabWarningFix;
use Brain\Monkey;
use Brain\Monkey\Functions;
use PHPUnit\Framework\TestCase;

/**
 * @covers \AccessibilityComplianceKitForWooCommerce\Fixes\NewTabWarningFix
 * @covers \AccessibilityComplianceKitForWooCommerce\Fixes\AbstractFix
 */
class NewTabWarningFixTest extends TestCase {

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

	public function test_enqueue_bails_when_the_build_asset_is_missing() {
		Functions\expect( 'wp_enqueue_script' )->never();
		Functions\expect( 'wp_localize_script' )->never();
		Functions\when( 'wp_enqueue_style' )->justReturn( null );

		( new NewTabWarningFix() )->enqueue();

		$this->addToAssertionCount( 1 );
	}

	public function test_id_and_contexts() {
		$fix = new NewTabWarningFix();

		$this->assertSame( 'new_tab_warning', $fix->id() );
		$this->assertSame( array( 'global' ), $fix->applies_to() );
	}

	public function test_register_hooks_the_enqueue_callback() {
		Functions\expect( 'add_action' )
			->once()
			->with( 'wp_enqueue_scripts', \Mockery::type( 'array' ) );

		( new NewTabWarningFix() )->register();

		$this->addToAssertionCount( 1 );
	}

	public function test_is_disabled_until_switched_on() {
		Functions\when( 'get_option' )->justReturn( array() );

		$this->assertFalse( ( new NewTabWarningFix() )->is_enabled() );
	}
}
