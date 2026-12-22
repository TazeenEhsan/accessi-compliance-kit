/**
 * Shared front-end auto-fix bundle for IconButtonAriaFix, EmptyLinkAnchorFix,
 * SkipLinkFix, PositiveTabindexFix, NewTabWarningFix, FormFieldLabelsFix and
 * ReducedMotionFix (docs/frontend.md §4.4, §4.6).
 * Dependency-free, a few KB, enqueued only when one of those fixes is enabled.
 * Repairs real markup — never hides anything (proposal §4.3).
 */

const ICON_BUTTON_SELECTORS = [
	{ selector: 'a.cart-contents, .site-header-cart a, a[href*="cart"].icon, .cart-icon a', labelKey: 'cart' },
	{ selector: '.search-toggle, button.search-icon, a.search-icon, .site-search .icon-search', labelKey: 'search' },
	{ selector: '.add_to_wishlist, .yith-wcwl-add-to-wishlist a, .wishlist-icon', labelKey: 'wishlist' },
];

/**
 * Whether an element already exposes an accessible name.
 *
 * @param {Element} el Element to check.
 * @return {boolean}
 */
function hasAccessibleName( el ) {
	if ( el.getAttribute( 'aria-label' ) || el.getAttribute( 'aria-labelledby' ) ) {
		return true;
	}

	if ( el.textContent && el.textContent.trim().length > 0 ) {
		return true;
	}

	if ( el.title && el.title.trim().length > 0 ) {
		return true;
	}

	const img = el.querySelector( 'img[alt]' );

	return !! ( img && img.getAttribute( 'alt' ) && img.getAttribute( 'alt' ).trim().length > 0 );
}

/**
 * Add `aria-label` to recognized icon-only cart/search/wishlist controls
 * that currently have no accessible name.
 *
 * @param {Object} labels Translated labels keyed by `cart`/`search`/`wishlist`.
 */
function fixIconButtons( labels ) {
	ICON_BUTTON_SELECTORS.forEach( ( { selector, labelKey } ) => {
		const label = labels && labels[ labelKey ];

		if ( ! label ) {
			return;
		}

		document.querySelectorAll( selector ).forEach( ( el ) => {
			if ( ! hasAccessibleName( el ) ) {
				el.setAttribute( 'aria-label', label );
			}
		} );
	} );
}

const QUANTITY_CONTROL_SELECTOR = [
	'.quantity button',
	'.quantity a[href]',
	'.quantity input[type="button"]',
	'.quantity [role="button"]',
	'button.plus',
	'button.minus',
].join( ', ' );

const BARE_SYMBOL = /^[+\-\u2212\u2013]?$/;

/**
 * Label one quantity stepper if its name is missing or a bare "+"/"−" symbol.
 *
 * @param {Element} el     Candidate control.
 * @param {Object}  labels Translated labels keyed by `increase`/`decrease`.
 */
function labelQuantityButton( el, labels ) {
	if ( el.getAttribute( 'aria-label' ) || el.getAttribute( 'aria-labelledby' ) ) {
		return;
	}

	const text = ( el.textContent || el.value || '' ).trim();

	if ( ! BARE_SYMBOL.test( text ) ) {
		return;
	}

	const classes = ( el.getAttribute( 'class' ) || '' ).toLowerCase();

	if ( '+' === text || /\b(plus|increase|increment)\b/.test( classes ) ) {
		el.setAttribute( 'aria-label', labels.increase );
	} else if ( ( text && '+' !== text ) || /\b(minus|decrease|decrement)\b/.test( classes ) ) {
		el.setAttribute( 'aria-label', labels.decrease );
	}
}

/**
 * Name the "+" / "−" quantity steppers many WooCommerce themes add around
 * the quantity field, including steppers a theme script adds after load.
 * Only controls with no name, or a bare "+"/"−" symbol as their name, are
 * labelled.
 *
 * @param {Object} labels Translated labels keyed by `increase`/`decrease`.
 */
function fixQuantityButtons( labels ) {
	if ( ! labels || ! labels.increase || ! labels.decrease ) {
		return;
	}

	const apply = ( root ) => eachMatch( root, QUANTITY_CONTROL_SELECTOR, ( el ) => labelQuantityButton( el, labels ) );

	apply( document.body );
	onAddedElements( apply );
}

/**
 * Add an `aria-label` to empty link anchors that a server-side filter
 * couldn't reach, falling back to an image's alt text when present.
 *
 * @param {string} fallbackText Generic fallback label.
 */
function fixEmptyAnchors( fallbackText ) {
	document.querySelectorAll( 'a[href]' ).forEach( ( anchor ) => {
		if ( hasAccessibleName( anchor ) ) {
			return;
		}

		const img = anchor.querySelector( 'img' );
		const altText = img && img.getAttribute( 'alt' );
		const label = ( altText && altText.trim() ) || fallbackText;

		if ( label ) {
			anchor.setAttribute( 'aria-label', label );
		}
	} );
}

