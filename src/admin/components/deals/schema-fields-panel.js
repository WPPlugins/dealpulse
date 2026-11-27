/**
 * PHP schema fields (depends_on visibility).
 */
import { __ } from '@wordpress/i18n';
import { applyFilters } from '@wordpress/hooks';
import {
	BaseControl,
	Button,
	CheckboxControl,
	SelectControl,
	TextControl,
	TextareaControl,
	ToggleControl,
} from '@wordpress/components';
import classNames from 'classnames';
import { isFieldVisible } from '../../utils/field-visibility';
import { isSectionVisible } from '../../utils/section-visibility';
import {
	getFieldColClass,
	getRowLabel,
	groupFieldsIntoRows,
} from '../../utils/field-row-groups';
import {
	getResolvedFieldValue,
	resolveTabFieldValues,
} from '../../utils/resolve-field-values';
import StartScheduleControl, {
	buildRelativeStartPatch,
} from './start-schedule-control';
import PositionSliderControl, {
	RangeSliderControl,
} from './position-slider-control';
import DynamicTagsField from './dynamic-tags-field';
import InlineRadioControl from './inline-radio-control';
import CounterBarPreview from './counter-bar-preview';
import CounterTimerPreview from './counter-timer-preview';
import {
	fieldUsesDynamicTags,
	normalizeDynamicTagField,
} from '../../utils/field-dynamic-tags';
import { FieldLabelHelp, SectionLabelHelp } from '../field-label-help';
import OptionsSearchMultiselect from './options-search-multiselect';
import { getStoreClockMeta } from '../../utils/store-clock';

function formatTimeInputValue( value ) {
	if ( ! value || typeof value !== 'string' ) {
		return '';
	}
	const parts = value.trim().split( ':' );
	if ( parts.length < 2 ) {
		return value;
	}
	return `${ String( parts[ 0 ] ).padStart( 2, '0' ) }:${ String(
		parts[ 1 ]
	).padStart( 2, '0' ) }`;
}

function normalizeTimeSaveValue( value ) {
	if ( ! value || typeof value !== 'string' ) {
		return value;
	}
	const trimmed = value.trim();
	if ( /^\d{2}:\d{2}$/.test( trimmed ) ) {
		return `${ trimmed }:00`;
	}
	return trimmed;
}

function StoreTimeNotice() {
	const meta = getStoreClockMeta();
	if ( ! meta ) {
		return null;
	}

	const label = meta.timezone
		? `${ meta.timezone } (${ meta.offset || meta.timezone })`
		: meta.offset || 'UTC';

	return (
		<p className="description wpext-dealpulse-store-time-notice">
			{ __(
				'All schedule dates and times use your WordPress store timezone.',
				'dealpulse'
			) }{ ' ' }
			<strong>
				{ __( 'Current store time:', 'dealpulse' ) } { meta.mysql } (
				{ label })
			</strong>
		</p>
	);
}

function getFieldTooltip( field ) {
	return field?.tooltip || field?.description || '';
}

function getFieldVisibleHelp( field ) {
	if ( field?.help ) {
		return field.help;
	}
	if ( field?.tooltip && field?.description ) {
		return field.description;
	}
	return '';
}

function FieldVisibleHelp( { field } ) {
	const help = getFieldVisibleHelp( field );
	if ( ! help ) {
		return null;
	}

	return (
		<p className="description wpext-dealpulse-deal-field__desc">{ help }</p>
	);
}

function ShowHideControl( { field, value, onChange, hideLabel } ) {
	const current = getResolvedFieldValue( field, { [ field.id ]: value } );
	return (
		<div className="wpext-dealpulse-show-hide">
			{ [
				{ value: 'show', label: __( 'Show', 'dealpulse' ) },
				{ value: 'hide', label: __( 'Hide', 'dealpulse' ) },
			].map( ( opt ) => (
				<Button
					key={ opt.value }
					variant={ current === opt.value ? 'primary' : 'secondary' }
					onClick={ () => onChange( opt.value ) }
				>
					{ opt.label }
				</Button>
			) ) }
		</div>
	);
}

