/**
 * Runs one page scan in an invisible iframe (proposal §5.5 steps 2–4): loads
 * the target URL with the scan flag, waits for the scanner bundle's
 * token-gated `postMessage`, and resolves with the raw violations.
 */
import { __ } from '@wordpress/i18n';

const SCAN_TIMEOUT_MS = 60000;

/**
 * Iframe sizes for each scan viewport. The page inside the iframe lays out
 * (and applies its media queries) at this width.
 */
export const VIEWPORTS = {
	desktop: { width: 1280, height: 900 },
	mobile: { width: 390, height: 844 },
};

/**
 * Whether `url` resolves to the same host as `homeUrl`.
 *
 * @param {string} url     Candidate URL.
 * @param {string} homeUrl Site home URL.
 * @return {boolean}
 */
export function isSameSite( url, homeUrl ) {
	try {
		return new URL( url, homeUrl ).host.toLowerCase() === new URL( homeUrl ).host.toLowerCase();
	} catch ( error ) {
		return false;
	}
}

/**
 * Append the scan query flag to a URL, preserving any existing query string.
 *
 * @param {string} url      Target URL.
 * @param {string} queryVar Query variable name for the scan flag.
 * @return {string}
 */
function withScanFlag( url, queryVar ) {
	try {
		const parsed = new URL( url );
		parsed.searchParams.set( queryVar, '1' );
		return parsed.toString();
	} catch ( error ) {
		return url;
	}
}

/**
 * Start a scan of `url`.
 *
 * @param {Object} options          Options.
 * @param {string} options.url      Same-site page URL.
 * @param {Object} options.settings Localized admin data (scannerToken, scanQueryVar).
 * @param {string} options.viewport `desktop` or `mobile`.
 * @return {{promise: Promise<Array>, cancel: Function}} Resolves with the raw violations.
 */
export function startIframeScan( { url, settings, viewport = 'desktop' } ) {
	let iframe = null;
	let timeoutId = null;
	let listener = null;
	let rejectScan = () => {};

	const cleanup = () => {
		if ( timeoutId ) {
			window.clearTimeout( timeoutId );
			timeoutId = null;
		}

		if ( listener ) {
			window.removeEventListener( 'message', listener );
			listener = null;
		}

		if ( iframe ) {
			iframe.remove();
			iframe = null;
		}
	};

	const promise = new Promise( ( resolve, reject ) => {
		rejectScan = reject;

		listener = ( event ) => {
			if ( event.origin !== window.location.origin ) {
				return;
			}

			const data = event.data;

			if ( ! data || 'tazeen-store-accessibility-kit-for-woocommerce-scanner' !== data.source || data.token !== settings.scannerToken ) {
				return;
			}

			cleanup();

			if ( 'error' === data.status ) {
				reject( new Error( data.message || __( 'The scan could not be completed.', 'tazeen-store-accessibility-kit-for-woocommerce' ) ) );
				return;
			}

			resolve( data.violations || [] );
		};

		window.addEventListener( 'message', listener );

		const size = VIEWPORTS[ viewport ] || VIEWPORTS.desktop;

		iframe = document.createElement( 'iframe' );
		iframe.setAttribute( 'aria-hidden', 'true' );
		iframe.setAttribute( 'tabindex', '-1' );
		iframe.setAttribute( 'title', '' );
		// Laid out at full size so the page's own responsive layout applies, but
		// invisible, non-interactive and behind the admin screen.
		iframe.style.cssText = [
			'position:fixed',
			'top:0',
			'left:0',
			`width:${ size.width }px`,
			`height:${ size.height }px`,
			'border:0',
			'opacity:0',
			'pointer-events:none',
			'z-index:-1',
		].join( ';' );
		iframe.addEventListener( 'error', () => {
			cleanup();
			reject( new Error( __( 'The page could not be loaded for scanning.', 'tazeen-store-accessibility-kit-for-woocommerce' ) ) );
		} );
		iframe.src = withScanFlag( url, settings.scanQueryVar || 'accessibility_compliance_kit_for_woocommerce_scan' );

		document.body.appendChild( iframe );

		timeoutId = window.setTimeout( () => {
			cleanup();
			reject( new Error( __( 'The scan timed out. Please try again.', 'tazeen-store-accessibility-kit-for-woocommerce' ) ) );
		}, SCAN_TIMEOUT_MS );
	} );

	const cancel = () => {
		cleanup();
		rejectScan( new Error( 'cancelled' ) );
	};

	return { promise, cancel };
}
