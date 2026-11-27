/**
 * Deal language selection — synced to URL ?lang= and wpextDealpulseLocalize.
 */
import { useCallback, useEffect, useMemo, useState } from '@wordpress/element';

function readLangFromUrl() {
	if ( typeof window === 'undefined' ) {
		return '';
	}
	const params = new URLSearchParams( window.location.search );
	return params.get( 'lang' ) || '';
}

function writeLangToUrl( locale ) {
	if ( typeof window === 'undefined' ) {
		return;
	}
	const url = new URL( window.location.href );
	if ( ! locale ) {
		url.searchParams.delete( 'lang' );
	} else {
		url.searchParams.set( 'lang', locale );
	}
	window.history.replaceState( {}, '', url.toString() );
}

function getLanguageConfig() {
	const cfg =
		typeof wpextDealpulseLocalize !== 'undefined'
			? wpextDealpulseLocalize.languages
			: null;

	return {
		enabled: !! cfg?.enabled,
		defaultLocale: cfg?.default_locale || 'en',
		languages:
			cfg?.languages && typeof cfg.languages === 'object'
				? cfg.languages
				: {},
	};
}

export function useDealLang() {
	const config = useMemo( () => getLanguageConfig(), [] );
	const entries = useMemo(
		() => Object.entries( config.languages ),
		[ config.languages ]
	);
	const multilingual = config.enabled && entries.length > 1;

	const [ locale, setLocaleState ] = useState( () => {
		if ( ! multilingual ) {
			return config.defaultLocale;
		}
		const fromUrl = readLangFromUrl();
		if ( fromUrl && config.languages[ fromUrl ] ) {
			return fromUrl;
		}
		return config.defaultLocale;
	} );

	const setLocale = useCallback(
		( next ) => {
			if ( ! multilingual ) {
				return;
			}
			const resolved = config.languages[ next ]
				? next
				: config.defaultLocale;
			setLocaleState( resolved );
			writeLangToUrl( resolved );
		},
		[ config.defaultLocale, config.languages, multilingual ]
	);

	useEffect( () => {
		if ( ! multilingual && readLangFromUrl() ) {
			writeLangToUrl( '' );
		}
	}, [ multilingual ] );

	return {
		enabled: multilingual,
		locale: multilingual ? locale : config.defaultLocale,
		defaultLocale: config.defaultLocale,
		languages: config.languages,
		entries,
		setLocale,
	};
}