function YesNoControl( { field, value, onChange } ) {
	const current =
		getResolvedFieldValue( field, { [ field.id ]: value } ) || 'no';
	return (
		<div className="wpext-dealpulse-yes-no">
			{ [
				{ value: 'yes', label: __( 'Yes', 'dealpulse' ) },
				{ value: 'no', label: __( 'No', 'dealpulse' ) },
			].map( ( opt ) => (
				<Button
					key={ opt.value }
					variant={ current === opt.value ? 'primary' : 'secondary' }
					onClick={ () => onChange( opt.value ) }
				>
					{ opt.label }
				</Button>
			) ) }
		</div>
	);
}

function EnableControl( { field, value, onChange } ) {
	const current =
		getResolvedFieldValue( field, { [ field.id ]: value } ) || 'no';
	return (
		<CheckboxControl
			className="wpext-dealpulse-enable-field"
			label={ __( 'Enable', 'dealpulse' ) }
			hideLabelFromVision
			checked={ current === 'yes' }
			onChange={ ( checked ) => onChange( checked ? 'yes' : 'no' ) }
			__nextHasNoMarginBottom
		/>
	);
}

function ScheduleTypeControl( { field, value, onChange } ) {
	const current = value || 'one_time';

	return (
		<div className="wpext-dealpulse-schedule-type">
			{ ( field.options || [] ).map( ( opt ) => (
				<Button
					key={ opt.value }
					variant={ current === opt.value ? 'primary' : 'secondary' }
					onClick={ () => onChange( opt.value ) }
				>
					{ opt.label }
				</Button>
			) ) }
		</div>
	);
}

