/**
 * Scan tab controls (proposal §5.5 steps 1–4): scan one URL, or every key
 * store page in a row, at desktop or mobile width. Each page is scanned in an
 * invisible iframe (`utils/iframeScan.js`) and saved via AJAX.
 */
import { useEffect, useRef, useState } from '@wordpress/element';
import { Button, Notice, SelectControl, Spinner, TextControl } from '@wordpress/components';
import { __, sprintf } from '@wordpress/i18n';
import { ajaxRequest } from './utils/ajax';
import { isSameSite, startIframeScan } from './utils/iframeScan';

const SEVERITIES = [ 'critical', 'serious', 'moderate', 'minor' ];

/**
 * @param {Object}   props             Component props.
 * @param {Object}   props.settings    Localized `accessibilityComplianceKitForWooCommerceAdmin` data.
 * @param {Function} props.onScanSaved Called with a saved scan ID to show its results.
 * @return {JSX.Element}
 */
export default function ScanRunner( { settings, onScanSaved } ) {
	const storePages = settings.storePages || [];

	const [ url, setUrl ] = useState( settings.prefillUrl || settings.homeUrl || '' );
	const [ viewport, setViewport ] = useState( 'desktop' );
	const [ status, setStatus ] = useState( 'idle' );
	const [ message, setMessage ] = useState( '' );
	const [ progress, setProgress ] = useState( null );
	const [ batchResults, setBatchResults ] = useState( [] );

	const cancelRef = useRef( null );
	const mountedRef = useRef( true );

	useEffect(
		() => () => {
			mountedRef.current = false;

			if ( cancelRef.current ) {
				cancelRef.current();
			}
		},
		[]
	);

	/**
	 * Scan one page and save it. Resolves with the saved scan (id, url, summary).
	 *
	 * @param {string} pageUrl Page to scan.
	 * @return {Promise<Object>}
	 */
	const scanAndSave = async ( pageUrl ) => {
		const scan = startIframeScan( { url: pageUrl, settings, viewport } );
		cancelRef.current = scan.cancel;

		const violations = await scan.promise;
		cancelRef.current = null;

		return ajaxRequest( settings.ajaxUrl, 'accessibility_compliance_kit_for_woocommerce_run_scan', settings.nonces.runScan, {
			url: pageUrl,
			violations: JSON.stringify( violations ),
		} );
	};

	const startScan = async () => {
		setMessage( '' );
		setBatchResults( [] );

		if ( ! url || ! isSameSite( url, settings.homeUrl ) ) {
			setStatus( 'error' );
			setMessage( __( 'The scan URL must be on this site.', 'tazeen-store-accessibility-kit-for-woocommerce' ) );
			return;
		}

		setStatus( 'running' );

		try {
			const saved = await scanAndSave( url );

			if ( mountedRef.current ) {
				setStatus( 'success' );
				onScanSaved( saved.id );
			}
		} catch ( error ) {
			if ( mountedRef.current ) {
				setStatus( 'error' );
				setMessage( error.message );
			}
		}
	};

	const startBatch = async () => {
		setMessage( '' );
		setBatchResults( [] );
		setStatus( 'batch' );

		const results = [];

		for ( let index = 0; index < storePages.length; index++ ) {
			const page = storePages[ index ];

			if ( ! mountedRef.current ) {
				return;
			}

			setProgress( { current: index + 1, total: storePages.length, label: page.label } );

			try {
				const saved = await scanAndSave( page.url );
				results.push( { ...page, id: saved.id, summary: saved.summary || {} } );
			} catch ( error ) {
				results.push( { ...page, error: error.message } );
			}

			if ( mountedRef.current ) {
				setBatchResults( [ ...results ] );
			}
		}

		if ( mountedRef.current ) {
			setProgress( null );
			setStatus( 'batch-done' );
		}
	};

	const isRunning = 'running' === status || 'batch' === status;

	return (
		<div className="tazeen-store-accessibility-kit-for-woocommerce-scan-runner">
			<TextControl
				label={ __( 'Page URL to scan', 'tazeen-store-accessibility-kit-for-woocommerce' ) }
				help={ __( 'Must be a URL on this site.', 'tazeen-store-accessibility-kit-for-woocommerce' ) }
				value={ url }
				onChange={ setUrl }
				disabled={ isRunning }
			/>

			{ storePages.length > 0 && (
				<div className="tazeen-store-accessibility-kit-for-woocommerce-store-pages" role="group" aria-label={ __( 'Key store pages', 'tazeen-store-accessibility-kit-for-woocommerce' ) }>
					<span className="tazeen-store-accessibility-kit-for-woocommerce-store-pages-label">
						{ __( 'Key store pages:', 'tazeen-store-accessibility-kit-for-woocommerce' ) }
					</span>
					{ storePages.map( ( page ) => (
						<Button
							key={ page.url }
							variant="tertiary"
							size="compact"
							onClick={ () => setUrl( page.url ) }
							disabled={ isRunning }
							isPressed={ url === page.url }
						>
							{ page.label }
						</Button>
					) ) }
				</div>
			) }

			<SelectControl
				label={ __( 'Screen size', 'tazeen-store-accessibility-kit-for-woocommerce' ) }
				help={ __( 'Mobile scans lay the page out at phone width (390px), so menus, filters and sticky bars that only appear on phones are checked too.', 'tazeen-store-accessibility-kit-for-woocommerce' ) }
				value={ viewport }
				options={ [
					{ value: 'desktop', label: __( 'Desktop (1280px)', 'tazeen-store-accessibility-kit-for-woocommerce' ) },
					{ value: 'mobile', label: __( 'Mobile (390px)', 'tazeen-store-accessibility-kit-for-woocommerce' ) },
				] }
				onChange={ setViewport }
				disabled={ isRunning }
				__nextHasNoMarginBottom
			/>

			<div className="tazeen-store-accessibility-kit-for-woocommerce-scan-actions">
				<Button variant="primary" onClick={ startScan } disabled={ isRunning || ! url } isBusy={ 'running' === status }>
					{ 'running' === status
						? __( 'Scanning…', 'tazeen-store-accessibility-kit-for-woocommerce' )
						: __( 'Scan this page', 'tazeen-store-accessibility-kit-for-woocommerce' ) }
				</Button>
				{ storePages.length > 1 && (
					<Button variant="secondary" onClick={ startBatch } disabled={ isRunning } isBusy={ 'batch' === status }>
						{ sprintf(
							/* translators: %d: number of key store pages. */
							__( 'Scan all %d key store pages', 'tazeen-store-accessibility-kit-for-woocommerce' ),
							storePages.length
						) }
					</Button>
				) }
				{ isRunning && <Spinner /> }
			</div>

			{ storePages.length > 1 && (
				<p className="description">
					{ __( 'Tip: add a product to your cart first, so the cart and checkout pages show their full forms when they are scanned.', 'tazeen-store-accessibility-kit-for-woocommerce' ) }
				</p>
			) }

			{ progress && (
				<p className="tazeen-store-accessibility-kit-for-woocommerce-batch-progress" role="status">
					{ sprintf(
						/* translators: 1: current page number, 2: total pages, 3: page name such as "Cart". */
						__( 'Scanning page %1$d of %2$d: %3$s…', 'tazeen-store-accessibility-kit-for-woocommerce' ),
						progress.current,
						progress.total,
						progress.label
					) }
				</p>
			) }

			{ 'error' === status && message && (
				<Notice status="error" isDismissible={ false }>
					{ message }
				</Notice>
			) }
			{ 'success' === status && (
				<Notice status="success" isDismissible={ false }>
					{ __( 'Scan complete. Detected issues are shown below.', 'tazeen-store-accessibility-kit-for-woocommerce' ) }
				</Notice>
			) }

			{ batchResults.length > 0 && (
				<table className="tazeen-store-accessibility-kit-for-woocommerce-batch-table widefat striped">
					<caption>
						{ 'batch-done' === status
							? __( 'Store scan complete. Choose a page to see its detected issues.', 'tazeen-store-accessibility-kit-for-woocommerce' )
							: __( 'Store scan in progress', 'tazeen-store-accessibility-kit-for-woocommerce' ) }
					</caption>
					<thead>
						<tr>
							<th scope="col">{ __( 'Page', 'tazeen-store-accessibility-kit-for-woocommerce' ) }</th>
							{ SEVERITIES.map( ( severity ) => (
								<th scope="col" key={ severity }>
									{ ( settings.severityLabels && settings.severityLabels[ severity ] ) || severity }
								</th>
							) ) }
							<th scope="col">
								<span className="screen-reader-text">{ __( 'Actions', 'tazeen-store-accessibility-kit-for-woocommerce' ) }</span>
							</th>
						</tr>
					</thead>
					<tbody>
						{ batchResults.map( ( result ) => (
							<tr key={ result.url }>
								<th scope="row">{ result.label }</th>
								{ result.error ? (
									<td colSpan={ 4 }>{ result.error }</td>
								) : (
									SEVERITIES.map( ( severity ) => (
										<td key={ severity }>{ result.summary[ severity ] || 0 }</td>
									) )
								) }
								<td>
									{ ! result.error && (
										<Button variant="link" onClick={ () => onScanSaved( result.id ) }>
											{ sprintf(
												/* translators: %s: page name such as "Cart". */
												__( 'View issues on %s', 'tazeen-store-accessibility-kit-for-woocommerce' ),
												result.label
											) }
										</Button>
									) }
								</td>
							</tr>
						) ) }
					</tbody>
				</table>
			) }
		</div>
	);
}
