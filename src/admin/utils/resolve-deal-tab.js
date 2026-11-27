/**
 * Resolve which deal settings tab should be active on load.
 */

/**
 * @param {Array}  tabs      Tab definitions from API.
 * @param {string} preferred URL or saved tab id.
 * @return {string}
 */
export function resolveActiveTab( tabs, preferred ) {
	if ( ! tabs?.length ) {
		return preferred || 'schedule';
	}

	const tryId = ( id ) => {
		if ( ! id ) {
			return null;
		}
		const tab = tabs.find( ( t ) => t.id === id );
		return tab ? tab.id : null;
	};

	const fromUrl = tryId( preferred );
	if ( fromUrl ) {
		return fromUrl;
	}

	const defaultTab = tabs.find( ( t ) => t.default );
	const fromDefault = tryId( defaultTab?.id );
	if ( fromDefault ) {
		return fromDefault;
	}

	return tabs[ 0 ].id;
}
