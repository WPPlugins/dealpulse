/*CSS*/
import './public.scss';

function pad( n ) {
	return String( n ).padStart( 2, '0' );
}

/**
 * Current time for countdowns.
 *
 * `data-end-ts` is an absolute Unix epoch (UTC), so it is compared with the browser
 * clock directly. No server "now" is baked into the page: a full-page-cached HTML
 * snapshot would otherwise freeze the clock offset and break every timer.
 *
 * @return {number} Milliseconds since epoch.
 */
function getNowMs() {
	return Date.now();
}

function parseEndTimestamp( el ) {
	const endTsAttr = el.getAttribute( 'data-end-ts' );
	if ( ! endTsAttr ) {
		return NaN;
	}

	const ts = parseInt( endTsAttr, 10 );
	if ( Number.isNaN( ts ) || ts <= 0 ) {
		return NaN;
	}

	return ts * 1000;
}

function buildTimerSegments( totalSeconds, labels, behavior ) {
	const hideDays = behavior.hideDays && totalSeconds < 86400;
	const hideHours = behavior.hideHours && totalSeconds < 3600;

	const days = Math.floor( totalSeconds / 86400 );
	const hours = Math.floor( ( totalSeconds % 86400 ) / 3600 );
	const minutes = Math.floor( ( totalSeconds % 3600 ) / 60 );
	const seconds = totalSeconds % 60;

	const segments = [];
	if ( ! hideDays ) {
		segments.push( {
			key: 'days',
			value: pad( days ),
			label: labels.days,
		} );
	}
	if ( ! hideHours ) {
		segments.push( {
			key: 'hours',
			value: pad( hours ),
			label: labels.hours,
		} );
	}
	segments.push(
		{ key: 'minutes', value: pad( minutes ), label: labels.minutes },
		{ key: 'seconds', value: pad( seconds ), label: labels.seconds }
	);

	return segments;
}

function getCircleUnitProgress( key, rawValue ) {
	const value = parseInt( String( rawValue ), 10 );
	if ( Number.isNaN( value ) || value < 0 ) {
		return 0;
	}

	const maxByKey = {
		days: 30,
		hours: 24,
		minutes: 60,
		seconds: 60,
	};
	const max = maxByKey[ key ] || 60;

	return Math.min( 100, ( value / max ) * 100 );
}

function updateCircleProgress( clockEl, segments ) {
	if ( ! clockEl || clockEl.getAttribute( 'data-skin' ) !== 'circle' ) {
		return;
	}

	segments.forEach( ( segment ) => {
		const unit = clockEl.querySelector(
			`.wpext-dealpulse-timer__unit[data-unit="${ segment.key }"]`
		);
		if ( ! unit ) {
			return;
		}

		unit.style.setProperty(
			'--wpext-dealpulse-timer-unit-progress',
			String( getCircleUnitProgress( segment.key, segment.value ) )
		);
	} );
}

function createTimerUnit( segment, skin ) {
	const unit = document.createElement( 'span' );
	unit.className = 'wpext-dealpulse-timer__unit';
	unit.setAttribute( 'data-unit', segment.key );

	if ( skin === 'circle' ) {
		unit.style.setProperty(
			'--wpext-dealpulse-timer-unit-progress',
			String( getCircleUnitProgress( segment.key, segment.value ) )
		);
	}

	const value = document.createElement( 'span' );
	value.className = 'wpext-dealpulse-timer__value';
	value.textContent = segment.value;
	unit.appendChild( value );

	const label = document.createElement( 'span' );
	label.className = 'wpext-dealpulse-timer__label';
	label.textContent = segment.label;
	unit.appendChild( label );

	return unit;
}

function renderTimerUnits( unitsContainer, segments, clockEl ) {
	const skin = clockEl?.getAttribute( 'data-skin' ) || '';
	const existingUnits = unitsContainer.querySelectorAll(
		'.wpext-dealpulse-timer__unit'
	);

	if ( existingUnits.length === segments.length ) {
		segments.forEach( ( segment, index ) => {
			const unit = existingUnits[ index ];
			const valueEl = unit.querySelector(
				'.wpext-dealpulse-timer__value'
			);
			if ( valueEl ) {
				valueEl.textContent = segment.value;
			}
			unit.setAttribute( 'data-unit', segment.key );
			const labelEl = unit.querySelector(
				'.wpext-dealpulse-timer__label'
			);
			if ( labelEl ) {
				labelEl.textContent = segment.label;
			}
			if ( skin === 'circle' ) {
				unit.style.setProperty(
					'--wpext-dealpulse-timer-unit-progress',
					String(
						getCircleUnitProgress( segment.key, segment.value )
					)
				);
			}
		} );
		updateCircleProgress( clockEl, segments );
		return;
	}

	unitsContainer.textContent = '';

	segments.forEach( ( segment ) => {
		unitsContainer.appendChild( createTimerUnit( segment, skin ) );
	} );

	updateCircleProgress( clockEl, segments );
}

