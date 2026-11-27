/**
 * Navigate from a notice button (SPA hash routes + wp-admin links).
 *
 * @param {Object}   btn      Notice button payload from PHP.
 * @param {Function} navigate Optional React Router navigate().
 */
export function followNoticeButton( btn, navigate ) {
	if ( ! btn ) {
		return;
	}

	if ( btn.route ) {
		const path = btn.route.startsWith( '/' )
			? btn.route
			: `/${ btn.route }`;

		if ( typeof navigate === 'function' ) {
			navigate( path );
			return;
		}

		const nextHash = `#${ path }`;

		if ( window.location.hash !== nextHash ) {
			window.location.hash = nextHash;
		}

		if ( typeof window.HashChangeEvent === 'function' ) {
			window.dispatchEvent( new HashChangeEvent( 'hashchange' ) );
		}
		return;
	}

	if ( btn.url ) {
		window.location.assign( btn.url );
	}
}

/**
 * @param {string} url
 * @return {boolean}
 */
export function isExternalNoticeLink( url ) {
	if ( ! url ) {
		return false;
	}

	return (
		/^https?:\/\//i.test( url ) &&
		! url.includes( 'admin.php' ) &&
		! url.includes( '#/tools' )
	);
}

/**
 * Resolve a button target when PHP only sent route or url.
 *
 * @param {Object} btn Notice button.
 * @return {Object}
 */
export function resolveNoticeButton( btn ) {
	const resolved = { ...btn };

	if ( ! resolved.url && resolved.route === '/tools' ) {
		if ( typeof wpextDealpulseLocalize !== 'undefined' ) {
			resolved.url =
				wpextDealpulseLocalize.tools_admin_url || resolved.url;
		}
	}

	return resolved;
}

/**
 * Handle any notice button click (works inside portal sidebar + main app).
 *
 * @param {Event}  event    DOM event.
 * @param {Object} btn      Button payload.
 * @param {Object} handlers Callbacks (navigate, onDismiss, onAjaxAction).
 */
export function handleNoticeButtonClick( event, btn, handlers = {} ) {
	if ( event ) {
		event.preventDefault();
		event.stopPropagation();
	}

	const resolved = resolveNoticeButton( btn );
	const actionType = resolved.action_type || resolved.type || 'link';

	if ( actionType === 'ajax' && resolved.ajax_action ) {
		handlers.onAjaxAction?.( resolved.ajax_action );
		return;
	}

	if ( actionType === 'dismiss' ) {
		handlers.onDismiss?.();
		return;
	}

	if ( resolved.route ) {
		followNoticeButton( resolved, handlers.navigate );
		return;
	}

	if ( resolved.url ) {
		if ( isExternalNoticeLink( resolved.url ) ) {
			window.open( resolved.url, '_blank', 'noopener,noreferrer' );
			return;
		}
		window.location.assign( resolved.url );
	}
}
