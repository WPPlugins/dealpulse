/**
 * Local settings store (browser localStorage) built on @wordpress/data.
 *
 * Small in-house replacement for the store + settings HOC the admin app
 * used before. Same state shape, same actions and same props for the
 * wrapped component:
 *   isLoading, canSave, notices, settings,
 *   saveSettings( data ), updateSetting( key, val ), deleteSettings( data ),
 *   setNotice( notice ), setNotices( notices ), removeNotice( index ).
 *
 * Only the "localStorage" store type is supported: the admin app keeps its
 * UI preferences in the browser; all REST traffic goes through apiFetch.
 */

/* WordPress */
import {
	createReduxStore,
	register,
	withSelect,
	withDispatch,
} from '@wordpress/data';
import { __ } from '@wordpress/i18n';

/* Library */
import { cloneDeep, isEqual, isObject } from 'lodash';

/* Registered keys and their default state. */
const DEFAULT_STATE = {};
const TYPES = {};

/**
 * Register a settings key, e.g. { key: 'settings', type: 'localStorage' }.
 *
 * @param {Object} store      Store config.
 * @param {string} store.key  Settings key (also the localStorage key).
 * @param {string} store.type Store type, only 'localStorage' is used.
 */
export const DpStore = {
	DEFAULT_STATE,
	TYPES,
	register( { key, type = 'localStorage' } ) {
		TYPES[ key ] = type;
		DEFAULT_STATE[ key ] = {
			isLoading: true,
			canSave: false,
			original: {} /* original settings */,
			settings: {} /* edited settings */,
			notices: [],
			extraData: null,
			type,
		};
	},
};

/* ---------- localStorage helpers (cookie fallback) ---------- */
export const dpLocalStorageGet = ( storageKey ) => {
	let data = null;

	if ( typeof window !== 'undefined' && 'localStorage' in window ) {
		data = window.localStorage.getItem( storageKey );
	} else {
		const cookies = document.cookie.split( ';' );
		for ( let i = 0; i < cookies.length; i++ ) {
			const cookie = cookies[ i ];
			const cookieName = cookie.substring( 0, cookie.indexOf( '=' ) );
			const cookieValue = cookie.substring( cookie.indexOf( '=' ) + 1 );
			if ( cookieName.trim() === storageKey ) {
				data = cookieValue;
				break;
			}
		}
	}

	try {
		return { settings: JSON.parse( data ) };
	} catch ( err ) {
		return { settings: data };
	}
};

const dpLocalStorageRemove = ( storageKey ) => {
	if ( typeof window !== 'undefined' && 'localStorage' in window ) {
		window.localStorage.removeItem( storageKey );
	} else {
		const date = new Date();
		date.setTime( date.getTime() - 1 );
		document.cookie =
			storageKey + '=; expires=' + date.toUTCString() + '; path=/';
	}
	return {};
};

export const dpLocalStorageSave = ( storageKey, data, expires = 365 ) => {
	const stringifiedData = JSON.stringify( data );

	if ( ! stringifiedData ) {
		return dpLocalStorageRemove( storageKey );
	} else if ( typeof window !== 'undefined' && 'localStorage' in window ) {
		window.localStorage.setItem( storageKey, stringifiedData );
	} else {
		const date = new Date();
		date.setTime( date.getTime() + expires * 24 * 60 * 60 * 1000 );
		document.cookie =
			storageKey +
			'=' +
			stringifiedData +
			'; expires=' +
			date.toUTCString() +
			'; path=/';
	}

	return dpLocalStorageGet( storageKey );
};

/* ---------- Reducer ---------- */
const reducer = ( state = DEFAULT_STATE, act ) => {
	if ( ! act || ! ( 'key' in act ) ) {
		return state;
	}

	const action = cloneDeep( act );
	const { key } = action;

	let newState = {};
	if ( null === state ) {
		newState[ key ] = {};
	} else {
		newState = cloneDeep( state );
	}

	switch ( action.type ) {
		case 'SET_NOTICE': {
			const result = cloneDeep( newState[ key ] );
			result.notices = [ ...result.notices, action.notice ];
			newState[ key ] = result;
			return newState;
		}

		case 'REMOVE_NOTICE': {
			const result = cloneDeep( newState[ key ] );
			const existingNotices = [ ...result.notices ];
			const indexToDelete = action.id;
			if (
				indexToDelete >= 0 &&
				indexToDelete < existingNotices.length
			) {
				existingNotices.splice( indexToDelete, 1 );
			}
			result.notices = existingNotices;
			newState[ key ] = result;
			return newState;
		}

		case 'SET_NOTICES': {
			const result = cloneDeep( newState[ key ] );
			result.notices = cloneDeep( action.notices );
			newState[ key ] = result;
			return newState;
		}

		case 'BEFORE_SETTINGS_API': {
			let result = cloneDeep( newState[ key ] );
			if ( ! isObject( result ) ) {
				result = cloneDeep( DEFAULT_STATE[ key ] );
			}
			result.isLoading = true;
			result.canSave = false;
			newState[ key ] = result;
			return newState;
		}

		case 'SET_SETTINGS': {
			const { data, setNotice = false } = action;
			const result = cloneDeep( newState[ key ] );
			const newNotices = [ ...result.notices ];

			if ( data.error ) {
				newNotices.push( {
					type: 'error',
					code: 'GENERAL',
					message: data.error.message || String( data.error ),
				} );
				result.notices = newNotices;
			} else {
				result.original = data.settings;
				result.settings = cloneDeep( data.settings );

				if ( setNotice ) {
					newNotices.push( {
						type: 'success',
						code: 'GENERAL',
						message: __( 'Updated successfully', 'dealpulse' ),
					} );
					result.notices = newNotices;
				}
			}

			result.canSave = false;
			result.isLoading = false;
			newState[ key ] = result;
			return newState;
		}

		case 'UPDATE_SETTING': {
			const result = cloneDeep( newState[ key ] );
			result.settings[ action.dataKey ] = action.dataVal;
			result.canSave = ! isEqual( result.original, result.settings );
			newState[ key ] = result;
			return newState;
		}

		case 'SET_IS_LOADING': {
			const result = cloneDeep( newState[ key ] );
			result.isLoading = action.isLoading;
			result.canSave = ! action.isLoading;
			newState[ key ] = result;
			return newState;
		}
	}

	return newState;
};