const MAIN_SELECTORS = '#main, #content, #primary, main, [role="main"]';

/**
 * Whether the page already exposes a skip link of its own: an in-page
 * "skip ..." anchor among the first few links of the document.
 *
 * @param {Element} ownLink Our own (hidden) skip link, ignored here.
 * @return {boolean}
 */
function themeHasSkipLink( ownLink ) {
	const links = Array.from( document.querySelectorAll( 'a[href^="#"]' ) )
		.filter( ( a ) => a !== ownLink )
		.slice( 0, 5 );

	return links.some( ( a ) => {
		const target = a.getAttribute( 'href' );
		const text = ( a.textContent || '' ).toLowerCase();

		return target.length > 1 && /\bskip\b/.test( text );
	} );
}

/**
 * Reveal the server-rendered skip link only when a main landmark exists and
 * the theme has no skip link of its own; otherwise remove it. The target is
 * made programmatically focusable so focus actually moves there.
 *
 * @param {string} linkId ID of the server-rendered link.
 */
function setupSkipLink( linkId ) {
	const link = document.getElementById( linkId );

	if ( ! link ) {
		return;
	}

	const target = document.querySelector( MAIN_SELECTORS );

	if ( ! target || themeHasSkipLink( link ) ) {
		link.remove();
		return;
	}

	if ( ! target.id ) {
		target.id = linkId + '-target';
	}

	if ( ! target.hasAttribute( 'tabindex' ) ) {
		target.setAttribute( 'tabindex', '-1' );
	}

	link.setAttribute( 'href', '#' + target.id );
	link.hidden = false;
}

/**
 * Reset a single element's positive tabindex to 0, remembering the original.
 *
 * @param {Element} el Element to check.
 */
function resetTabindex( el ) {
	const value = parseInt( el.getAttribute( 'tabindex' ), 10 );

	if ( value > 0 ) {
		el.setAttribute( 'data-tsakw-original-tabindex', String( value ) );
		el.setAttribute( 'tabindex', '0' );
	}
}

/**
 * Reset positive tabindex values now and on later DOM changes (menus, quick
 * views and other scripts often add them after load).
 */
function fixPositiveTabindex() {
	const scan = ( root ) => {
		if ( root.nodeType !== 1 ) {
			return;
		}

		resetTabindex( root );
		root.querySelectorAll( '[tabindex]' ).forEach( resetTabindex );
	};

	scan( document.documentElement );

	if ( 'function' !== typeof window.MutationObserver ) {
		return;
	}

	new window.MutationObserver( ( mutations ) => {
		mutations.forEach( ( mutation ) => {
			if ( 'attributes' === mutation.type ) {
				resetTabindex( mutation.target );
			} else {
				mutation.addedNodes.forEach( scan );
			}
		} );
	} ).observe( document.documentElement, {
		subtree: true,
		childList: true,
		attributes: true,
		attributeFilter: [ 'tabindex' ],
	} );
}

/**
 * Call `callback` with every element node added to the page after load
 * (mini carts, quick views, sliders and infinite scroll add markup late).
 *
 * @param {Function} callback Receives each added element.
 */
function onAddedElements( callback ) {
	if ( 'function' !== typeof window.MutationObserver ) {
		return;
	}

	new window.MutationObserver( ( mutations ) => {
		mutations.forEach( ( mutation ) => {
			mutation.addedNodes.forEach( ( node ) => {
				if ( 1 === node.nodeType ) {
					callback( node );
				}
			} );
		} );
	} ).observe( document.body, { subtree: true, childList: true } );
}

/**
 * Run `fn` on every element matching `selector` inside `root`, `root` included.
 *
 * @param {Element}  root     Root element.
 * @param {string}   selector CSS selector.
 * @param {Function} fn       Callback.
 */
function eachMatch( root, selector, fn ) {
	if ( root.matches && root.matches( selector ) ) {
		fn( root );
	}

	root.querySelectorAll( selector ).forEach( fn );
}

const SR_ONLY_CSS = 'position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important;';

/**
 * Append a hidden "(opens in a new tab)" warning to a link that opens a new
 * window, unless it already says so. Links with no name at all are left to
 * the "Empty link names" fix, so the warning never becomes a link's only name.
 *
 * @param {Element} link Anchor element.
 * @param {string}  text Translated warning text.
 */
function warnNewTab( link, text ) {
	if ( '_blank' !== ( link.getAttribute( 'target' ) || '' ).toLowerCase() || link.hasAttribute( 'data-tsakw-new-tab' ) ) {
		return;
	}

	if ( ! hasAccessibleName( link ) || link.getAttribute( 'aria-labelledby' ) ) {
		return;
	}

	link.setAttribute( 'data-tsakw-new-tab', '1' );

	const ariaLabel = link.getAttribute( 'aria-label' );
	const currentName = ( ariaLabel || link.textContent || '' ).toLowerCase();

	if ( currentName.indexOf( text.toLowerCase() ) !== -1 || /new (tab|window)/.test( currentName ) ) {
		return;
	}

	if ( ariaLabel ) {
		link.setAttribute( 'aria-label', ariaLabel + ' ' + text );
		return;
	}

	const span = document.createElement( 'span' );
	span.className = 'tazeen-store-accessibility-kit-for-woocommerce-new-tab-warning';
	span.style.cssText = SR_ONLY_CSS;
	span.textContent = ' ' + text;
	link.appendChild( span );
}

