/**
 * REST helpers for deals.
 */
import apiFetch from '@wordpress/api-fetch';

const NS = 'wpext-dealpulse/v1';

let apiMiddlewareReady = false;

export function setupDealsApiFetch() {
	if ( apiMiddlewareReady || typeof wpextDealpulseLocalize === 'undefined' ) {
		return;
	}
	const root = wpextDealpulseLocalize.rest_url || '/wp-json/';
	apiFetch.use( apiFetch.createRootURLMiddleware( root ) );
	apiFetch.use(
		apiFetch.createNonceMiddleware( wpextDealpulseLocalize.nonce )
	);
	apiMiddlewareReady = true;
}

function unwrap( response ) {
	return response?.result !== undefined ? response.result : response;
}

function langQuery( lang ) {
	return lang ? `?lang=${ encodeURIComponent( lang ) }` : '';
}

export async function fetchDealDashboard( lang = '' ) {
	setupDealsApiFetch();
	const res = await apiFetch( {
		path: `${ NS }/deals/dashboard${ langQuery( lang ) }`,
	} );
	return unwrap( res );
}

export async function fetchTools() {
	setupDealsApiFetch();
	const res = await apiFetch( { path: `${ NS }/tools` } );
	return unwrap( res );
}

export async function runToolsAction( action ) {
	setupDealsApiFetch();
	const res = await apiFetch( {
		path: `${ NS }/tools/run`,
		method: 'POST',
		data: { action },
	} );
	return unwrap( res );
}

export async function runNoticeAction( noticeId, ajaxAction ) {
	setupDealsApiFetch();
	const res = await apiFetch( {
		path: `${ NS }/notices/action`,
		method: 'POST',
		data: {
			notice_id: noticeId,
			ajax_action: ajaxAction,
		},
	} );
	return unwrap( res );
}

export async function fetchAdminNotices() {
	setupDealsApiFetch();
	const res = await apiFetch( { path: `${ NS }/admin-notices` } );
	return unwrap( res );
}

export async function fetchDeals( lang = '' ) {
	setupDealsApiFetch();
	const res = await apiFetch( {
		path: `${ NS }/deals${ langQuery( lang ) }`,
	} );
	return unwrap( res ) || [];
}

export async function fetchDeal( id, lang = '' ) {
	setupDealsApiFetch();
	const res = await apiFetch( {
		path: `${ NS }/deals/${ id }${ langQuery( lang ) }`,
	} );
	return unwrap( res );
}

export async function createDeal( payload = {}, lang = '' ) {
	setupDealsApiFetch();
	const res = await apiFetch( {
		path: `${ NS }/deals${ langQuery( lang ) }`,
		method: 'POST',
		data: { deal: payload },
	} );
	return unwrap( res );
}

export async function saveDeal( id, payload, lang = '' ) {
	setupDealsApiFetch();
	const body = { ...payload };
	if ( lang ) {
		body.locale = lang;
	}
	const res = await apiFetch( {
		path: `${ NS }/deals/${ id }${ langQuery( lang ) }`,
		method: 'PUT',
		data: { deal: body },
	} );
	return unwrap( res );
}

export async function deleteDeal( id ) {
	setupDealsApiFetch();
	return apiFetch( {
		path: `${ NS }/deals/${ id }`,
		method: 'DELETE',
	} );
}

export async function fetchRuleTypes() {
	setupDealsApiFetch();
	const res = await apiFetch( { path: `${ NS }/deals/rule-types` } );
	return unwrap( res ) || { groups: [], definitions: {} };
}

export async function fetchDealTabs() {
	setupDealsApiFetch();
	const res = await apiFetch( { path: `${ NS }/deals/tabs` } );
	return unwrap( res ) || [];
}
