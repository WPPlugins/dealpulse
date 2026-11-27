/**
 * Deal list UI config from PHP (bulk actions, categories, …).
 */

export function getDealListConfig() {
	if ( typeof wpextDealpulseLocalize !== 'undefined' ) {
		const config = wpextDealpulseLocalize.deal_list;
		if (
			config &&
			( config.bulk_actions?.length || config.toolbar_actions?.length )
		) {
			return config;
		}
	}

	return {
		bulk_actions: [ { id: 'delete', label: 'Delete' } ],
		toolbar_actions: [],
		auto_refresh_on_end: true,
	};
}
