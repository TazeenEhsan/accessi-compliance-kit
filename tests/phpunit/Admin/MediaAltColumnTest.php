<?php
/**
 * Tests for MediaAltColumn.
 *
 * @package AccessibilityComplianceKitForWooCommerce
 */

namespace AccessibilityComplianceKitForWooCommerce\Tests\Admin;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

use AccessibilityComplianceKitForWooCommerce\Admin\MediaAltColumn;
use Brain\Monkey;
use Brain\Monkey\Functions;
use PHPUnit\Framework\TestCase;

/**
 * @covers \AccessibilityComplianceKitForWooCommerce\Admin\MediaAltColumn
 */
class MediaAltColumnTest extends TestCase {

	protected function setUp(): void {
		parent::setUp();
		Monkey\setUp();

		Functions\stubs(
			array(
				'__'             => function ( $text ) {
					return $text;
				},
				'esc_html__'     => function ( $text ) {
					return $text;
				},
				'esc_html'       => function ( $text ) {
					return htmlspecialchars( (string) $text, ENT_QUOTES );
				},
				'esc_attr'       => function ( $text ) {
					return htmlspecialchars( (string) $text, ENT_QUOTES );
				},
				'wp_unslash'     => function ( $value ) {
					return $value;
				},
				'sanitize_key'   => function ( $value ) {
					return strtolower( preg_replace( '/[^a-z0-9_\-]/i', '', (string) $value ) );
				},
			)
		);
	}

	protected function tearDown(): void {
		unset( $_GET[ MediaAltColumn::FILTER_VAR ] );
		Monkey\tearDown();
		parent::tearDown();
	}

	public function test_add_column_appends_the_alt_text_column() {
		$columns = ( new MediaAltColumn() )->add_column( array( 'title' => 'File' ) );

		$this->assertSame( 'Alt text', $columns[ MediaAltColumn::COLUMN ] );
		$this->assertSame( 'File', $columns['title'] );
	}

	public function test_render_column_flags_images_with_empty_alt_text() {
		Functions\when( 'wp_attachment_is_image' )->justReturn( true );
		Functions\when( 'get_post_meta' )->justReturn( '   ' );

		ob_start();
		( new MediaAltColumn() )->render_column( MediaAltColumn::COLUMN, 7 );
		$output = ob_get_clean();

		$this->assertStringContainsString( 'Missing', $output );
	}

	public function test_render_column_escapes_existing_alt_text() {
		Functions\when( 'wp_attachment_is_image' )->justReturn( true );
		Functions\when( 'get_post_meta' )->justReturn( 'Blue <mug>' );

		ob_start();
		( new MediaAltColumn() )->render_column( MediaAltColumn::COLUMN, 7 );
		$output = ob_get_clean();

		$this->assertSame( 'Blue &lt;mug&gt;', $output );
	}

	public function test_render_column_ignores_other_columns() {
		ob_start();
		( new MediaAltColumn() )->render_column( 'author', 7 );

		$this->assertSame( '', ob_get_clean() );
	}

	public function test_filter_query_limits_the_media_list_to_images_without_alt_text() {
		global $pagenow;
		$pagenow = 'upload.php'; // phpcs:ignore WordPress.WP.GlobalVariablesOverride.Prohibited -- test fixture.

		$_GET[ MediaAltColumn::FILTER_VAR ] = 'missing';
		Functions\when( 'is_admin' )->justReturn( true );

		$query = \Mockery::mock( 'WP_Query' );
		$query->shouldReceive( 'is_main_query' )->andReturn( true );
		$query->shouldReceive( 'set' )->once()->with( 'post_mime_type', 'image' );
		$query->shouldReceive( 'set' )->once()->with( 'meta_query', \Mockery::on(
			function ( $meta_query ) {
				return 'OR' === $meta_query['relation'] && 'NOT EXISTS' === $meta_query[0]['compare'];
			}
		) );

		( new MediaAltColumn() )->filter_query( $query );

		$this->addToAssertionCount( 1 );
	}

	public function test_filter_query_does_nothing_without_the_filter() {
		Functions\when( 'is_admin' )->justReturn( true );

		$query = \Mockery::mock( 'WP_Query' );
		$query->shouldReceive( 'is_main_query' )->andReturn( true );
		$query->shouldNotReceive( 'set' );

		( new MediaAltColumn() )->filter_query( $query );

		$this->addToAssertionCount( 1 );
	}
}
