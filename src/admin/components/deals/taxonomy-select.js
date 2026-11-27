import { __, sprintf } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';
import { setupDealsApiFetch } from '../../hooks/use-deals-api';
import SearchSelect from './search-select';

const NS = 'wpext-dealpulse/v1';

function fetchTerms( taxonomy ) {
	return function ( { search, ids } ) {
		setupDealsApiFetch();
		const path = `${ NS }/search-terms`;
		const params = new URLSearchParams();
		params.set( 'taxonomy', taxonomy );
		if ( search ) {
			params.set( 'search', search );
		}
		if ( ids ) {
			params.set( 'ids', ids );
		}
		return apiFetch( { path: `${ path }?${ params }` } ).then(
			( res ) => res?.result || []
		);
	};
}

export default function TaxonomySelect( { taxonomy, ...props } ) {
	const taxonomyLabels = {
		product_cat: __( 'category', 'dealpulse' ),
		product_tag: __( 'tag', 'dealpulse' ),
		product_type: __( 'product type', 'dealpulse' ),
	};
	const removeLabel = sprintf(
		/* translators: %s: taxonomy label */
		__( 'Remove %s', 'dealpulse' ),
		taxonomyLabels[ taxonomy ] || taxonomy
	);

	return (
		<SearchSelect
			{ ...props }
			fetchFn={ fetchTerms( taxonomy ) }
			emptyPlaceholder={
				'product_type' === taxonomy
					? __( 'Search product types…', 'dealpulse' )
					: __( 'Search…', 'dealpulse' )
			}
			addPlaceholder={
				'product_type' === taxonomy
					? __( 'Add another product type…', 'dealpulse' )
					: __( 'Add another…', 'dealpulse' )
			}
			removeLabel={ removeLabel }
		/>
	);
}
