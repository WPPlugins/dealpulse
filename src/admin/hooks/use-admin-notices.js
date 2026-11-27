/**
 * Shared admin notices state (localized + REST refresh events).
 */
import {
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from '@wordpress/element';
import { cloneDeep } from 'lodash';
import { DpSettingsContext } from '../routes';
import { runNoticeAction } from './use-deals-api';

export function getInitialAdminNotices() {
	if ( typeof wpextDealpulseLocalize !== 'undefined' ) {
		return wpextDealpulseLocalize.admin_notices || [];
	}
	return [];
}

export function isNoticeDismissed( lsSettings, notice ) {
	if ( ! notice.dismissible ) {
		return false;
	}
	const key = notice.dismiss_key || `notice_${ notice.id }`;
	if ( lsSettings?.[ key ] === false ) {
		return true;
	}
	return lsSettings?.[ key ] === 'dismissed';
}

export default function useAdminNotices() {
	const data = useContext( DpSettingsContext );
	const { lsSettings, lsSaveSettings } = data || {};
	const [ notices, setNotices ] = useState( getInitialAdminNotices );
	const [ dismissingId, setDismissingId ] = useState( null );
	const [ runningAction, setRunningAction ] = useState( '' );
	const [ showHidden, setShowHidden ] = useState( false );

	useEffect( () => {
		const onRefresh = ( event ) => {
			if ( event?.detail?.notices ) {
				setNotices( event.detail.notices );
			}
		};
		window.addEventListener(
			'wpext-dealpulse-admin-notices-refresh',
			onRefresh
		);
		return () => {
			window.removeEventListener(
				'wpext-dealpulse-admin-notices-refresh',
				onRefresh
			);
		};
	}, [] );

	const visible = useMemo(
		() =>
			notices.filter(
				( notice ) => ! isNoticeDismissed( lsSettings, notice )
			),
		[ notices, lsSettings ]
	);

	const hidden = useMemo(
		() =>
			notices.filter( ( notice ) =>
				isNoticeDismissed( lsSettings, notice )
			),
		[ notices, lsSettings ]
	);

	const blocking = useMemo(
		() =>
			visible.filter(
				( notice ) => notice.blocks_editing || notice.type === 'alert'
			),
		[ visible ]
	);

	const dismiss = useCallback(
		( notice ) => {
			if ( ! lsSaveSettings || ! notice.dismissible ) {
				return;
			}
			setDismissingId( notice.id );
			window.setTimeout( () => {
				const key = notice.dismiss_key || `notice_${ notice.id }`;
				const next = cloneDeep( lsSettings || {} );
				next[ key ] = 'dismissed';
				lsSaveSettings( next );
				setDismissingId( null );
			}, 180 );
		},
		[ lsSettings, lsSaveSettings ]
	);

	const handleAjaxAction = useCallback(
		async ( noticeId, ajaxAction ) => {
			if ( runningAction ) {
				return;
			}
			setRunningAction( ajaxAction );
			try {
				const result = await runNoticeAction( noticeId, ajaxAction );
				if ( result?.notices ) {
					setNotices( result.notices );
					window.dispatchEvent(
						new CustomEvent(
							'wpext-dealpulse-admin-notices-refresh',
							{
								detail: { notices: result.notices },
							}
						)
					);
				}
			} catch ( err ) {
				// eslint-disable-next-line no-console
				console.error( err );
			} finally {
				setRunningAction( '' );
			}
		},
		[ runningAction ]
	);

	return {
		notices,
		visible,
		hidden,
		blocking,
		count: visible.length,
		blockingCount: blocking.length,
		dismiss,
		dismissingId,
		handleAjaxAction,
		runningAction,
		showHidden,
		setShowHidden,
	};
}