function SchemaField( {
	field,
	value,
	onChange,
	hideLabel,
	tabValues,
	onFieldChange,
	onBatchFieldChange,
	dealId,
} ) {
	field = normalizeDynamicTagField( field );

	const commonNext = {
		__next40pxDefaultSize: true,
		__nextHasNoMarginBottom: true,
	};
	const resolvedValue = getResolvedFieldValue( field, {
		[ field.id ]: value,
	} );
	const label = hideLabel ? undefined : field.label;
	const help = hideLabel
		? undefined
		: getFieldVisibleHelp( field ) ||
		  ( ! field.tooltip ? field.description : undefined );

	switch ( field.type ) {
		case 'help':
			return (
				<p className="wpext-dealpulse-deal-field__help description">
					<span
						className="dashicons dashicons-editor-help"
						aria-hidden
					/>
					{ field.description }
					{ field.help_url ? (
						<>
							{ ' ' }
							<a
								href={ field.help_url }
								target="_blank"
								rel="noreferrer"
							>
								{ __( 'Read Docs', 'dealpulse' ) }
							</a>
						</>
					) : null }
				</p>
			);
		case 'show_hide':
			return (
				<BaseControl label={ label } help={ help }>
					<ShowHideControl
						field={ field }
						value={ value }
						onChange={ onChange }
					/>
				</BaseControl>
			);
		case 'yes_no':
			return (
				<BaseControl label={ label } help={ help }>
					<YesNoControl
						field={ field }
						value={ value }
						onChange={ onChange }
					/>
				</BaseControl>
			);
		case 'enable':
			return (
				<EnableControl
					field={ field }
					value={ value }
					onChange={ onChange }
				/>
			);
		case 'schedule_type':
			return (
				<BaseControl label={ label } help={ help }>
					<ScheduleTypeControl
						field={ field }
						value={ value }
						onChange={ onChange }
					/>
				</BaseControl>
			);
		case 'relative_start':
			return (
				<StartScheduleControl
					scheduleValues={ tabValues || {} }
					onBatchFieldChange={ onBatchFieldChange }
				/>
			);
		case 'textarea':
			if ( fieldUsesDynamicTags( field ) ) {
				return (
					<DynamicTagsField
						field={ field }
						value={ value }
						onChange={ onChange }
						commonNext={ commonNext }
						hideLabel={ hideLabel }
					/>
				);
			}
			return (
				<TextareaControl
					label={ label }
					help={ help }
					value={ value ?? '' }
					rows={ field.rows || 4 }
					onChange={ onChange }
					{ ...commonNext }
				/>
			);
		case 'url':
			return (
				<TextControl
					type="url"
					label={ label }
					help={ help }
					placeholder={ field.placeholder || 'https://' }
					value={ value ?? '' }
					onChange={ onChange }
					{ ...commonNext }
				/>
			);
		case 'number': {
			const handleNumberChange = ( v ) => {
				onChange( v === '' ? '' : Number( v ) );
			};

			return (
				<TextControl
					type="number"
					label={ label }
					help={ help }
					value={ String( resolvedValue ?? '' ) }
					min={ field.min ?? undefined }
					max={ field.max ?? undefined }
					onChange={ handleNumberChange }
					{ ...commonNext }
				/>
			);
		}
		case 'date':
			return (
				<TextControl
					type="date"
					label={ label }
					help={ help }
					value={ resolvedValue ?? '' }
					min={ field.min || undefined }
					max={ field.max || undefined }
					onChange={ onChange }
					{ ...commonNext }
				/>
			);
		case 'time':
			return (
				<TextControl
					type="time"
					label={ label }
					help={ help }
					value={ formatTimeInputValue( resolvedValue ?? '' ) }
					min={ field.min || undefined }
					max={ field.max || undefined }
					step={ field.step || undefined }
					onChange={ ( nextValue ) =>
						onChange( normalizeTimeSaveValue( nextValue ) )
					}
					{ ...commonNext }
				/>
			);
		case 'toggle':
			return (
				<ToggleControl
					label={ label }
					help={ help }
					hideLabelFromVision={ hideLabel }
					checked={ !! value }
					onChange={ onChange }
				/>
			);
		case 'checkbox':
			return (
				<CheckboxControl
					label={ label }
					help={ help }
					checked={ !! value }
					onChange={ onChange }
				/>
			);
		case 'select':
			return (
				<SelectControl
					label={ label }
					help={ help }
					value={ resolvedValue ?? '' }
					options={ ( field.options || [] ).map( ( o ) => ( {
						label: o.label,
						value: o.value,
					} ) ) }
					onChange={ onChange }
					{ ...commonNext }
				/>
			);
		case 'multiselect': {
			const selected = Array.isArray( value ) ? value : [];
			return (
				<BaseControl label={ label } help={ help }>
					<select
						className="wpext-dealpulse-deal-field__multiselect"
						multiple
						value={ selected }
						onChange={ ( e ) => {
							const opts = Array.from(
								e.target.selectedOptions,
								( o ) => o.value
							);
							onChange( opts );
						} }
						size={ Math.min(
							8,
							Math.max( 3, ( field.options || [] ).length )
						) }
					>
						{ ( field.options || [] ).map( ( o ) => (
							<option key={ o.value } value={ o.value }>
								{ o.label }
							</option>
						) ) }
					</select>
				</BaseControl>
			);
		}
		case 'options_search_multiselect':
			return (
				<OptionsSearchMultiselect
					field={ field }
					value={ value }
					onChange={ onChange }
					label={ label }
					help={ help }
				/>
			);
		case 'radio':
			return (
				<BaseControl
					label={ label }
					help={ help }
					className="wpext-dealpulse-radio-inline"
				>
					<InlineRadioControl
						field={ field }
						value={ resolvedValue ?? '' }
						onChange={ ( v ) => {
							onChange( v );
							if (
								field.id === 'start_mode' &&
								v === 'relative' &&
								onBatchFieldChange
							) {
								onBatchFieldChange(
									buildRelativeStartPatch(
										tabValues || {},
										tabValues?.start_offset_preset || '1',
										tabValues?.start_offset_hours ?? 0,
										tabValues?.start_offset_minutes ?? 0
									)
								);
							}
						} }
					/>
				</BaseControl>
			);
		case 'position_slider':
			return (
				<PositionSliderControl
					field={ field }
					value={ resolvedValue }
					onChange={ onChange }
					tabValues={ tabValues }
					hideLabel={ hideLabel }
				/>
			);
		case 'range_slider':
			return (
				<RangeSliderControl
					field={ field }
					value={ resolvedValue }
					onChange={ onChange }
					hideLabel={ hideLabel }
				/>
			);
		case 'bar_preview':
			return <CounterBarPreview tabValues={ tabValues || {} } />;
		case 'timer_preview':
			return (
				<CounterTimerPreview
					tabValues={ tabValues || {} }
					fieldPrefix={ field.field_prefix || '' }
				/>
			);
		case 'color':
			return (
				<BaseControl label={ label } help={ help }>
					<div className="wpext-dealpulse-deal-field__color">
						<input
							type="color"
							value={
								value && /^#[0-9A-Fa-f]{6}$/i.test( value )
									? value
									: '#333333'
							}
							onChange={ ( e ) => onChange( e.target.value ) }
						/>
						<span className="description">
							{ __( 'Select Color', 'dealpulse' ) }
						</span>
						<TextControl
							value={ value ?? '' }
							onChange={ onChange }
							hideLabelFromVision
							{ ...commonNext }
						/>
					</div>
				</BaseControl>
			);
		case 'text':
			if ( fieldUsesDynamicTags( field ) ) {
				return (
					<DynamicTagsField
						field={ field }
						value={ value }
						onChange={ onChange }
						commonNext={ commonNext }
						hideLabel={ hideLabel }
					/>
				);
			}
			return (
				<TextControl
					label={ label }
					help={ help }
					placeholder={ field.placeholder }
					value={ value ?? '' }
					onChange={ onChange }
					{ ...commonNext }
				/>
			);
		default: {
			// Field types registered by an add-on render their own control.
			const custom = applyFilters(
				'wpextDealpulse.renderSchemaField',
				null,
				{
					field,
					value,
					onChange,
					tabValues,
					dealId,
					hideLabel,
				}
			);
			if ( custom ) {
				return custom;
			}

			return (
				<TextControl
					label={ label }
					help={ help }
					placeholder={ field.placeholder }
					value={ value ?? '' }
					onChange={ onChange }
					{ ...commonNext }
				/>
			);
		}
	}
}

