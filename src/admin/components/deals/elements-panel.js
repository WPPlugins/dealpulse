/**
 * Deal elements */
import { __ } from '@wordpress/i18n';
import { useEffect, useMemo, useState } from '@wordpress/element';
import { Button, CheckboxControl } from '@wordpress/components';
import classNames from 'classnames';
import { chevronDown, chevronUp, seen } from '@wordpress/icons';
import SchemaFieldsPanel from './schema-fields-panel';
import { applyFilters } from '@wordpress/hooks';
import ElementsLivePreviewDock, {
	getDockSections,
} from './elements-live-preview-dock';
import { resolveTabFieldValues } from '../../utils/resolve-field-values';

const ELEMENT_META = {
	timer: {
		visibilityKey: 'timer_visibility',
		subtitle: __( 'Single product page', 'dealpulse' ),
	},
	counter_bar: {
		visibilityKey: 'bar_visibility',
		subtitle: __(
			'Single product page · requires inventory goal',
			'dealpulse'
		),
	},
	product_cta: {
		visibilityKey: 'product_cta_visibility',
		subtitle: __( 'Optional product page content', 'dealpulse' ),
	},
};

function isShown( values, key ) {
	if ( ! key ) {
		return false;
	}
	return values?.[ key ] === 'show';
}

function stripDependsOnVisibility( field, visibilityKey ) {
	if ( ! visibilityKey || ! field?.depends_on ) {
		return field;
	}

	const rules = Array.isArray( field.depends_on )
		? field.depends_on
		: [ field.depends_on ];
	const next = rules.filter( ( rule ) => rule?.field !== visibilityKey );

	if ( next.length === rules.length ) {
		return field;
	}

	if ( ! next.length ) {
		const { depends_on, ...rest } = field;
		return rest;
	}

	return {
		...field,
		depends_on: next.length === 1 ? next[ 0 ] : next,
	};
}

function sectionForEdit( section, visibilityKey ) {
	let fields = section.fields || [];

	if ( visibilityKey ) {
		fields = fields
			.filter( ( f ) => f.id !== visibilityKey )
			.map( ( f ) => stripDependsOnVisibility( f, visibilityKey ) );
	}

	return {
		...section,
		fields,
	};
}

function ElementRow( {
	section,
	values,
	tabId,
	expanded,
	onToggleExpand,
	onChange,
	onBatchChange,
	getFieldValue,
	dockPreviewId,
	onDockPreviewChange,
} ) {
	// Rows registered by an add-on can pass visibility_key and subtitle in PHP.
	const meta = ELEMENT_META[ section.id ] || {
		visibilityKey: section.visibility_key || '',
		subtitle: section.subtitle || '',
	};
	const active = meta.visibilityKey
		? isShown( values, meta.visibilityKey )
		: false;
	const visibilityKey = meta.visibilityKey;
	const showCheckbox = !! visibilityKey;
	const usesDockPreview = Object.prototype.hasOwnProperty.call(
		getDockSections(),
		section.id
	);
	const dockOpen = dockPreviewId === section.id;

	const editSection = sectionForEdit( section, visibilityKey );

	useEffect( () => {
		if ( ! expanded ) {
			if ( dockOpen ) {
				onDockPreviewChange( null );
			}
		}
	}, [ expanded, dockOpen, onDockPreviewChange ] );

	const handleShowChange = ( checked ) => {
		onChange( visibilityKey, checked ? 'show' : 'hide' );
	};

	const handleExpand = () => {
		onToggleExpand();
	};

	const handleDockToggle = () => {
		onDockPreviewChange( dockOpen ? null : section.id );
	};

	const panelProps = {
		tabId,
		sections: [ editSection ],
		values,
		getFieldValue,
		onChange,
		onBatchChange,
		hideInlinePreviews: usesDockPreview,
	};

	return (
		<>
			<div
				className={ classNames(
					'wpext-dealpulse-elements-row',
					active && 'is-active',
					expanded && 'is-expanded'
				) }
			>
				<div className="wpext-dealpulse-elements-row__header">
					<div className="wpext-dealpulse-elements-row__main">
						<button
							type="button"
							className="wpext-dealpulse-elements-row__title"
							onClick={ handleExpand }
						>
							{ section.title }
						</button>
						{ meta.subtitle ? (
							<p className="wpext-dealpulse-elements-row__subtitle">
								{ meta.subtitle }
							</p>
						) : null }
					</div>

					<div className="wpext-dealpulse-elements-row__actions">
						{ showCheckbox ? (
							<CheckboxControl
								className="wpext-dealpulse-elements-row__show"
								label={ __( 'Show', 'dealpulse' ) }
								checked={ isShown( values, visibilityKey ) }
								onChange={ handleShowChange }
								__nextHasNoMarginBottom
							/>
						) : null }

						{ /* Extra row buttons from an add-on (for example a sticky bar preview). */ }
						{ applyFilters(
							'wpextDealpulse.elementRowActions',
							null,
							{ section, values, expanded }
						) }

						{ usesDockPreview && expanded ? (
							<Button
								variant={ dockOpen ? 'primary' : 'secondary' }
								className="wpext-dealpulse-elements-row__preview-btn"
								icon={ seen }
								onClick={ handleDockToggle }
							>
								{ dockOpen
									? __( 'Hide preview', 'dealpulse' )
									: __( 'Live preview', 'dealpulse' ) }
							</Button>
						) : null }

						<Button
							variant="secondary"
							className="wpext-dealpulse-elements-row__edit"
							onClick={ handleExpand }
							icon={ expanded ? chevronUp : chevronDown }
							label={
								expanded
									? __( 'Collapse', 'dealpulse' )
									: __( 'Edit', 'dealpulse' )
							}
							showTooltip
						/>
					</div>
				</div>

				{ expanded ? (
					<div className="wpext-dealpulse-elements-row__body">
						{ ( editSection.fields || [] ).length > 0 ? (
							<SchemaFieldsPanel { ...panelProps } />
						) : (
							<p className="description">
								{ __(
									'No settings for this element yet.',
									'dealpulse'
								) }
							</p>
						) }
					</div>
				) : null }
			</div>
		</>
	);
}

