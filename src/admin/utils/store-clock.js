/** Store-time clock synced to PHP `store_now_ts` at page load. */

let storeClockOffsetMs = 0;
let storeClockReady = false;

function getLocalize() {
	return (
		window.wpextDealpulseLocalize ||
		window.wpextDealpulsePublicLocalize ||
		{}
	);
}

export function initStoreClock() {
	if ( storeClockReady ) {
		return;
	}
	const storeNowTs = getLocalize().store_now_ts;
	if ( storeNowTs ) {
		storeClockOffsetMs = parseInt( storeNowTs, 10 ) * 1000 - Date.now();
	}
	storeClockReady = true;
}

export function getStoreNowMs() {
	initStoreClock();
	return Date.now() + storeClockOffsetMs;
}

/**
 * WordPress store UTC offset (+05:00), always from wp_timezone().
 *
 * @return {string}
 */
export function getStoreUtcOffset() {
	const localize = getLocalize();
	if ( /^[+-]\d{2}:\d{2}$/.test( localize.store_utc_offset || '' ) ) {
		return localize.store_utc_offset;
	}
	if ( /^[+-]\d{2}:\d{2}$/.test( localize.store_timezone || '' ) ) {
		return localize.store_timezone;
	}
	return '';
}

/**
 * Parse MySQL datetime in WordPress store timezone to epoch ms.
 *
 * @param {string} mysql e.g. "2026-06-22 13:03:43"
 * @return {number|null}
 */
export function storeDatetimeToMs( mysql ) {
	if ( ! mysql || typeof mysql !== 'string' ) {
		return null;
	}
	const normalized = mysql.trim().replace( ' ', 'T' );
	const offset = getStoreUtcOffset();
	if ( offset ) {
		const ms = Date.parse( `${ normalized }${ offset }` );
		return Number.isNaN( ms ) ? null : ms;
	}
	const ms = Date.parse( normalized );
	return Number.isNaN( ms ) ? null : ms;
}

/**
 * @return {{ mysql: string, timezone: string, offset: string }|null}
 */
export function getStoreClockMeta() {
	const localize = getLocalize();
	if ( ! localize.store_now_mysql ) {
		return null;
	}
	return {
		mysql: localize.store_now_mysql,
		timezone: localize.store_timezone || localize.store_utc_offset || 'UTC',
		offset: getStoreUtcOffset(),
	};
}