export default function SchemaFieldsPanel( {
	tabId,
	sections,
	values,
	getFieldValue,
	onChange,
	onBatchChange,
	hideInlinePreviews = false,
	dealId = 0,
} ) {
	if ( ! sections?.length ) {
		return (
			<p className="description">
				{ __( 'No fields registered for this tab.', 'dealpulse' ) }
			</p>
		);
	}

	const tabValues = resolveTabFieldValues( sections, values || {} );
	const readValue = ( field ) => {
		if ( getFieldValue ) {
			const custom = getFieldValue( field );
			if ( custom !== null && custom !== undefined && custom !== '' ) {
				return custom;
			}
		}
		return getResolvedFieldValue( field, tabValues );
	};
	const handleBatchChange = ( fieldsPatch ) => {
		if ( onBatchChange ) {
			onBatchChange( fieldsPatch );
		}
	};

	return (
		<div className="wpext-dealpulse-deal-fields">
			{ tabId === 'schedule' ? <StoreTimeNotice /> : null }
			{ sections.map( ( section ) => {
				if ( ! isSectionVisible( section, tabValues ) ) {
					return null;
				}

				const fieldGroups = groupFieldsIntoRows(
					section.fields || [],
					tabValues
				);

				if ( ! fieldGroups.length ) {
					return null;
				}

				const showSectionHeader = section.title || section.description;

				return (
					<div
						key={
							section.id || section.title || section.schedule_type
						}
						className="wpext-dealpulse-deal-fields__section"
					>
						{ showSectionHeader ? (
							<>
								{ section.title ? (
									<h3 className="wpext-dealpulse-deal-fields__section-title">
										<SectionLabelHelp
											title={ section.title }
											description={ section.description }
										/>
									</h3>
								) : section.description ? (
									<p className="description wpext-dealpulse-deal-fields__section-desc">
										{ section.description }
									</p>
								) : null }
							</>
						) : null }
						<table className="wpext-dealpulse-deal-fields__table form-table">
							<tbody>
								{ groupFieldsIntoRows(
									section.fields || [],
									tabValues
								).map( ( group ) => {
									if ( group.type === 'row' ) {
										const rowKey = group.fields
											.map( ( f ) => f.id )
											.join( '-' );
										const rowLabel = getRowLabel(
											group.fields
										);
										const labelField = group.fields.find(
											( f ) => f.label
										);
										return (
											<tr
												key={ rowKey }
												className={ classNames(
													'wpext-dealpulse-deal-fields__row',
													'wpext-dealpulse-deal-fields__row--grid',
													group.rowClass
												) }
											>
												<th scope="row">
													{ rowLabel ? (
														<FieldLabelHelp
															label={ rowLabel }
															tooltip={
																labelField?.tooltip ||
																labelField?.description ||
																group.fields.find(
																	( f ) =>
																		f.tooltip ||
																		f.description
																)?.tooltip ||
																group.fields.find(
																	( f ) =>
																		f.description
																)?.description
															}
															htmlFor={
																labelField
																	? `camp-${ tabId }-${ labelField.id }`
																	: undefined
															}
														/>
													) : null }
												</th>
												<td>
													<div
														className={ classNames(
															'wpext-dealpulse-deal-fields__grid',
															`wpext-dealpulse-deal-fields__grid--${ group.fields.length }`
														) }
													>
														{ group.fields.map(
															( field ) => (
																<div
																	key={
																		field.id
																	}
																	className={ classNames(
																		'wpext-dealpulse-deal-fields__col',
																		getFieldColClass(
																			field
																		),
																		field.class
																	) }
																>
																	<SchemaField
																		field={
																			field
																		}
																		value={ readValue(
																			field
																		) }
																		onChange={ (
																			v
																		) =>
																			onChange(
																				field.id,
																				v,
																				field
																			)
																		}
																		hideLabel
																		tabValues={
																			tabValues
																		}
																		onFieldChange={ (
																			fieldId,
																			v
																		) =>
																			onChange(
																				fieldId,
																				v
																			)
																		}
																		onBatchFieldChange={
																			handleBatchChange
																		}
																		dealId={
																			dealId
																		}
																	/>
																</div>
															)
														) }
													</div>
												</td>
											</tr>
										);
									}

									const field = group.fields[ 0 ];

									if (
										( field.type === 'help' ||
											field.type === 'bar_preview' ||
											field.type === 'timer_preview' ) &&
										field.store === false
									) {
										if (
											hideInlinePreviews &&
											( field.type === 'bar_preview' ||
												field.type === 'timer_preview' )
										) {
											return null;
										}

										return (
											<tr
												key={ field.id }
												className="wpext-dealpulse-deal-fields__row wpext-dealpulse-deal-fields__row--help"
											>
												<td colSpan={ 2 }>
													<SchemaField
														field={ field }
														value=""
														onChange={ () => {} }
														hideLabel={
															field.type !==
																'bar_preview' &&
															field.type !==
																'timer_preview'
														}
														tabValues={ tabValues }
														dealId={ dealId }
													/>
												</td>
											</tr>
										);
									}

									const hideLabel = ! field.label;
									if ( hideLabel ) {
										return (
											<tr
												key={ field.id }
												className="wpext-dealpulse-deal-fields__row wpext-dealpulse-deal-fields__row--sub"
											>
												<td colSpan={ 2 }>
													<SchemaField
														field={ field }
														value={ readValue(
															field
														) }
														onChange={ ( v ) =>
															onChange(
																field.id,
																v,
																field
															)
														}
														hideLabel
														tabValues={ tabValues }
														onFieldChange={ (
															fieldId,
															v
														) =>
															onChange(
																fieldId,
																v
															)
														}
														onBatchFieldChange={
															handleBatchChange
														}
														dealId={ dealId }
													/>
												</td>
											</tr>
										);
									}

									return (
										<tr
											key={ field.id }
											className={ classNames(
												'wpext-dealpulse-deal-fields__row',
												field.row_class,
												field.class
											) }
										>
											<th scope="row">
												<FieldLabelHelp
													label={ field.label }
													tooltip={ getFieldTooltip(
														field
													) }
													htmlFor={ `camp-${ tabId }-${ field.id }` }
												/>
											</th>
											<td>
												<div
													className={ classNames(
														'wpext-dealpulse-deal-fields__col',
														getFieldColClass(
															field
														),
														field.class
													) }
												>
													<SchemaField
														field={ field }
														value={ readValue(
															field
														) }
														onChange={ ( v ) =>
															onChange(
																field.id,
																v,
																field
															)
														}
														hideLabel
														tabValues={ tabValues }
														onFieldChange={ (
															fieldId,
															v
														) =>
															onChange(
																fieldId,
																v
															)
														}
														onBatchFieldChange={
															handleBatchChange
														}
														dealId={ dealId }
													/>
													<FieldVisibleHelp
														field={ field }
													/>
												</div>
											</td>
										</tr>
									);
								} ) }
							</tbody>
						</table>
					</div>
				);
			} ) }
		</div>
	);
}