function renderTimer( el ) {
	if ( el.dataset.wpextDealpulseTimerInit ) {
		return;
	}
	el.dataset.wpextDealpulseTimerInit = '1';

	// Re-init (cart notice refresh) must not stack a second interval on the same element.
	if ( el.wpextDealpulseIntervalId ) {
		clearInterval( el.wpextDealpulseIntervalId );
		el.wpextDealpulseIntervalId = null;
	}

	const endTs = parseEndTimestamp( el );
	if ( Number.isNaN( endTs ) ) {
		return;
	}

	const units = el.querySelector( '.wpext-dealpulse-timer__units' ) || el;
	const labels = {
		days: el.getAttribute( 'data-label-days' ) || 'Days',
		hours: el.getAttribute( 'data-label-hours' ) || 'Hours',
		minutes: el.getAttribute( 'data-label-minutes' ) || 'Minutes',
		seconds: el.getAttribute( 'data-label-seconds' ) || 'Seconds',
	};
	const behavior = {
		hideDays: el.getAttribute( 'data-hide-days' ) === '1',
		hideHours: el.getAttribute( 'data-hide-hours' ) === '1',
		reloadOnEnd: el.getAttribute( 'data-reload-on-end' ) === '1',
	};
	const expiryText = el.getAttribute( 'data-expiry-text' ) || '';

	// Only reload when the countdown reaches zero while the visitor watches it. A cached
	// page whose deal already ended must not reload in a loop.
	const startedRunning = endTs - getNowMs() > 0;
	let intervalId = null;

	const tick = () => {
		const diff = Math.max( 0, endTs - getNowMs() );
		if ( diff <= 0 ) {
			if ( intervalId ) {
				clearInterval( intervalId );
				intervalId = null;
				el.wpextDealpulseIntervalId = null;
			}
			if ( expiryText ) {
				// Plain text only: the attribute value must never be parsed as HTML.
				const wrap = document.createElement( 'div' );
				wrap.className = 'wpext-dealpulse-timer-expiry';
				const para = document.createElement( 'p' );
				para.textContent = expiryText;
				wrap.appendChild( para );
				units.textContent = '';
				units.appendChild( wrap );
				return;
			}
			units.textContent = '';
			if ( behavior.reloadOnEnd && startedRunning ) {
				window.location.reload();
			}
			return;
		}

		const total = Math.floor( diff / 1000 );
		const segments = buildTimerSegments( total, labels, behavior );

		renderTimerUnits( units, segments, el );
	};

	tick();
	if ( endTs - getNowMs() > 0 ) {
		intervalId = setInterval( tick, 1000 );
		el.wpextDealpulseIntervalId = intervalId;
	}
}

function initTimers() {
	document
		.querySelectorAll( '[data-wpext-dealpulse-timer]' )
		.forEach( renderTimer );
}

/**
 * Add-ons that replace storefront markup (for example refreshed cart notices)
 * dispatch `wpext-dealpulse:init-timers` so new countdowns start.
 */
document.addEventListener( 'wpext-dealpulse:init-timers', () => {
	document
		.querySelectorAll( '[data-wpext-dealpulse-timer]' )
		.forEach( ( el ) => {
			delete el.dataset.wpextDealpulseTimerInit;
		} );
	initTimers();
} );

function initBars() {
	document
		.querySelectorAll( '[data-wpext-dealpulse-bar]' )
		.forEach( ( el ) => {
			const delaySec = parseInt(
				el.getAttribute( 'data-delay' ) || '0',
				10
			);
			if ( delaySec <= 0 ) {
				return;
			}
			const show = () => el.classList.add( 'is-visible' );
			setTimeout( show, delaySec * 1000 );
		} );
}

/**
 * Optional: load the active-deals payload for add-ons that listen for
 * `wpext-dealpulse:deals-loaded`. Off unless the server opts in via the
 * `wpext_dealpulse_fetch_active_deals` filter (localized `fetch_active_deals`),
 * so normal page views make no extra REST request.
 */
async function bootstrapActiveDeals() {
	if ( typeof wpextDealpulsePublicLocalize === 'undefined' ) {
		return;
	}

	const {
		rest_url: restUrl,
		nonce,
		product_id: productId,
		current_locale: locale,
		fetch_active_deals: fetchActiveDeals,
	} = wpextDealpulsePublicLocalize;

	if ( ! restUrl || ! fetchActiveDeals || fetchActiveDeals === '0' ) {
		return;
	}

	const url = new URL( restUrl + 'wpext-dealpulse/v1/deals/active' );
	if ( productId ) {
		url.searchParams.set( 'product_id', String( productId ) );
	}
	if ( locale ) {
		url.searchParams.set( 'locale', locale );
	}

	try {
		const res = await fetch( url.toString(), {
			headers: nonce ? { 'X-WP-Nonce': nonce } : {},
		} );
		if ( ! res.ok ) {
			return;
		}
		const json = await res.json();
		const items = json?.data?.items || json?.items || [];
		window.wpextDealpulseDealPayload = items;
		document.dispatchEvent(
			new CustomEvent( 'wpext-dealpulse:deals-loaded', { detail: items } )
		);
	} catch ( err ) {
		// Public bootstrap is optional.
	}
}

let booted = false;

function boot() {
	if ( booted ) {
		return;
	}
	booted = true;
	initTimers();
	initBars();
	bootstrapActiveDeals();
}

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', boot );
} else {
	boot();
}