export default function ElementsPanel( {
	sections = [],
	values = {},
	tabId = 'elements',
	onChange,
	onBatchChange,
	getFieldValue,
} ) {
	const [ expandedId, setExpandedId ] = useState( null );
	const [ dockPreviewId, setDockPreviewId ] = useState( null );

	const rows = useMemo(
		() => ( Array.isArray( sections ) ? [ ...sections ] : [] ),
		[ sections ]
	);

	const dockTabValues = useMemo( () => {
		if ( ! dockPreviewId ) {
			return values;
		}

		const section = rows.find( ( row ) => row.id === dockPreviewId );
		if ( ! section ) {
			return values;
		}

		return resolveTabFieldValues( [ section ], values );
	}, [ dockPreviewId, rows, values ] );

	const handleToggleExpand = ( sectionId ) => {
		setExpandedId( ( prev ) => {
			if ( prev === sectionId ) {
				setDockPreviewId( null );
				return null;
			}
			if (
				Object.prototype.hasOwnProperty.call(
					getDockSections(),
					sectionId
				)
			) {
				setDockPreviewId( sectionId );
			} else {
				setDockPreviewId( null );
			}
			return sectionId;
		} );
	};

	const handleDockPreviewChange = ( sectionId ) => {
		setDockPreviewId( sectionId );
	};

	return (
		<div className="wpext-dealpulse-elements">
			<p className="wpext-dealpulse-elements__intro description">
				{ __(
					'Choose which elements appear on the storefront during this deal. Expand a row to edit details.',
					'dealpulse'
				) }
			</p>
			<div className="wpext-dealpulse-elements-list">
				{ rows.map( ( section ) => (
					<ElementRow
						key={ section.id }
						section={ section }
						values={ values }
						tabId={ tabId }
						expanded={ expandedId === section.id }
						onToggleExpand={ () =>
							handleToggleExpand( section.id )
						}
						onChange={ onChange }
						onBatchChange={ onBatchChange }
						getFieldValue={ getFieldValue }
						dockPreviewId={ dockPreviewId }
						onDockPreviewChange={ handleDockPreviewChange }
					/>
				) ) }
			</div>

			{ dockPreviewId ? (
				<ElementsLivePreviewDock
					sectionId={ dockPreviewId }
					tabValues={ dockTabValues }
					onClose={ () => setDockPreviewId( null ) }
				/>
			) : null }
		</div>
	);
}
