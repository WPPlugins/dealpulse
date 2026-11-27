/**
 * Admin dashboard */
import { __ } from '@wordpress/i18n';
import { useEffect, useState } from '@wordpress/element';
import { Button, Spinner } from '@wordpress/components';
import { DpLink } from '../base/ui';
import { fetchDealDashboard } from '../../hooks/use-deals-api';

const OVERVIEW_ICONS = {
	active: (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width="18"
			height="18"
			fill="currentColor"
			viewBox="0 0 16 16"
			aria-hidden="true"
		>
			<path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425z" />
		</svg>
	),
	running: (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width="18"
			height="18"
			fill="currentColor"
			viewBox="0 0 16 16"
			aria-hidden="true"
		>
			<path d="m11.596 8.697-6.363 3.692c-.54.313-1.233-.066-1.233-.697V4.308c0-.63.692-1.01 1.233-.696l6.363 3.692a.802.802 0 0 1 0 1.393" />
		</svg>
	),
	products: (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width="18"
			height="18"
			fill="currentColor"
			viewBox="0 0 16 16"
			aria-hidden="true"
		>
			<path d="M0 2a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1z" />
		</svg>
	),
	orders: (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width="18"
			height="18"
			fill="currentColor"
			viewBox="0 0 16 16"
			aria-hidden="true"
		>
			<path d="M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v.217l7 4.2 7-4.2V4a1 1 0 0 0-1-1z" />
		</svg>
	),
	scheduled: (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width="18"
			height="18"
			fill="currentColor"
			viewBox="0 0 16 16"
			aria-hidden="true"
		>
			<path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5M1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4z" />
		</svg>
	),
	finished: (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width="18"
			height="18"
			fill="currentColor"
			viewBox="0 0 16 16"
			aria-hidden="true"
		>
			<path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
			<path d="m10.97 4.97-.02.022-3.473 4.425-2.092-3.063-.022-.024L2.645 6.646l2.092 3.063L8 5.443l3.263 4.266 2.092-3.063z" />
		</svg>
	),
	deals: (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width="18"
			height="18"
			fill="currentColor"
			viewBox="0 0 16 16"
			aria-hidden="true"
		>
			<path d="M1 2.5A1.5 1.5 0 0 1 2.5 1h3A1.5 1.5 0 0 1 7 2.5v3A1.5 1.5 0 0 1 5.5 7h-3A1.5 1.5 0 0 1 1 5.5z" />
		</svg>
	),
};

function OverviewCard( { card } ) {
	const icon = OVERVIEW_ICONS[ card.tone ] || OVERVIEW_ICONS.deals;

	return (
		<div
			className={ `wpext-dealpulse-overview__card wpext-dealpulse-overview__card--${ card.tone }` }
		>
			<div className="wpext-dealpulse-overview__card-head">
				<span className="wpext-dealpulse-overview__icon">{ icon }</span>
				<span className="wpext-dealpulse-overview__label">
					{ card.label }
				</span>
			</div>
			<div className="wpext-dealpulse-overview__value">
				{ card.value }
			</div>
		</div>
	);
}

export default function DealDashboard() {
	const [ data, setData ] = useState( null );
	const [ loading, setLoading ] = useState( true );
	const [ error, setError ] = useState( null );

	const load = () => {
		setLoading( true );
		setError( null );
		fetchDealDashboard()
			.then( ( payload ) => setData( payload || null ) )
			.catch( ( err ) =>
				setError(
					err?.message ||
						__( 'Could not load deal dashboard.', 'dealpulse' )
				)
			)
			.finally( () => setLoading( false ) );
	};

	useEffect( () => {
		load();
	}, [] );

	const overview = data?.overview || [];

	return (
		<section className="wpext-dealpulse-dashboard wpext-dealpulse-overview">
			<div className="wpext-dealpulse-dashboard__header">
				<div>
					<h2 className="wpext-dealpulse-dashboard__title">
						{ __( 'Overview', 'dealpulse' ) }
					</h2>
					<p className="wpext-dealpulse-dashboard__lead">
						{ __( 'Deal performance at a glance.', 'dealpulse' ) }
					</p>
				</div>
				<div className="wpext-dealpulse-dashboard__actions">
					<Button
						variant="secondary"
						onClick={ load }
						disabled={ loading }
					>
						{ __( 'Refresh', 'dealpulse' ) }
					</Button>
					<DpLink type="router-link" to="/deals">
						<Button variant="primary">
							{ __( 'Manage Deals', 'dealpulse' ) }
						</Button>
					</DpLink>
				</div>
			</div>

			{ error ? (
				<p className="wpext-dealpulse-dashboard__error">{ error }</p>
			) : null }

			{ loading ? (
				<div className="wpext-dealpulse-dashboard__loading">
					<Spinner />
				</div>
			) : (
				<div className="wpext-dealpulse-overview__grid">
					{ overview.map( ( card ) => (
						<OverviewCard key={ card.id } card={ card } />
					) ) }
				</div>
			) }
		</section>
	);
}
