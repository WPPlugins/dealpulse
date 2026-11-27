/**
 * Single deal — full-page editor.
 */
import { __ } from '@wordpress/i18n';
import { useCallback, useEffect, useMemo, useState } from '@wordpress/element';
import classNames from 'classnames';
import { Spinner } from '@wordpress/components';
import { useNavigate, useParams } from 'react-router-dom';
import { resolveActiveTab } from '../../utils/resolve-deal-tab';
import DealFullscreenShell from '../../components/deals/deal-fullscreen-shell';
import RulesPanel from '../../components/deals/rules-panel';
import SchemaFieldsPanel from '../../components/deals/schema-fields-panel';
import ElementsPanel from '../../components/deals/elements-panel';
import useDealFullscreen from '../../hooks/use-deal-fullscreen';
import useAdminNotices from '../../hooks/use-admin-notices';
import { getDealEditingState } from '../../utils/deal-editing';
import { useDealLang } from '../../hooks/use-deal-lang';
import {
	fetchDeal,
	fetchDealTabs,
	fetchRuleTypes,
	saveDeal,
} from '../../hooks/use-deals-api';

export default function DealSingle() {
	const { id, tabId: urlTabId } = useParams();
	const navigate = useNavigate();
	const dealId = parseInt( id, 10 );

	useDealFullscreen( true );
	const {
		enabled: langEnabled,
		locale,
		entries: langEntries,
		setLocale,
	} = useDealLang();
	const { blocking: blockingNotices } = useAdminNotices();
	const isBlocked =
		blockingNotices.length > 0 || ! getDealEditingState().allowed;

	const [ deal, setDeal ] = useState( null );
	const [ tabs, setTabs ] = useState( [] );
	const [ ruleTypes, setRuleTypes ] = useState( {
		groups: [],
		definitions: {},
	} );
	const [ activeTab, setActiveTab ] = useState( urlTabId || '' );
	const [ loading, setLoading ] = useState( true );
	const [ saving, setSaving ] = useState( false );
	const [ error, setError ] = useState( null );
	const [ notice, setNotice ] = useState( null );

	useEffect( () => {
		if ( isBlocked ) {
			navigate( '/deals', { replace: true } );
		}
	}, [ isBlocked, navigate ] );

	const load = useCallback( () => {
		if ( ! dealId || Number.isNaN( dealId ) ) {
			setError( __( 'Invalid deal.', 'dealpulse' ) );
			setLoading( false );
			return;
		}
		setLoading( true );
		setError( null );
		Promise.all( [
			fetchDeal( dealId, langEnabled ? locale : '' ),
			fetchDealTabs(),
			fetchRuleTypes(),
		] )
			.then( ( [ item, tabList, types ] ) => {
				const settings = { ...( item?.settings || {} ) };
				settings.schedule = {
					...( settings.schedule || {} ),
					priority: item?.priority ?? 10,
				};
				setDeal( { ...item, settings } );
				setTabs( Array.isArray( tabList ) ? tabList : [] );
				setRuleTypes( types || { groups: [], definitions: {} } );
			} )
			.catch( ( err ) =>
				setError(
					err?.message || __( 'Could not load deal.', 'dealpulse' )
				)
			)
			.finally( () => setLoading( false ) );
	}, [ dealId, locale, langEnabled ] );

	useEffect( () => {
		load();
	}, [ load ] );

	useEffect( () => {
		setActiveTab( urlTabId || '' );
	}, [ dealId ] );

	useEffect( () => {
		if ( ! tabs.length || ! dealId ) {
			return;
		}
		const resolved = resolveActiveTab( tabs, urlTabId || activeTab );
		if ( resolved !== activeTab ) {
			setActiveTab( resolved );
		}
		if ( urlTabId !== resolved ) {
			navigate( `/deals/${ dealId }/${ resolved }`, {
				replace: true,
			} );
		}
	}, [ tabs, urlTabId, dealId ] );

	const patchDeal = ( patch ) => {
		setError( null );
		setDeal( ( prev ) => ( { ...prev, ...patch } ) );
	};

	const patchTabSetting = ( tabId, fieldId, value, fieldDef ) => {
		setError( null );
		setDeal( ( prev ) => {
			const settings = { ...( prev?.settings || {} ) };
			const tabSettings = { ...( settings[ tabId ] || {} ) };
			tabSettings[ fieldId ] = value;
			settings[ tabId ] = tabSettings;
			const next = { ...prev, settings };
			if ( fieldDef?.deal_meta === 'priority' ) {
				next.priority = parseInt( value, 10 ) || 10;
			}
			return next;
		} );
	};

	const patchTabSettings = ( tabId, fieldsPatch, fieldDef ) => {
		setError( null );
		setDeal( ( prev ) => {
			const settings = { ...( prev?.settings || {} ) };
			const tabSettings = {
				...( settings[ tabId ] || {} ),
				...fieldsPatch,
			};
			settings[ tabId ] = tabSettings;
			const next = { ...prev, settings };
			if (
				fieldDef?.deal_meta === 'priority' &&
				Object.prototype.hasOwnProperty.call( fieldsPatch, 'priority' )
			) {
				next.priority = parseInt( fieldsPatch.priority, 10 ) || 10;
			}
			return next;
		} );
	};

	const getTabFieldValue = ( tabId, field ) => {
		if ( field?.deal_meta === 'priority' ) {
			return deal?.priority ?? deal?.settings?.[ tabId ]?.priority ?? 10;
		}
		return deal?.settings?.[ tabId ]?.[ field.id ];
	};

	const handleSave = async () => {
		if ( ! deal?.id ) {
			return;
		}
		setSaving( true );
		setNotice( null );
		setError( null );
		try {
			const payload = { ...deal };
			const saved = await saveDeal(
				deal.id,
				payload,
				langEnabled ? locale : ''
			);
			setDeal( saved );
			setError( null );
			setNotice( {
				status: 'success',
				message: __( 'Saved successfully', 'dealpulse' ),
			} );
			setTimeout( () => setNotice( null ), 3000 );
		} catch ( err ) {
			let msg = err?.message || __( 'Could not save deal.', 'dealpulse' );
			const fieldErrors = err?.data?.field_errors;
			if ( Array.isArray( fieldErrors ) && fieldErrors.length > 0 ) {
				msg += '\n' + fieldErrors.join( '\n' );
			}
			setError( msg );
		} finally {
			setSaving( false );
		}
	};

	const handleClose = () => {
		navigate( '/deals' );
	};

	const activeTabDef = tabs.find( ( t ) => t.id === activeTab );
	const isCanvasTab = useMemo(
		() => activeTab === 'rules' || activeTabDef?.layout === 'canvas',
		[ activeTab, activeTabDef ]
	);

	const { primaryTabs, rulesTab } = useMemo( () => {
		const rules = tabs.find( ( tab ) => tab.id === 'rules' );
		return {
			primaryTabs: tabs.filter( ( tab ) => tab.id !== 'rules' ),
			rulesTab: rules || null,
		};
	}, [ tabs ] );

	const handleTabClick = ( tab ) => {
		setActiveTab( tab.id );
		navigate( `/deals/${ dealId }/${ tab.id }` );
	};

	const renderNavItem = ( tab ) => (
		<button
			type="button"
			className={
				activeTab === tab.id
					? 'wpext-dealpulse-deal-fs__nav-item is-active'
					: 'wpext-dealpulse-deal-fs__nav-item'
			}
			onClick={ () => handleTabClick( tab ) }
		>
			{ tab.label }
		</button>
	);

	const sidebar = (
		<nav
			className="wpext-dealpulse-deal-fs__nav"
			aria-label={ __( 'Deal settings', 'dealpulse' ) }
		>
			<ul>
				{ primaryTabs.map( ( tab ) => (
					<li key={ tab.id }>{ renderNavItem( tab ) }</li>
				) ) }
			</ul>
			{ rulesTab ? (
				<div className="wpext-dealpulse-deal-fs__nav-rules">
					<ul>
						<li key={ rulesTab.id }>
							{ renderNavItem( rulesTab ) }
						</li>
					</ul>
				</div>
			) : null }
		</nav>
	);

	const renderTabPanel = () => {
		if ( ! activeTab ) {
			return (
				<p className="wpext-dealpulse-deal-fs__loading">
					<Spinner />
				</p>
			);
		}

		if ( activeTab === 'rules' ) {
			return (
				<div className="wpext-dealpulse-deal-fs__panel wpext-dealpulse-deal-fs__panel--rules">
					<RulesPanel
						rules={ deal?.rules }
						ruleTypes={ ruleTypes }
						onChange={ ( rules ) => patchDeal( { rules } ) }
						sharedNote={
							langEnabled
								? __(
										'Rules are shared across all languages. Changes apply to every locale variant.',
										'dealpulse'
								  )
								: ''
						}
					/>
				</div>
			);
		}

		if ( activeTab === 'elements' && activeTabDef?.sections?.length ) {
			return (
				<div className="wpext-dealpulse-deal-fs__panel wpext-dealpulse-deal-fs__panel--elements">
					<ElementsPanel
						sections={ activeTabDef.sections }
						values={ deal?.settings?.elements || {} }
						tabId="elements"
						getFieldValue={ ( field ) =>
							getTabFieldValue( 'elements', field )
						}
						onChange={ ( fieldId, value, field ) =>
							patchTabSetting( 'elements', fieldId, value, field )
						}
						onBatchChange={ ( fieldsPatch, field ) =>
							patchTabSettings( 'elements', fieldsPatch, field )
						}
					/>
				</div>
			);
		}

		if ( activeTabDef?.sections?.length ) {
			return (
				<div className="wpext-dealpulse-deal-fs__panel">
					<SchemaFieldsPanel
						tabId={ activeTab }
						sections={ activeTabDef.sections }
						values={ deal?.settings?.[ activeTab ] || {} }
						dealId={ deal?.id || 0 }
						getFieldValue={ ( field ) =>
							getTabFieldValue( activeTab, field )
						}
						onChange={ ( fieldId, value, field ) =>
							patchTabSetting( activeTab, fieldId, value, field )
						}
						onBatchChange={ ( fieldsPatch, field ) =>
							patchTabSettings( activeTab, fieldsPatch, field )
						}
					/>
				</div>
			);
		}

		return (
			<div className="wpext-dealpulse-deal-fs__panel wpext-dealpulse-deal-fs__panel--empty">
				<p className="description">
					{ __( 'No fields for this tab yet.', 'dealpulse' ) }
				</p>
			</div>
		);
	};

	if ( loading ) {
		return (
			<DealFullscreenShell
				title={ __( 'Loading…', 'dealpulse' ) }
				status="draft"
				onStatusChange={ () => {} }
				onClose={ handleClose }
				onSave={ handleSave }
				saving={ false }
				sidebar={ sidebar }
			>
				<p className="wpext-dealpulse-deal-fs__loading">
					<Spinner />
					{ __( 'Loading deal…', 'dealpulse' ) }
				</p>
			</DealFullscreenShell>
		);
	}

	if ( error && ! deal ) {
		return (
			<DealFullscreenShell
				title={ __( 'Error', 'dealpulse' ) }
				status="draft"
				onStatusChange={ () => {} }
				onClose={ handleClose }
				onSave={ handleSave }
				saving={ false }
				sidebar={ sidebar }
			>
				<p className="wpext-dealpulse-deals__error">{ error }</p>
			</DealFullscreenShell>
		);
	}

	const shell = (
		<DealFullscreenShell
			title={ deal?.title }
			onTitleChange={ ( title ) => patchDeal( { title } ) }
			priority={ deal?.priority ?? 10 }
			onPriorityChange={ ( priority ) => patchDeal( { priority } ) }
			status={ deal?.status || 'inactive' }
			onStatusChange={ ( status ) => patchDeal( { status } ) }
			onClose={ handleClose }
			onSave={ handleSave }
			saving={ saving }
			notice={ notice }
			sidebar={ sidebar }
		>
			<div className="wpext-dealpulse-deal-fs__editor">
				{ activeTabDef?.label ? (
					<div className="wpext-dealpulse-deal-fs__editor-toolbar">
						<h2 className="wpext-dealpulse-deal-fs__tab-heading">
							{ activeTabDef.label }
						</h2>
					</div>
				) : null }
				{ error ? (
					<p className="wpext-dealpulse-deals__error">{ error }</p>
				) : null }
				<div
					className={ classNames(
						'wpext-dealpulse-deal-fs__editor-body',
						isCanvasTab
							? 'wpext-dealpulse-deal-fs__editor-body--canvas'
							: 'wpext-dealpulse-deal-fs__editor-body--form'
					) }
				>
					<div
						className={
							isCanvasTab
								? 'wpext-dealpulse-deal-fs__canvas-panel'
								: 'wpext-dealpulse-deal-fs__settings-card'
						}
					>
						{ renderTabPanel() }
					</div>
				</div>
			</div>
		</DealFullscreenShell>
	);

	return shell;
}
