import { __, sprintf } from '@wordpress/i18n';
import { doAction } from '@wordpress/hooks';
import { useEffect, useMemo, useRef, useState } from '@wordpress/element';
import {
	Button,
	DropdownMenu,
	SelectControl,
	Spinner,
} from '@wordpress/components';
import { moreVertical, update } from '@wordpress/icons';
import { DpLink } from '../base/ui';
import { useNavigate } from 'react-router-dom';
import { getDealListConfig } from '../../utils/deal-list-config';
import { getDealRuntimeMeta } from '../../utils/deal-runtime-label';
import { getStoreNowMs } from '../../utils/store-clock';
import ElementTags from './element-tags';
import DealStatusBadge from './deal-status-badge';
import DealTimerBadge from './deal-timer-badge';

function scheduleTypeLabel( settings ) {
	const sched = settings?.schedule || {};
	const type = sched.schedule_type || 'one_time';

	if ( type === 'recurring' ) {
		return __( 'Recurring', 'dealpulse' );
	}
	if ( type === 'evergreen' ) {
		return __( 'Evergreen', 'dealpulse' );
	}
	if ( type === 'cart_discount' ) {
		return __( 'Cart Discount', 'dealpulse' );
	}
	return __( 'Fixed Date', 'dealpulse' );
}

function isSettingEnabled( value ) {
	return (
		value === true ||
		value === 1 ||
		value === '1' ||
		value === 'yes' ||
		value === 'on'
	);
}

function dealInfo( settings ) {
	const discount = settings?.discount || {};
	const inventory = settings?.inventory || {};
	const lines = [];

	if ( isSettingEnabled( discount.discount_enabled ) ) {
		const amount = Number( discount.discount_amount ?? 0 );
		const type = discount.discount_type || 'percentage';

		if ( type === 'percentage' || type === 'percentage_sale' ) {
			lines.push(
				/* translators: %d: discount percentage */
				sprintf( __( '%d%% Off', 'dealpulse' ), amount )
			);
		} else if ( type === 'flat_sale' ) {
			lines.push(
				/* translators: %s: flat sale price */
				sprintf( __( 'Flat %s', 'dealpulse' ), amount )
			);
		} else {
			lines.push(
				/* translators: %s: discount amount */
				sprintf( __( '%s Off', 'dealpulse' ), amount )
			);
		}
	}

	const inventoryEnabled =
		isSettingEnabled( inventory.inventory_enabled ) ||
		inventory.inventory_enabled === 'yes';
	const quantityMode = inventory.quantity_mode || 'custom';

	if ( inventoryEnabled && quantityMode === 'custom' ) {
		const amount = inventory.quantity_amount ?? 0;
		lines.push(
			/* translators: %d: custom stock quantity */
			sprintf( __( 'Inventory: Custom Stock (%d)', 'dealpulse' ), amount )
		);
	}

	return lines.length > 0 ? lines : [ '—' ];
}

function isActiveStatus( status ) {
	const value = String( status );
	return value === 'active' || value === '1';
}