/**
 * @param {string} text Translated warning text.
 */
function fixNewTabLinks( text ) {
	if ( ! text ) {
		return;
	}

	const apply = ( root ) => eachMatch( root, 'a[href][target]', ( link ) => warnNewTab( link, text ) );

	apply( document.body );
	onAddedElements( apply );
}

const FORM_FIELD_SELECTOR = 'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="reset"]):not([type="image"]), select, textarea';

/**
 * Whether a form field already has an accessible name.
 *
 * @param {Element} field Form control.
 * @return {boolean}
 */
function fieldHasName( field ) {
	const ariaLabel = field.getAttribute( 'aria-label' );

	if ( ( ariaLabel && ariaLabel.trim() ) || field.getAttribute( 'aria-labelledby' ) ) {
		return true;
	}

	if ( field.labels && Array.from( field.labels ).some( ( label ) => ( label.textContent || '' ).trim() ) ) {
		return true;
	}

	return !! ( field.title && field.title.trim() );
}

/**
 * Give an unlabelled field a name from its placeholder, or "Search" for an
 * unlabelled search box with no placeholder.
 *
 * @param {Element} field       Form control.
 * @param {string}  searchLabel Translated fallback for search fields.
 */
function labelField( field, searchLabel ) {
	if ( fieldHasName( field ) ) {
		return;
	}

	const placeholder = ( field.getAttribute( 'placeholder' ) || '' ).trim();
	const isSearch =
		'search' === field.type ||
		's' === field.name ||
		'searchbox' === field.getAttribute( 'role' ) ||
		!! field.closest( 'form[role="search"], .search-form, .woocommerce-product-search' );
	const label = placeholder || ( isSearch ? searchLabel : '' );

	if ( label ) {
		field.setAttribute( 'aria-label', label );
	}
}

/**
 * @param {string} searchLabel Translated fallback for search fields.
 */
function fixFormFieldLabels( searchLabel ) {
	const apply = ( root ) => eachMatch( root, FORM_FIELD_SELECTOR, ( field ) => labelField( field, searchLabel ) );

	apply( document.body );
	onAddedElements( apply );
}

/**
 * For visitors who prefer reduced motion, stop autoplaying videos before
 * they start and show their controls so they can be played on request.
 */
function pauseAutoplayVideos() {
	const query = window.matchMedia && window.matchMedia( '(prefers-reduced-motion: reduce)' );

	if ( ! query || ! query.matches ) {
		return;
	}

	const stop = ( video ) => {
		video.autoplay = false;
		video.removeAttribute( 'autoplay' );
		video.pause();
		video.controls = true;
	};
	const apply = ( root ) => eachMatch( root, 'video[autoplay]', stop );

	apply( document.body );
	onAddedElements( apply );
}

function run() {
	const iconButtonAria = window.accessibilityComplianceKitForWooCommerceIconButtonAria;
	const emptyLinkAnchor = window.accessibilityComplianceKitForWooCommerceEmptyLinkAnchor;

	if ( iconButtonAria && iconButtonAria.enabled ) {
		fixIconButtons( iconButtonAria.labels );
		fixQuantityButtons( iconButtonAria.labels );
	}

	if ( emptyLinkAnchor && emptyLinkAnchor.enabled ) {
		fixEmptyAnchors( emptyLinkAnchor.fallbackText );
	}

	const skipLink = window.accessibilityComplianceKitForWooCommerceSkipLink;
	const positiveTabindex = window.accessibilityComplianceKitForWooCommercePositiveTabindex;

	if ( skipLink && skipLink.enabled ) {
		setupSkipLink( skipLink.linkId );
	}

	if ( positiveTabindex && positiveTabindex.enabled ) {
		fixPositiveTabindex();
	}

	const newTabWarning = window.accessibilityComplianceKitForWooCommerceNewTabWarning;
	const formFieldLabels = window.accessibilityComplianceKitForWooCommerceFormFieldLabels;
	const reducedMotion = window.accessibilityComplianceKitForWooCommerceReducedMotion;

	// Runs after the empty-link fix so links it named also get the warning.
	if ( newTabWarning && newTabWarning.enabled ) {
		fixNewTabLinks( newTabWarning.text );
	}

	if ( formFieldLabels && formFieldLabels.enabled ) {
		fixFormFieldLabels( formFieldLabels.searchLabel );
	}

	if ( reducedMotion && reducedMotion.enabled ) {
		pauseAutoplayVideos();
	}
}

if ( 'loading' === document.readyState ) {
	document.addEventListener( 'DOMContentLoaded', run );
} else {
	run();
}
