/**
 * Contrast tab: checks two colors against the WCAG 2.1 contrast thresholds
 * (1.4.3, 1.4.6, 1.4.11) and suggests the closest text color that passes AA.
 * Runs entirely in the browser; nothing is saved or sent anywhere.
 */
import { useState } from '@wordpress/element';
import { Button, Card, CardBody, CardHeader, TextControl } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';

const AA_NORMAL = 4.5;

/**
 * Parse `#rgb` / `#rrggbb` (the `#` is optional) into [r, g, b] or null.
 *
 * @param {string} value Hex color.
 * @return {number[]|null}
 */
export function parseHex( value ) {
	let hex = ( value || '' ).trim().replace( /^#/, '' );

	if ( /^[0-9a-f]{3}$/i.test( hex ) ) {
		hex = hex
			.split( '' )
			.map( ( char ) => char + char )
			.join( '' );
	}

	if ( ! /^[0-9a-f]{6}$/i.test( hex ) ) {
		return null;
	}

	return [ 0, 2, 4 ].map( ( start ) => parseInt( hex.slice( start, start + 2 ), 16 ) );
}

/**
 * @param {number[]} rgb [r, g, b], 0–255.
 * @return {string} `#rrggbb`.
 */
function toHex( rgb ) {
	return '#' + rgb.map( ( channel ) => Math.round( channel ).toString( 16 ).padStart( 2, '0' ) ).join( '' );
}

/**
 * WCAG relative luminance.
 *
 * @param {number[]} rgb [r, g, b], 0–255.
 * @return {number}
 */
function luminance( rgb ) {
	const [ r, g, b ] = rgb.map( ( channel ) => {
		const c = channel / 255;
		return c <= 0.03928 ? c / 12.92 : Math.pow( ( c + 0.055 ) / 1.055, 2.4 );
	} );

	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * WCAG contrast ratio between two colors (1–21).
 *
 * @param {number[]} a [r, g, b].
 * @param {number[]} b [r, g, b].
 * @return {number}
 */
export function contrastRatio( a, b ) {
	const la = luminance( a );
	const lb = luminance( b );

	return ( Math.max( la, lb ) + 0.05 ) / ( Math.min( la, lb ) + 0.05 );
}

/**
 * The text color closest to `text` (mixed toward black or white, whichever
 * needs the smaller change) that reaches `target` contrast on `background`.
 *
 * @param {number[]} text       [r, g, b].
 * @param {number[]} background [r, g, b].
 * @param {number}   target     Contrast ratio to reach.
 * @return {number[]|null}
 */
export function suggestTextColor( text, background, target = AA_NORMAL ) {
	let best = null;

	[ [ 0, 0, 0 ], [ 255, 255, 255 ] ].forEach( ( end ) => {
		for ( let step = 1; step <= 100; step++ ) {
			const amount = step / 100;
			const mixed = text.map( ( channel, i ) => Math.round( channel + ( end[ i ] - channel ) * amount ) );

			if ( contrastRatio( mixed, background ) >= target ) {
				if ( ! best || amount < best.amount ) {
					best = { amount, color: mixed };
				}
				return;
			}
		}
	} );

	return best ? best.color : null;
}

/**
 * One color field: native picker plus a hex text box.
 *
 * @param {Object}   props          Component props.
 * @param {string}   props.label    Field label.
 * @param {string}   props.value    Hex value.
 * @param {Function} props.onChange Change handler.
 * @param {string}   props.id       Base ID.
 * @return {JSX.Element}
 */
function ColorField( { label, value, onChange, id } ) {
	const parsed = parseHex( value );

	return (
		<div className="tazeen-store-accessibility-kit-for-woocommerce-color-field">
			<TextControl
				label={ label }
				value={ value }
				onChange={ onChange }
				help={ parsed ? '' : __( 'Enter a hex color, for example #1d2327.', 'tazeen-store-accessibility-kit-for-woocommerce' ) }
				__nextHasNoMarginBottom
			/>
			<input
				type="color"
				id={ id }
				aria-label={ sprintf(
					/* translators: %s: field label such as "Text color". */
					__( '%s picker', 'tazeen-store-accessibility-kit-for-woocommerce' ),
					label
				) }
				value={ parsed ? toHex( parsed ) : '#000000' }
				onChange={ ( event ) => onChange( event.target.value ) }
			/>
		</div>
	);
}

/**
 * @return {JSX.Element}
 */
export default function ContrastChecker() {
	const [ foreground, setForeground ] = useState( '#767676' );
	const [ background, setBackground ] = useState( '#ffffff' );

	const fg = parseHex( foreground );
	const bg = parseHex( background );
	const ratio = fg && bg ? contrastRatio( fg, bg ) : null;

	const checks = [
		{ label: __( 'Normal text, AA (WCAG 1.4.3)', 'tazeen-store-accessibility-kit-for-woocommerce' ), min: 4.5 },
		{ label: __( 'Large text, AA (WCAG 1.4.3)', 'tazeen-store-accessibility-kit-for-woocommerce' ), min: 3 },
		{ label: __( 'Buttons, icons and form borders (WCAG 1.4.11)', 'tazeen-store-accessibility-kit-for-woocommerce' ), min: 3 },
		{ label: __( 'Normal text, AAA (WCAG 1.4.6)', 'tazeen-store-accessibility-kit-for-woocommerce' ), min: 7 },
		{ label: __( 'Large text, AAA (WCAG 1.4.6)', 'tazeen-store-accessibility-kit-for-woocommerce' ), min: 4.5 },
	];

	const suggestion = ratio !== null && ratio < AA_NORMAL ? suggestTextColor( fg, bg ) : null;

	return (
		<div className="tazeen-store-accessibility-kit-for-woocommerce-contrast">
			<Card>
				<CardHeader>
					<h2>{ __( 'Color contrast checker', 'tazeen-store-accessibility-kit-for-woocommerce' ) }</h2>
				</CardHeader>
				<CardBody>
					<p>
						{ __( 'Check your brand colors, price and sale badge colors, and button colors before you change your theme. Low contrast is the most common issue the scanner finds on store pages. Large text means at least 24px, or 18.66px bold.', 'tazeen-store-accessibility-kit-for-woocommerce' ) }
					</p>
					<div className="tazeen-store-accessibility-kit-for-woocommerce-contrast-fields">
						<ColorField
							id="tazeen-store-accessibility-kit-for-woocommerce-contrast-fg"
							label={ __( 'Text color', 'tazeen-store-accessibility-kit-for-woocommerce' ) }
							value={ foreground }
							onChange={ setForeground }
						/>
						<ColorField
							id="tazeen-store-accessibility-kit-for-woocommerce-contrast-bg"
							label={ __( 'Background color', 'tazeen-store-accessibility-kit-for-woocommerce' ) }
							value={ background }
							onChange={ setBackground }
						/>
						<Button
							variant="secondary"
							onClick={ () => {
								setForeground( background );
								setBackground( foreground );
							} }
						>
							{ __( 'Swap colors', 'tazeen-store-accessibility-kit-for-woocommerce' ) }
						</Button>
					</div>

					{ ratio !== null && (
						<>
							<p className="tazeen-store-accessibility-kit-for-woocommerce-contrast-ratio" role="status">
								{ sprintf(
									/* translators: %s: contrast ratio such as "4.54". */
									__( 'Contrast ratio: %s:1', 'tazeen-store-accessibility-kit-for-woocommerce' ),
									( Math.floor( ratio * 100 ) / 100 ).toFixed( 2 )
								) }
							</p>

							<div
								className="tazeen-store-accessibility-kit-for-woocommerce-contrast-preview"
								style={ { color: toHex( fg ), backgroundColor: toHex( bg ), borderColor: toHex( fg ) } }
							>
								<p style={ { fontSize: '16px', margin: 0 } }>
									{ __( 'Normal text: Organic cotton T-shirt — $24.00', 'tazeen-store-accessibility-kit-for-woocommerce' ) }
								</p>
								<p style={ { fontSize: '24px', margin: '8px 0 0' } }>
									{ __( 'Large text: Summer sale', 'tazeen-store-accessibility-kit-for-woocommerce' ) }
								</p>
							</div>

							<ul className="tazeen-store-accessibility-kit-for-woocommerce-contrast-checks">
								{ checks.map( ( check ) => {
									const passes = ratio >= check.min;

									return (
										<li key={ check.label } className={ passes ? 'is-pass' : 'is-fail' }>
											<strong>
												{ passes
													? __( 'Pass', 'tazeen-store-accessibility-kit-for-woocommerce' )
													: __( 'Fail', 'tazeen-store-accessibility-kit-for-woocommerce' ) }
											</strong>{ ' ' }
											{ sprintf(
												/* translators: 1: check name, 2: minimum ratio such as "4.5". */
												__( '%1$s — needs %2$s:1', 'tazeen-store-accessibility-kit-for-woocommerce' ),
												check.label,
												String( check.min )
											) }
										</li>
									);
								} ) }
							</ul>

							{ suggestion && (
								<div className="tazeen-store-accessibility-kit-for-woocommerce-contrast-suggestion">
									<span
										className="tazeen-store-accessibility-kit-for-woocommerce-swatch"
										style={ { backgroundColor: toHex( suggestion ) } }
										aria-hidden="true"
									/>
									<span>
										{ sprintf(
											/* translators: 1: suggested hex color, 2: contrast ratio. */
											__( 'Closest text color that passes AA: %1$s (%2$s:1)', 'tazeen-store-accessibility-kit-for-woocommerce' ),
											toHex( suggestion ),
											( Math.floor( contrastRatio( suggestion, bg ) * 100 ) / 100 ).toFixed( 2 )
										) }
									</span>
									<Button variant="secondary" onClick={ () => setForeground( toHex( suggestion ) ) }>
										{ __( 'Use this color', 'tazeen-store-accessibility-kit-for-woocommerce' ) }
									</Button>
								</div>
							) }
						</>
					) }
				</CardBody>
			</Card>
		</div>
	);
}
