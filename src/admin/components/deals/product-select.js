import { __ } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';
import { setupDealsApiFetch } from '../../hooks/use-deals-api';
import SearchSelect from './search-select';

const NS = 'wpext-dealpulse/v1';

function fetchProducts( { search, ids } ) {
	setupDealsApiFetch();
	const path = `${ NS }/search-products`;
	const params = new URLSearchParams();
	if ( search ) {
		params.set( 'search', search );
	}
	if ( ids ) {
		params.set( 'ids', ids );
	}
	return apiFetch( { path: `${ path }?${ params }` } ).then(
		( res ) => res?.result || []
	);
}

export default function ProductSelect( props ) {
	return (
		<SearchSelect
			{ ...props }
			fetchFn={ fetchProducts }
			emptyPlaceholder={ __( 'Search products…', 'dealpulse' ) }
			addPlaceholder={ __( 'Add another product…', 'dealpulse' ) }
			removeLabel={ __( 'Remove product', 'dealpulse' ) }
		/>
	);
}