/* ---------- Actions ---------- */
const persist =
	( key, data, setNotice ) =>
	( { dispatch } ) => {
		dispatch( { type: 'SET_IS_LOADING', key, isLoading: true } );
		const result = dpLocalStorageSave( key, data );
		dispatch( { type: 'SET_SETTINGS', key, data: result, setNotice } );
	};

const actions = {
	setNotice: ( { key, notice } ) => ( { type: 'SET_NOTICE', key, notice } ),
	removeNotice: ( { key, id } ) => ( { type: 'REMOVE_NOTICE', key, id } ),
	setNotices: ( { key, notices } ) => ( {
		type: 'SET_NOTICES',
		key,
		notices,
	} ),
	updateSetting: ( { key, dataKey, dataVal } ) => ( {
		type: 'UPDATE_SETTING',
		key,
		dataKey,
		dataVal,
	} ),
	saveSettings: ( { key, data, setNotice = false } ) =>
		persist( key, data, setNotice ),
	deleteSettings: ( { key, data = null, setNotice = false } ) =>
		persist( key, data, setNotice ),
};

/* ---------- Selectors + resolver ---------- */
const selectors = {
	getSettings: ( state, key ) => {
		if ( ! state ) {
			return null;
		}
		return state[ key ] ? state[ key ] : null;
	},
};

const resolvers = {
	getSettings:
		( key ) =>
		( { dispatch } ) => {
			dispatch( { type: 'BEFORE_SETTINGS_API', key } );
			const result = dpLocalStorageGet( key );
			dispatch( {
				type: 'SET_SETTINGS',
				key,
				data: result,
				setNotice: false,
			} );
		},
};

/**
 * Create and register the @wordpress/data store.
 *
 * @param {string} name Store name.
 * @return {Object} Store descriptor.
 */
export function registerDpStore( name ) {
	const store = createReduxStore( name, {
		reducer,
		actions,
		selectors,
		resolvers,
	} );
	register( store );
	return store;
}

/**
 * HOC: inject settings state + actions of `dpStore` / `dpStoreKey` props.
 *
 * @param {Function} WrappedComponent Component to wrap.
 * @return {Function} Wrapped component.
 */
export const withDpSettings = ( WrappedComponent ) =>
	withSelect( ( select, ownProps ) => {
		if ( ! ownProps || ! ownProps.dpStore || ! ownProps.dpStoreKey ) {
			return null;
		}
		const { dpStore, dpStoreKey } = ownProps;
		const settingsData = select( dpStore ).getSettings( dpStoreKey );
		let isLoading = false;
		let canSave = false;
		let notices = [];
		let settings = null;
		if ( settingsData && settingsData.settings ) {
			( { isLoading, canSave, notices, settings } = settingsData );
		}
		return { isLoading, canSave, notices, settings };
	} )(
		withDispatch( ( dispatch, ownProps ) => {
			if ( ! ownProps || ! ownProps.dpStore || ! ownProps.dpStoreKey ) {
				return null;
			}
			const { dpStore, dpStoreKey } = ownProps;
			return {
				saveSettings: ( data ) =>
					dispatch( dpStore ).saveSettings( {
						key: dpStoreKey,
						data,
						setNotice: true,
					} ),
				updateSetting: ( key, val ) =>
					dispatch( dpStore ).updateSetting( {
						key: dpStoreKey,
						dataKey: key,
						dataVal: val,
					} ),
				deleteSettings: ( data = null ) =>
					dispatch( dpStore ).deleteSettings( {
						key: dpStoreKey,
						data,
					} ),
				setNotice: ( notice ) =>
					dispatch( dpStore ).setNotice( {
						key: dpStoreKey,
						notice,
					} ),
				setNotices: ( notices ) =>
					dispatch( dpStore ).setNotice( {
						key: dpStoreKey,
						notices,
					} ),
				removeNotice: ( id ) =>
					dispatch( dpStore ).removeNotice( {
						key: dpStoreKey,
						id,
					} ),
			};
		} )( WrappedComponent )
	);
