/**
 * Tools admin page */
import { __ } from '@wordpress/i18n';
import { useCallback, useEffect, useState } from '@wordpress/element';
import { Button, Spinner } from '@wordpress/components';
import { DpNav, DpSidebarContent } from '../../components/base/ui';
import { fetchTools, runToolsAction } from '../../hooks/use-deals-api';

function ToolRow( { check, running, onAction } ) {
	return (
		<div className="wpext-dealpulse-tools-fk__row">
			<div className="wpext-dealpulse-tools-fk__row-copy">
				<strong>{ check.label }</strong>
				<p className="description">{ check.description }</p>
			</div>
			<div className="wpext-dealpulse-tools-fk__row-action">
				{ ( check.actions || [] ).map( ( action ) => {
					if ( action.type === 'link' ) {
						return (
							<Button
								key={ action.id }
								variant="secondary"
								href={ action.url }
							>
								{ action.label }
							</Button>
						);
					}
					return (
						<Button
							key={ action.id }
							variant="secondary"
							isBusy={ running === action.action }
							disabled={ !! running }
							onClick={ () => onAction( action.action ) }
						>
							{ action.label }
						</Button>
					);
				} ) }
			</div>
		</div>
	);
}

export default function ToolsPage() {
	const [ checks, setChecks ] = useState( [] );
	const [ loading, setLoading ] = useState( true );
	const [ running, setRunning ] = useState( '' );
	const [ error, setError ] = useState( null );

	const load = useCallback( () => {
		setLoading( true );
		setError( null );
		fetchTools()
			.then( ( data ) => {
				setChecks( data?.checks || [] );
				if ( data?.notices ) {
					window.dispatchEvent(
						new CustomEvent(
							'wpext-dealpulse-admin-notices-refresh',
							{
								detail: { notices: data.notices },
							}
						)
					);
				}
			} )
			.catch( ( err ) =>
				setError(
					err?.message || __( 'Could not load tools.', 'dealpulse' )
				)
			)
			.finally( () => setLoading( false ) );
	}, [] );

	useEffect( () => {
		load();
	}, [ load ] );

	const handleAction = async ( action ) => {
		if ( ! action || running ) {
			return;
		}
		setRunning( action );
		setError( null );
		try {
			const data = await runToolsAction( action );
			setChecks( data?.checks || [] );
			if ( data?.notices ) {
				window.dispatchEvent(
					new CustomEvent( 'wpext-dealpulse-admin-notices-refresh', {
						detail: { notices: data.notices },
					} )
				);
			}
		} catch ( err ) {
			setError( err?.message || __( 'Action failed.', 'dealpulse' ) );
		} finally {
			setRunning( '' );
		}
	};

	const sidebarNav = [
		{
			to: '/tools',
			children: __( 'Tools', 'dealpulse' ),
			end: true,
		},
	];

	const content = (
		<div className="wpext-dealpulse-tools-fk">
			<h1 className="wpext-dealpulse-tools-fk__title">
				{ __( 'Tools', 'dealpulse' ) }
			</h1>
			<nav
				className="wpext-dealpulse-tools-fk__tabs"
				aria-label={ __( 'Tools sections', 'dealpulse' ) }
			>
				<span className="wpext-dealpulse-tools-fk__tab is-active">
					{ __( 'Tools', 'dealpulse' ) }
				</span>
			</nav>

			{ error ? (
				<p className="wpext-dealpulse-deals__error">{ error }</p>
			) : null }

			{ loading ? (
				<p className="wpext-dealpulse-tools-fk__loading">
					<Spinner />
					{ __( 'Loading system checks…', 'dealpulse' ) }
				</p>
			) : (
				<div className="wpext-dealpulse-tools-fk__rows">
					{ checks.map( ( check ) => (
						<ToolRow
							key={ check.id }
							check={ check }
							running={ running }
							onAction={ handleAction }
						/>
					) ) }
				</div>
			) }
		</div>
	);

	return (
		<DpSidebarContent
			wrapProps={ {
				tag: 'div',
				className:
					'at-ctnr-fld wpext-dealpulse-settings-ui wpext-dealpulse-tools-page',
			} }
			rowProps={ {} }
			renderSidebar={
				<div className="wpext-dealpulse-settings-ui__sidebar-inner">
					<h2 className="wpext-dealpulse-settings-ui__sidebar-title">
						{ __( 'Tools', 'dealpulse' ) }
					</h2>
					<DpNav variant="vertical" navs={ sidebarNav } />
				</div>
			}
			renderContent={ content }
			contentProps={ {
				tag: 'div',
				contentCol: 'at-col-10',
			} }
			sidebarProps={ {
				sidebarCol: 'at-col-2',
			} }
		/>
	);
}
