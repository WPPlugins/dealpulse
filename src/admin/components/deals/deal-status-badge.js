/**
 * Runtime status badge (Running, Finished, Scheduled, …).
 */
import { useEffect, useState } from '@wordpress/element';
import classNames from 'classnames';
import { getDealStatusLabel } from '../../utils/deal-runtime-label';
import { getStoreNowMs } from '../../utils/store-clock';

function statusClassSuffix( status ) {
	const value = String( status );
	if ( value === 'running' || value === '2' ) {
		return 'running';
	}
	if ( value === 'scheduled' || value === '3' ) {
		return 'scheduled';
	}
	if ( value === 'finished' || value === '4' ) {
		return 'finished';
	}
	if ( value === 'active' || value === '1' ) {
		return 'active';
	}
	if ( value === 'inactive' || value === '0' ) {
		return 'inactive';
	}
	return value;
}

function displayStatus( row ) {
	if ( row?.display_status ) {
		return row.display_status;
	}
	if ( row?.status === 'inactive' || row?.status === '0' ) {
		return 'inactive';
	}
	return row?.status || 'inactive';
}

export default function DealStatusBadge( { row } ) {
	const status = displayStatus( row );
	const [ label, setLabel ] = useState( () => getDealStatusLabel( row ) );

	useEffect( () => {
		const tick = () => {
			setLabel( getDealStatusLabel( row, getStoreNowMs() ) );
		};
		tick();
		const id = setInterval( tick, 1000 );
		return () => clearInterval( id );
	}, [ row ] );

	return (
		<span
			className={ classNames(
				'wpext-dealpulse-deal-list__status',
				`wpext-dealpulse-deal-list__status--${ statusClassSuffix(
					status
				) }`
			) }
		>
			{ label }
		</span>
	);
}
