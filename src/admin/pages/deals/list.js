/**
 * Deal listing */
import { __ } from '@wordpress/i18n';
import { useEffect, useMemo, useState } from '@wordpress/element';
import { Button } from '@wordpress/components';
import { useNavigate } from 'react-router-dom';
import DealShell from '../../components/deals/deal-shell';
import DealEditingBlocked from '../../components/deals/deal-editing-blocked';
import DealListTable from '../../components/deals/deal-list-table';
import useAdminNotices from '../../hooks/use-admin-notices';
import { getDealEditingState } from '../../utils/deal-editing';
import DeleteDealModal from '../../components/deals/delete-deal-modal';
import LanguageTabs from '../../components/deals/language-tabs';
import { useDealLang } from '../../hooks/use-deal-lang';
import {
	createDeal,
	deleteDeal,
	fetchDeals,
	saveDeal,
} from '../../hooks/use-deals-api';

export default function DealsList() {
	const navigate = useNavigate();
	const { blocking: blockingNotices } = useAdminNotices();
	const isBlocked =
		blockingNotices.length > 0 || ! getDealEditingState().allowed;
	const {
		enabled: langEnabled,
		locale,
		entries: langEntries,
		setLocale,
	} = useDealLang();

	const [ deals, setDeals ] = useState( [] );
	const [ loading, setLoading ] = useState( true );
	const [ error, setError ] = useState( null );
	const [ creating, setCreating ] = useState( false );
	const [ deleteTarget, setDeleteTarget ] = useState( null );
	const [ bulkDeleteIds, setBulkDeleteIds ] = useState( null );
	const [ deleting, setDeleting ] = useState( false );

	const load = () => {
		setLoading( true );
		setError( null );
		fetchDeals( langEnabled ? locale : '' )
			.then( ( list ) => setDeals( Array.isArray( list ) ? list : [] ) )
			.catch( ( err ) =>
				setError(
					err?.message || __( 'Could not load deals.', 'dealpulse' )
				)
			)
			.finally( () => setLoading( false ) );
	};

	useEffect( () => {
		load();
	}, [ locale, langEnabled ] );

	const handleAdd = async () => {
		setCreating( true );
		try {
			const created = await createDeal(
				{
					title: __( 'New deal', 'dealpulse' ),
				},
				langEnabled ? locale : ''
			);
			if ( created?.id ) {
				navigate( `/deals/${ created.id }/schedule` );
			} else {
				load();
			}
		} catch ( err ) {
			setError(
				err?.message || __( 'Could not create deal.', 'dealpulse' )
			);
		} finally {
			setCreating( false );
		}
	};

	const handleDeleteRequest = ( row ) => {
		setBulkDeleteIds( null );
		setDeleteTarget( row );
	};

	const handleBulkDeleteRequest = ( ids ) => {
		setDeleteTarget( null );
		setBulkDeleteIds( ids );
	};

	const handleDeleteCancel = () => {
		if ( ! deleting ) {
			setDeleteTarget( null );
			setBulkDeleteIds( null );
		}
	};

	const handleDeleteConfirm = async () => {
		setDeleting( true );
		setError( null );
		try {
			if ( bulkDeleteIds?.length ) {
				await Promise.all(
					bulkDeleteIds.map( ( id ) => deleteDeal( id ) )
				);
				setBulkDeleteIds( null );
			} else if ( deleteTarget?.id ) {
				await deleteDeal( deleteTarget.id );
				setDeleteTarget( null );
			}
			load();
		} catch ( err ) {
			setError(
				err?.message || __( 'Could not delete deal.', 'dealpulse' )
			);
		} finally {
			setDeleting( false );
		}
	};

	const handleDuplicate = async ( row ) => {
		try {
			const { id: _id, created_at, updated_at, ...rest } = row;
			await createDeal(
				{
					...rest,
					title: `${ row.title } (${ __( 'Copy', 'dealpulse' ) })`,
					status: 'inactive',
				},
				langEnabled ? locale : ''
			);
			load();
		} catch ( err ) {
			setError(
				err?.message || __( 'Could not duplicate deal.', 'dealpulse' )
			);
		}
	};

	const handleToggleStatus = async ( row ) => {
		const next = row.status === 'active' ? 'inactive' : 'active';
		try {
			await saveDeal(
				row.id,
				{ ...row, status: next },
				langEnabled ? locale : ''
			);
			load();
		} catch ( err ) {
			setError(
				err?.message || __( 'Could not update status.', 'dealpulse' )
			);
		}
	};

	const deleteModalOpen = !! deleteTarget || !! bulkDeleteIds?.length;

	const localeVariants = useMemo( () => {
		const map = {};
		langEntries.forEach( ( [ code ] ) => {
			map[ code ] = { status: 'inactive' };
		} );
		deals.forEach( ( row ) => {
			const variants = row.locale_variants || {};
			Object.entries( variants ).forEach( ( [ code, data ] ) => {
				if ( data?.status === 'active' ) {
					map[ code ] = { ...map[ code ], status: 'active' };
				}
			} );
		} );
		return map;
	}, [ deals, langEntries ] );

	return (
		<>
			<DealShell
				actions={
					<Button
						variant="primary"
						onClick={ handleAdd }
						isBusy={ creating }
						disabled={ creating || isBlocked }
					>
						{ __( 'Create Deal', 'dealpulse' ) }
					</Button>
				}
			>
				{ isBlocked ? (
					<DealEditingBlocked />
				) : (
					<>
						{ error && (
							<p className="wpext-dealpulse-deals__error">
								{ error }
							</p>
						) }
						{ langEnabled ? (
							<LanguageTabs
								entries={ langEntries }
								activeLocale={ locale }
								localeVariants={ localeVariants }
								onChange={ setLocale }
								className="wpext-dealpulse-deals__lang-tabs"
							/>
						) : null }
						<DealListTable
							deals={ deals }
							loading={ loading }
							onRefresh={ load }
							actionLocale={ langEnabled ? locale : '' }
							onActionError={ setError }
							onDelete={ handleDeleteRequest }
							onBulkDelete={ handleBulkDeleteRequest }
							onDuplicate={ handleDuplicate }
							onToggleStatus={ handleToggleStatus }
						/>
					</>
				) }
			</DealShell>
			<DeleteDealModal
				deal={ deleteTarget }
				bulkCount={ bulkDeleteIds?.length || 0 }
				isOpen={ deleteModalOpen }
				isDeleting={ deleting }
				onCancel={ handleDeleteCancel }
				onConfirm={ handleDeleteConfirm }
			/>
		</>
	);
}
