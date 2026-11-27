/**
 * Live countdown timer for deal list (separate from status).
 */
import { useEffect, useState } from '@wordpress/element';
import classNames from 'classnames';
import { getDealTimerLabel } from '../../utils/deal-runtime-label';
import { getStoreNowMs } from '../../utils/store-clock';

export default function DealTimerBadge( { row } ) {
	const [ labelState, setLabelState ] = useState( () =>
		getDealTimerLabel( row )
	);

	useEffect( () => {
		const tick = () => {
			setLabelState( getDealTimerLabel( row, getStoreNowMs() ) );
		};
		tick();
		const id = setInterval( tick, 1000 );
		return () => clearInterval( id );
	}, [ row ] );

	return (
		<span
			className={ classNames(
				'wpext-dealpulse-deal-list__timer',
				labelState.countdown &&
					'wpext-dealpulse-deal-list__timer--countdown',
				labelState.expired &&
					'wpext-dealpulse-deal-list__timer--expired'
			) }
		>
			{ labelState.label }
		</span>
	);
}
