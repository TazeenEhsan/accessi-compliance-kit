<?php
/**
 * "Alt text" column and "Missing alt text" filter in the Media Library list view.
 *
 * @package AccessibilityComplianceKitForWooCommerce
 */

namespace AccessibilityComplianceKitForWooCommerce\Admin;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Adds an "Alt text" column to Media → Library (list view) showing each
 * image's alt text, or a red "Missing" flag, plus a dropdown that lists only
 * images with no alt text (WCAG 1.1.1). Covers every image on the site, not
 * just product images (those have their own audit in the Alt text tab).
 * Read-only: nothing is changed until the user edits an image.
 */
class MediaAltColumn {

	const COLUMN = 'tsakw_alt_text';

	const FILTER_VAR = 'tsakw_alt_filter';

	const ALT_META = '_wp_attachment_image_alt';

	/**
	 * Hook the column, the filter dropdown, the query change and the column CSS.
	 *
	 * @return void
	 */
	public function register() {
		add_filter( 'manage_media_columns', array( $this, 'add_column' ) );
		add_action( 'manage_media_custom_column', array( $this, 'render_column' ), 10, 2 );
		add_action( 'restrict_manage_posts', array( $this, 'render_filter' ) );
		add_action( 'pre_get_posts', array( $this, 'filter_query' ) );
		add_action( 'admin_enqueue_scripts', array( $this, 'enqueue_styles' ) );
	}

	/**
	 * Add the column after the file name.
	 *
	 * @param string[] $columns Column key => label.
	 * @return string[]
	 */
	public function add_column( $columns ) {
		$columns[ self::COLUMN ] = __( 'Alt text', 'tazeen-store-accessibility-kit-for-woocommerce' );

		return $columns;
	}

	/**
	 * Print an image's alt text, or a "Missing" flag when it has none.
	 *
	 * @param string $column  Column key.
	 * @param int    $post_id Attachment ID.
	 * @return void
	 */
	public function render_column( $column, $post_id ) {
		if ( self::COLUMN !== $column ) {
			return;
		}

		if ( ! wp_attachment_is_image( $post_id ) ) {
			echo '<span aria-hidden="true">&#8212;</span><span class="screen-reader-text">'
				. esc_html__( 'Not an image', 'tazeen-store-accessibility-kit-for-woocommerce' )
				. '</span>';
			return;
		}

		$alt = trim( (string) get_post_meta( $post_id, self::ALT_META, true ) );

		if ( '' === $alt ) {
			echo '<span class="tazeen-store-accessibility-kit-for-woocommerce-alt-missing">'
				. esc_html__( 'Missing', 'tazeen-store-accessibility-kit-for-woocommerce' )
				. '</span>';
			return;
		}

		echo esc_html( $alt );
	}

	/**
	 * Print the "All images / Missing alt text" dropdown above the media list.
	 *
	 * @param string $post_type Current list post type.
	 * @return void
	 */
	public function render_filter( $post_type ) {
		if ( 'attachment' !== $post_type ) {
			return;
		}

		$current = $this->is_missing_filter_requested() ? 'missing' : '';

		printf(
			'<label for="%1$s" class="screen-reader-text">%2$s</label>'
				. '<select name="%1$s" id="%1$s"><option value="">%3$s</option>'
				. '<option value="missing"%4$s>%5$s</option></select>',
			esc_attr( self::FILTER_VAR ),
			esc_html__( 'Filter by alt text', 'tazeen-store-accessibility-kit-for-woocommerce' ),
			esc_html__( 'Any alt text', 'tazeen-store-accessibility-kit-for-woocommerce' ),
			selected( $current, 'missing', false ),
			esc_html__( 'Missing alt text', 'tazeen-store-accessibility-kit-for-woocommerce' )
		);
	}

	/**
	 * Limit the Media Library list to images with empty or absent alt text
	 * when the filter is chosen.
	 *
	 * @param \WP_Query $query Query being prepared.
	 * @return void
	 */
	public function filter_query( $query ) {
		if ( ! is_admin() || ! $query->is_main_query() || ! $this->is_missing_filter_requested() ) {
			return;
		}

		global $pagenow;

		if ( 'upload.php' !== $pagenow ) {
			return;
		}

		$query->set( 'post_mime_type', 'image' );
		$query->set(
			'meta_query',
			array(
				'relation' => 'OR',
				array(
					'key'     => self::ALT_META,
					'compare' => 'NOT EXISTS',
				),
				array(
					'key'     => self::ALT_META,
					'value'   => '',
					'compare' => '=',
				),
			)
		);
	}

	/**
	 * Column width and "Missing" colour, on the Media Library screen only.
	 *
	 * @param string $hook_suffix Current admin page hook suffix.
	 * @return void
	 */
	public function enqueue_styles( $hook_suffix ) {
		if ( 'upload.php' !== $hook_suffix ) {
			return;
		}

		wp_add_inline_style(
			'common',
			'.fixed .column-' . self::COLUMN . '{width:18%;}'
			. '.tazeen-store-accessibility-kit-for-woocommerce-alt-missing{color:#b32d2e;font-weight:600;}'
		);
	}

	/**
	 * Whether the "Missing alt text" filter is selected in the current request.
	 *
	 * @return bool
	 */
	private function is_missing_filter_requested() {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only list filter, not a state change.
		if ( ! isset( $_GET[ self::FILTER_VAR ] ) ) {
			return false;
		}

		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- read-only list filter, not a state change.
		return 'missing' === sanitize_key( wp_unslash( $_GET[ self::FILTER_VAR ] ) );
	}
}