export default function DealListTable( {
	deals,
	loading,
	onRefresh,
	actionLocale = '',
	onActionError,
	onDelete,
	onBulkDelete,
	onDuplicate,
	onToggleStatus,
} ) {
	const navigate = useNavigate();
	const listConfig = getDealListConfig();
	const bulkActions = listConfig.bulk_actions || [];
	const toolbarActions = listConfig.toolbar_actions || [];
	const refreshedIdsRef = useRef( new Set() );
	const refreshingRef = useRef( false );

	const autoRefreshOnEnd = listConfig.auto_refresh_on_end !== false;

	const [ statusFilter, setStatusFilter ] = useState( 'all' );
	const STATUS_OPTIONS = [
		{ value: 'all', label: __( 'All', 'dealpulse' ) },
		{ value: 'active', label: __( 'Active', 'dealpulse' ) },
		{ value: 'inactive', label: __( 'Inactive', 'dealpulse' ) },
	];
	const [ search, setSearch ] = useState( '' );
	const [ selected, setSelected ] = useState( [] );

	const counts = useMemo( () => {
		const active = deals.filter( ( c ) =>
			isActiveStatus( c.status )
		).length;
		const inactive = deals.length - active;
		return {
			all: deals.length,
			active,
			inactive,
		};
	}, [ deals ] );

	const filtered = useMemo( () => {
		let rows = deals;
		if ( statusFilter === 'active' ) {
			rows = deals.filter( ( r ) => isActiveStatus( r.status ) );
		} else if ( statusFilter !== 'all' ) {
			rows = deals.filter( ( r ) => ! isActiveStatus( r.status ) );
		}
		const q = search.trim().toLowerCase();
		if ( q ) {
			rows = rows.filter(
				( r ) =>
					( r.title || '' ).toLowerCase().includes( q ) ||
					( r.event || '' ).toLowerCase().includes( q ) ||
					( r.category || '' ).toLowerCase().includes( q ) ||
					String( r.priority ?? '' ).includes( q )
			);
		}
		return rows;
	}, [ deals, statusFilter, search ] );

	const filteredIds = useMemo(
		() => new Set( filtered.map( ( row ) => row.id ) ),
		[ filtered ]
	);

	const selectedVisible = useMemo(
		() => selected.filter( ( id ) => filteredIds.has( id ) ),
		[ selected, filteredIds ]
	);

	useEffect( () => {
		if ( ! autoRefreshOnEnd || ! onRefresh || loading ) {
			return undefined;
		}

		const checkExpired = () => {
			if ( refreshingRef.current ) {
				return;
			}
			const nowMs = getStoreNowMs();
			let shouldRefresh = false;

			deals.forEach( ( row ) => {
				const id = row.id;
				if ( refreshedIdsRef.current.has( id ) ) {
					return;
				}
				const { status, endMs } = getDealRuntimeMeta( row, nowMs );
				if ( status === 'running' && endMs && endMs <= nowMs ) {
					shouldRefresh = true;
					refreshedIdsRef.current.add( id );
				}
			} );

			if ( shouldRefresh ) {
				refreshingRef.current = true;
				onRefresh();
			}
		};

		checkExpired();
		const timer = window.setInterval( checkExpired, 1000 );
		return () => window.clearInterval( timer );
	}, [ autoRefreshOnEnd, deals, loading, onRefresh ] );

	useEffect( () => {
		if ( ! loading ) {
			refreshingRef.current = false;
		}
	}, [ loading ] );

	useEffect( () => {
		setSelected( [] );
	}, [ statusFilter, search ] );

	useEffect( () => {
		const dealIds = new Set( deals.map( ( row ) => row.id ) );
		setSelected( ( prev ) => {
			const next = prev.filter( ( id ) => dealIds.has( id ) );
			return next.length === prev.length ? prev : next;
		} );
	}, [ deals ] );

	const selectedCount = selectedVisible.length;
	const allSelected =
		filtered.length > 0 && selectedVisible.length === filtered.length;
	const someSelected = selectedVisible.length > 0 && ! allSelected;

	const toggleAll = () => {
		if ( allSelected ) {
			setSelected( [] );
		} else {
			setSelected( filtered.map( ( r ) => r.id ) );
		}
	};

	const toggleOne = ( id ) => {
		setSelected( ( prev ) =>
			prev.includes( id )
				? prev.filter( ( x ) => x !== id )
				: [ ...prev, id ]
		);
	};

	const clearSelection = () => setSelected( [] );

	const handleBulkAction = ( action ) => {
		if ( ! selectedVisible.length ) {
			return;
		}

		if ( action.id === 'delete' && onBulkDelete ) {
			onBulkDelete( selectedVisible );
			return;
		}
		// Actions registered by an add-on are handled by that add-on.
		doAction( 'wpextDealpulse.dealListAction', action, selectedVisible, {
			refresh: onRefresh,
			locale: actionLocale,
			onError: onActionError,
		} );
	};

	const handleToolbarAction = ( action ) => {
		doAction( 'wpextDealpulse.dealListAction', action, [], {
			refresh: onRefresh,
			locale: actionLocale,
			onError: onActionError,
		} );
	};

	const rowActions = ( row ) => [
		{
			title: __( 'Edit', 'dealpulse' ),
			onClick: () => navigate( `/deals/${ row.id }/schedule` ),
		},
		{
			title: isActiveStatus( row.status )
				? __( 'Deactivate', 'dealpulse' )
				: __( 'Activate', 'dealpulse' ),
			onClick: () => onToggleStatus( row ),
		},
		{
			title: __( 'Duplicate', 'dealpulse' ),
			onClick: () => onDuplicate( row ),
		},
		{
			title: __( 'Delete', 'dealpulse' ),
			onClick: () => onDelete( row ),
		},
	];

	const renderDealType = ( row ) => (
		<div className="wpext-dealpulse-deal-list__deal-meta">
			{ sprintf(
				/* translators: %s: schedule type label */
				__( 'Type: %s', 'dealpulse' ),
				scheduleTypeLabel( row.settings )
			) }
		</div>
	);

	return (
		<div className="wpext-dealpulse-deal-list">
			<div className="wpext-dealpulse-deal-list__header">
				<h2 className="wpext-dealpulse-deal-list__title">
					{ __( 'Deals', 'dealpulse' ) }
					<span className="wpext-dealpulse-deal-list__count">
						({ filtered.length } { __( 'Results', 'dealpulse' ) })
					</span>
				</h2>
			</div>

			<div className="wpext-dealpulse-deal-list__toolbar">
				<div className="wpext-dealpulse-deal-list__toolbar-left">
					<SelectControl
						value={ statusFilter }
						options={ STATUS_OPTIONS.map( ( o ) => ( {
							value: o.value,
							label: sprintf(
								'%s (%d)',
								o.label,
								'all' === o.value
									? counts.all
									: counts[ o.value ] || 0
							),
						} ) ) }
						onChange={ setStatusFilter }
						hideLabelFromVision
						__nextHasNoMarginBottom
					/>
				</div>
				<div className="wpext-dealpulse-deal-list__toolbar-right">
					{ toolbarActions.map( ( action ) => (
						<Button
							key={ action.id }
							variant="secondary"
							onClick={ () => handleToolbarAction( action ) }
						>
							{ action.label }
						</Button>
					) ) }
					<Button
						variant="secondary"
						icon={ update }
						onClick={ onRefresh }
						label={ __( 'Refresh', 'dealpulse' ) }
					>
						{ __( 'Refresh', 'dealpulse' ) }
					</Button>
				</div>
			</div>

			{ loading ? (
				<p className="wpext-dealpulse-deal-list__loading">
					<Spinner /> { __( 'Loading deals…', 'dealpulse' ) }
				</p>
			) : (
				<div className="wpext-dealpulse-deal-list__table-wrap">
					{ selectedCount > 0 && filtered.length > 0 ? (
						<div className="wpext-dealpulse-deal-list__bulk-bar">
							<div className="wpext-dealpulse-deal-list__bulk-left">
								<input
									type="checkbox"
									className="wpext-dealpulse-deal-list__bulk-check"
									checked={ allSelected }
									ref={ ( el ) => {
										if ( el ) {
											el.indeterminate = someSelected;
										}
									} }
									onChange={ toggleAll }
									aria-label={ __(
										'Select all',
										'dealpulse'
									) }
								/>
								<span className="wpext-dealpulse-deal-list__bulk-count">
									{ sprintf(
										/* translators: %d: number of selected deals */
										__(
											'%d items selected in the list',
											'dealpulse'
										),
										selectedCount
									) }
								</span>
								<Button
									variant="link"
									onClick={ clearSelection }
									className="wpext-dealpulse-deal-list__bulk-clear"
								>
									{ __( 'Clear All', 'dealpulse' ) }
								</Button>
							</div>
							<div className="wpext-dealpulse-deal-list__bulk-actions">
								{ bulkActions.map( ( action ) => (
									<Button
										key={ action.id }
										variant="secondary"
										className={
											action.id === 'delete'
												? 'is-destructive'
												: ''
										}
										onClick={ () =>
											handleBulkAction( action )
										}
									>
										{ action.id === 'delete' ? (
											<svg
												width="16"
												height="16"
												viewBox="0 0 18 18"
												fill="none"
												xmlns="http://www.w3.org/2000/svg"
											>
												<g clipPath="url(#clip0_3027_4916)">
													<path
														d="M9.31579 1.5C10.5816 1.5 11.6155 2.49307 11.6809 3.74264L11.6842 3.86842H15.1579C15.4195 3.86842 15.6316 4.0805 15.6316 4.34211C15.6316 4.58191 15.4534 4.7801 15.2222 4.81147L15.1579 4.81579H14.4891L13.7186 14.323C13.6189 15.5528 12.5918 16.5 11.3579 16.5H7.27364C6.03982 16.5 5.01268 15.5528 4.91297 14.323L4.14189 4.81579H3.47368C3.23388 4.81579 3.03569 4.63759 3.00432 4.40638L3 4.34211C3 4.1023 3.1782 3.90411 3.40941 3.87275L3.47368 3.86842H6.94737C6.94737 2.56038 8.00775 1.5 9.31579 1.5ZM13.539 4.81579H5.09259L5.85724 14.2464C5.91707 14.9843 6.53335 15.5526 7.27364 15.5526H11.3579C12.0982 15.5526 12.7145 14.9843 12.7743 14.2464L13.539 4.81579ZM7.89474 7.18421C8.13454 7.18421 8.33273 7.36241 8.3641 7.59362L8.36842 7.65789V12.7105C8.36842 12.9721 8.15635 13.1842 7.89474 13.1842C7.65493 13.1842 7.45674 13.006 7.42538 12.7748L7.42105 12.7105V7.65789C7.42105 7.39629 7.63313 7.18421 7.89474 7.18421ZM10.7368 7.18421C10.9767 7.18421 11.1748 7.36241 11.2062 7.59362L11.2105 7.65789V12.7105C11.2105 12.9721 10.9985 13.1842 10.7368 13.1842C10.497 13.1842 10.2988 13.006 10.2675 12.7748L10.2632 12.7105V7.65789C10.2632 7.39629 10.4752 7.18421 10.7368 7.18421ZM9.31579 2.44737C8.56367 2.44737 7.94801 3.03168 7.89802 3.77113L7.89474 3.86842H10.7368L10.7336 3.77113C10.6836 3.03168 10.0679 2.44737 9.31579 2.44737Z"
														fill="#353030"
													></path>
												</g>
												<defs>
													<clipPath id="clip0_3027_4916">
														<rect
															width="18"
															height="18"
															fill="white"
														></rect>
													</clipPath>
												</defs>
											</svg>
										) : null }
										{ action.label }
									</Button>
								) ) }
							</div>
						</div>
					) : null }

					<table className="wpext-dealpulse-deal-list__table widefat">
						<thead>
							<tr>
								<th className="wpext-dealpulse-deal-list__col-select">
									{ selectedCount === 0 ? (
										<input
											type="checkbox"
											checked={ allSelected }
											ref={ ( el ) => {
												if ( el ) {
													el.indeterminate =
														someSelected;
												}
											} }
											onChange={ toggleAll }
											aria-label={ __(
												'Select all',
												'dealpulse'
											) }
										/>
									) : null }
								</th>
								<th>{ __( 'Name', 'dealpulse' ) }</th>
								<th>{ __( 'Deal', 'dealpulse' ) }</th>
								<th>{ __( 'Deal', 'dealpulse' ) }</th>
								<th>{ __( 'Elements', 'dealpulse' ) }</th>
								<th>{ __( 'Status', 'dealpulse' ) }</th>
								<th>{ __( 'Timer', 'dealpulse' ) }</th>
								<th>{ __( 'Priority', 'dealpulse' ) }</th>
							</tr>
						</thead>
						<tbody>
							{ filtered.length === 0 ? (
								<tr>
									<td colSpan={ 8 }>
										{ __(
											'No deals match your filters.',
											'dealpulse'
										) }
									</td>
								</tr>
							) : (
								filtered.map( ( row ) => (
									<tr
										key={ row.id }
										className={
											selected.includes( row.id )
												? 'is-selected'
												: ''
										}
									>
										<td className="wpext-dealpulse-deal-list__col-select">
											<div className="wpext-dealpulse-deal-list__row-select">
												<input
													type="checkbox"
													checked={ selected.includes(
														row.id
													) }
													onChange={ () =>
														toggleOne( row.id )
													}
													aria-label={ row.title }
												/>
												<DropdownMenu
													icon={ moreVertical }
													label={ __(
														'Actions',
														'dealpulse'
													) }
													controls={ rowActions(
														row
													) }
												/>
											</div>
										</td>
										<td>
											<DpLink
												type="router-link"
												to={ `/deals/${ row.id }/schedule` }
												className="wpext-dealpulse-deal-list__name"
											>
												<strong>{ row.title }</strong>
											</DpLink>
										</td>
										<td>{ renderDealType( row ) }</td>
										<td className="wpext-dealpulse-deal-list__col-deal">
											{ dealInfo( row.settings ).map(
												( line, i ) => (
													<div key={ i }>
														{ line }
													</div>
												)
											) }
										</td>
										<td className="wpext-dealpulse-deal-list__col-elements">
											<ElementTags
												settings={ row.settings }
											/>
										</td>
										<td className="wpext-dealpulse-deal-list__col-status">
											<DealStatusBadge row={ row } />
										</td>
										<td className="wpext-dealpulse-deal-list__col-timer">
											<DealTimerBadge row={ row } />
										</td>
										<td className="wpext-dealpulse-deal-list__col-priority">
											{ row.priority }
										</td>
									</tr>
								) )
							) }
						</tbody>
					</table>
				</div>
			) }
		</div>
	);
}
