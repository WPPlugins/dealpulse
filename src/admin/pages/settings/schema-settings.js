/**
 * PHP-driven settings UI (sidebar tabs + sections). Data from GET /settings-ui.
 */
import { __ } from '@wordpress/i18n';
import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from '@wordpress/element';
import apiFetch from '@wordpress/api-fetch';
import {
	Button,
	Notice,
	TextControl,
	TextareaControl,
	ToggleControl,
	SelectControl,
	CheckboxControl,
	RadioControl,
	BaseControl,
} from '@wordpress/components';
import { MediaUpload, MediaUploadCheck } from '@wordpress/block-editor';
import { useParams } from 'react-router-dom';
import { isFieldVisible } from '../../utils/field-visibility';
import {
	getResolvedFieldValue,
	resolveTabFieldValues,
} from '../../utils/resolve-field-values';
import {
	FieldLabelHelp,
	SectionLabelHelp,
} from '../../components/field-label-help';

const SETTINGS_UI_PATH = 'wpext-dealpulse/v1/settings-ui';
const SAVE_SUCCESS_DISMISS_MS = 4000;

let apiMiddlewareReady = false;

function SaveFeedback( { notice } ) {
	if ( ! notice ) {
		return null;
	}

	if ( notice.status === 'success' ) {
		return (
			<p
				className="wpext-dealpulse-settings-ui__save-feedback wpext-dealpulse-settings-ui__save-feedback--success"
				role="status"
				aria-live="polite"
			>
				{ notice.message }
			</p>
		);
	}

	return (
		<div
			className="wpext-dealpulse-settings-ui__save-feedback wpext-dealpulse-settings-ui__save-feedback--error"
			role="alert"
		>
			<span
				className="wpext-dealpulse-settings-ui__save-feedback-icon"
				aria-hidden="true"
			>
				i
			</span>
			<p className="wpext-dealpulse-settings-ui__save-feedback-text">
				{ notice.message }
			</p>
		</div>
	);
}

/**
 * @param {unknown} raw
 * @return {{ key: string, label: string }[]}
 */
function normalizeSearchTokens( raw ) {
	if ( ! Array.isArray( raw ) ) {
		return [];
	}
	const out = [];
	for ( const item of raw ) {
		if ( item && typeof item === 'object' && item.key !== undefined ) {
			const key = String( item.key );
			const label = item.label !== undefined ? String( item.label ) : key;
			if ( key && label ) {
				out.push( { key, label } );
			}
		} else if ( item !== null && item !== undefined ) {
			const s = String( item );
			if ( s ) {
				out.push( { key: s, label: s } );
			}
		}
	}
	return out;
}

/**
 * Searchable multi-select + removable pills (options from schema).
 *
 * @param {Object} props
 * @param          props.field
 * @param          props.value
 * @param          props.onChange
 * @param          props.hideLabel
 */
function SearchMultiselectField( {
	field,
	value,
	onChange,
	hideLabel = false,
} ) {
	const selected = useMemo( () => normalizeSearchTokens( value ), [ value ] );
	const [ query, setQuery ] = useState( '' );
	const [ open, setOpen ] = useState( false );
	const wrapRef = useRef( null );
	const allowFree = !! field.allow_free_text;

	const selectedKeys = useMemo(
		() => new Set( selected.map( ( t ) => t.key.toLowerCase() ) ),
		[ selected ]
	);

	const suggestions = useMemo( () => {
		const q = query.trim().toLowerCase();
		return ( field.options || [] )
			.filter(
				( o ) => ! selectedKeys.has( String( o.value ).toLowerCase() )
			)
			.filter(
				( o ) =>
					! q ||
					String( o.label || '' )
						.toLowerCase()
						.includes( q )
			)
			.map( ( o ) => ( { key: String( o.value ), label: o.label } ) );
	}, [ field.options, query, selectedKeys ] );

	useEffect( () => {
		function onDoc( e ) {
			if ( wrapRef.current && ! wrapRef.current.contains( e.target ) ) {
				setOpen( false );
			}
		}
		document.addEventListener( 'mousedown', onDoc );
		return () => document.removeEventListener( 'mousedown', onDoc );
	}, [] );

	const addToken = ( token ) => {
		const k = String( token.key );
		const l = String( token.label || token.key );
		if ( selectedKeys.has( k.toLowerCase() ) ) {
			return;
		}
		onChange( [ ...selected, { key: k, label: l } ] );
		setQuery( '' );
		setOpen( false );
	};

	const removeToken = ( key ) => {
		onChange( selected.filter( ( t ) => t.key !== key ) );
	};

	const onKeyDown = ( e ) => {
		if ( e.key !== 'Enter' ) {
			return;
		}
		e.preventDefault();
		const q = query.trim();
		if ( ! q || ! allowFree ) {
			return;
		}
		addToken( { key: `free:${ q }`, label: q } );
	};

	const placeholder =
		field.placeholder || __( 'Search by name', 'dealpulse' );

	const showDropdown = open && suggestions.length > 0;

	return (
		<BaseControl
			className="wpext-dealpulse-search-multi"
			label={ hideLabel ? undefined : field.label }
			help={ hideLabel ? undefined : field.description }
		>
			<div ref={ wrapRef } className="wpext-dealpulse-search-multi__wrap">
				<div className="wpext-dealpulse-search-multi__input-row">
					<span
						className="wpext-dealpulse-search-multi__icon dashicons dashicons-search"
						aria-hidden
					/>
					<input
						type="text"
						className="wpext-dealpulse-search-multi__input"
						value={ query }
						placeholder={ placeholder }
						onChange={ ( e ) => {
							setQuery( e.target.value );
							setOpen( true );
						} }
						onFocus={ () => setOpen( true ) }
						onKeyDown={ onKeyDown }
						autoComplete="off"
					/>
				</div>
				{ showDropdown ? (
					<ul
						className="wpext-dealpulse-search-multi__dropdown"
						role="listbox"
					>
						{ suggestions.map( ( s ) => (
							<li key={ s.key } role="none">
								<button
									type="button"
									className="wpext-dealpulse-search-multi__suggest"
									onClick={ () => addToken( s ) }
								>
									{ s.label }
								</button>
							</li>
						) ) }
					</ul>
				) : null }
				<div className="wpext-dealpulse-search-multi__pills">
					{ selected.map( ( t ) => (
						<span
							key={ t.key }
							className="wpext-dealpulse-search-multi__pill"
						>
							<span className="wpext-dealpulse-search-multi__pill-label">
								{ t.label }
							</span>
							<button
								type="button"
								className="wpext-dealpulse-search-multi__pill-remove"
								onClick={ () => removeToken( t.key ) }
								aria-label={ __( 'Remove', 'dealpulse' ) }
							>
								×
							</button>
						</span>
					) ) }
				</div>
			</div>
		</BaseControl>
	);
}

function setupApiFetch() {
	if ( apiMiddlewareReady || typeof wpextDealpulseLocalize === 'undefined' ) {
		return;
	}
	const root = wpextDealpulseLocalize.rest_url || '/wp-json/';
	apiFetch.use( apiFetch.createRootURLMiddleware( root ) );
	apiFetch.use(
		apiFetch.createNonceMiddleware( wpextDealpulseLocalize.nonce )
	);
	apiMiddlewareReady = true;
}

function SchemaField( { field, value, onChange, hideLabel = false } ) {
	const commonNext = {
		__next40pxDefaultSize: true,
		__nextHasNoMarginBottom: true,
	};
	const label = hideLabel ? undefined : field.label;
	const help = hideLabel ? undefined : field.description;

	switch ( field.type ) {
		case 'textarea':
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
		case 'email':
		case 'url':
		case 'text':
			return (
				<TextControl
					type={
						field.type === 'email'
							? 'email'
							: field.type === 'url'
							? 'url'
							: 'text'
					}
					label={ label }
					help={ help }
					placeholder={ field.placeholder }
					value={ value ?? '' }
					onChange={ onChange }
					{ ...commonNext }
				/>
			);
		case 'password':
			return (
				<TextControl
					type="password"
					label={ label }
					help={ help }
					value={ value ?? '' }
					onChange={ onChange }
					{ ...commonNext }
				/>
			);
		case 'number':
			return (
				<TextControl
					type="number"
					label={ label }
					help={ help }
					value={ String( value ?? '' ) }
					min={ field.min }
					max={ field.max }
					step={ field.step }
					onChange={ ( v ) =>
						onChange( v === '' ? '' : Number( v ) )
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
		case 'select':
			return (
				<SelectControl
					label={ label }
					help={ help }
					value={ value ?? '' }
					options={ ( field.options || [] ).map( ( o ) => ( {
						label: o.label,
						value: o.value,
					} ) ) }
					onChange={ onChange }
					{ ...commonNext }
				/>
			);
		case 'radio':
			return (
				<BaseControl label={ label } help={ help }>
					<RadioControl
						selected={ value ?? '' }
						options={ ( field.options || [] ).map( ( o ) => ( {
							label: o.label,
							value: o.value,
						} ) ) }
						onChange={ onChange }
					/>
				</BaseControl>
			);
		case 'checkbox_group': {
			const selected = Array.isArray( value ) ? value : [];
			return (
				<BaseControl label={ label } help={ help }>
					{ ( field.options || [] ).map( ( o ) => (
						<CheckboxControl
							key={ o.value }
							label={ o.label }
							checked={ selected.includes( o.value ) }
							onChange={ ( checked ) => {
								if ( checked ) {
									onChange( [ ...selected, o.value ] );
								} else {
									onChange(
										selected.filter(
											( x ) => x !== o.value
										)
									);
								}
							} }
						/>
					) ) }
				</BaseControl>
			);
		}
		case 'search_multiselect':
			return (
				<SearchMultiselectField
					field={ field }
					value={ value }
					onChange={ onChange }
					hideLabel={ hideLabel }
				/>
			);
		case 'multiselect': {
			const selected = Array.isArray( value ) ? value : [];
			return (
				<BaseControl label={ label } help={ help }>
					<select
						className="wpext-dealpulse-settings-ui__multiselect"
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
		case 'color':
			return (
				<BaseControl label={ label } help={ help }>
					<input
						type="color"
						className="wpext-dealpulse-settings-ui__color"
						value={
							value && /^#[0-9A-Fa-f]{6}$/.test( value )
								? value
								: '#000000'
						}
						onChange={ ( e ) => onChange( e.target.value ) }
					/>
					<TextControl
						label={ __( 'Hex', 'dealpulse' ) }
						value={ value ?? '' }
						onChange={ onChange }
						{ ...commonNext }
					/>
				</BaseControl>
			);
		case 'image': {
			const imgId = value ? parseInt( value, 10 ) : 0;
			return (
				<BaseControl label={ label } help={ help }>
					<MediaUploadCheck>
						<MediaUpload
							onSelect={ ( media ) => onChange( media.id ) }
							allowedTypes={ [ 'image' ] }
							value={ imgId || undefined }
							render={ ( { open } ) => (
								<div className="wpext-dealpulse-settings-ui__image">
									{ imgId ? (
										<p className="description">
											{ __(
												'Attachment ID:',
												'dealpulse'
											) }{ ' ' }
											{ imgId }
										</p>
									) : null }
									<Button
										variant="secondary"
										onClick={ open }
									>
										{ __( 'Select image', 'dealpulse' ) }
									</Button>
									{ imgId ? (
										<Button
											isDestructive
											variant="link"
											onClick={ () => onChange( 0 ) }
										>
											{ __( 'Remove', 'dealpulse' ) }
										</Button>
									) : null }
								</div>
							) }
						/>
					</MediaUploadCheck>
				</BaseControl>
			);
		}
		case 'hidden':
			return null;
		case 'link_buttons':
			return (
				<BaseControl label={ label || undefined } help={ help }>
					<div className="wpext-dealpulse-settings-ui__link-buttons">
						{ ( field.buttons || [] ).map( ( btn, idx ) => (
							<Button
								key={ `${ btn.label }-${ idx }` }
								variant="secondary"
								href={ btn.url || '#' }
								target={
									btn.opens_in_new_tab ? '_blank' : undefined
								}
								rel={
									btn.opens_in_new_tab
										? 'noopener noreferrer'
										: undefined
								}
							>
								{ btn.label }
							</Button>
						) ) }
					</div>
				</BaseControl>
			);
		case 'html': {
			const allowedHtml = field.content || '';
			const block = (
				<div
					className="wpext-dealpulse-settings-ui__html"
					// HTML fields are schema-defined in PHP and sanitized with wp_kses_post before REST export.
					dangerouslySetInnerHTML={ { __html: allowedHtml } }
				/>
			);
			if ( field.label ) {
				return (
					<BaseControl label={ label } help={ help }>
						{ block }
					</BaseControl>
				);
			}
			return block;
		}
		default:
			return (
				<TextControl
					label={ label }
					help={ help }
					value={ value ?? '' }
					onChange={ onChange }
					{ ...commonNext }
				/>
			);
	}
}

function TabPanel( { tab, values, onFieldChange } ) {
	const subsections =
		Array.isArray( tab?.subsections ) && tab.subsections.length > 0
			? tab.subsections
			: null;

	const [ activeSubId, setActiveSubId ] = useState(
		() => subsections?.[ 0 ]?.id || ''
	);

	const subsectionIdsKey = useMemo( () => {
		if ( ! Array.isArray( tab?.subsections ) ) {
			return '';
		}
		return tab.subsections.map( ( s ) => String( s.id ?? '' ) ).join( '|' );
	}, [ tab?.subsections ] );

	useEffect( () => {
		if ( ! Array.isArray( tab?.subsections ) || ! tab.subsections.length ) {
			return;
		}
		const subs = tab.subsections;
		const ids = subs.map( ( s ) => s.id );
		setActiveSubId( ( prev ) =>
			ids.includes( prev ) ? prev : subs[ 0 ].id
		);
	}, [ tab?.slug, subsectionIdsKey ] );

	if ( ! tab ) {
		return (
			<Notice status="warning" isDismissible={ false }>
				{ __( 'Unknown settings tab.', 'dealpulse' ) }
			</Notice>
		);
	}

	const sectionsToRender = subsections
		? subsections.find( ( s ) => s.id === activeSubId )?.sections ?? []
		: tab.sections ?? [];

	const resolvedValues = useMemo(
		() => resolveTabFieldValues( sectionsToRender, values ),
		[ sectionsToRender, values ]
	);

	return (
		<div className="wpext-dealpulse-settings-ui__main">
			<h1 className="wpext-dealpulse-settings-ui__page-title">
				{ tab.label }
			</h1>
			{ subsections ? (
				<div
					className="wpext-dealpulse-settings-ui__subsection-tabs"
					role="tablist"
					aria-label={ __( 'Panel sections', 'dealpulse' ) }
				>
					{ subsections.map( ( sub ) => (
						<button
							key={ sub.id }
							type="button"
							className={
								'wpext-dealpulse-settings-ui__subsection-tab' +
								( activeSubId === sub.id ? ' is-active' : '' )
							}
							role="tab"
							aria-selected={ activeSubId === sub.id }
							onClick={ () => setActiveSubId( sub.id ) }
						>
							{ sub.label || sub.id }
						</button>
					) ) }
				</div>
			) : null }
			{ sectionsToRender.map( ( section ) => (
				<div
					key={ section.id }
					className="wpext-dealpulse-settings-ui__section"
				>
					{ section.title ? (
						<h2 className="wpext-dealpulse-settings-ui__section-title">
							<SectionLabelHelp
								title={ section.title }
								description={ section.description }
							/>
						</h2>
					) : section.description ? (
						<p className="wpext-dealpulse-settings-ui__section-desc">
							{ section.description }
						</p>
					) : null }
					<table className="wpext-dealpulse-settings-ui__table form-table">
						<tbody>
							{ section.fields.map( ( field ) => {
								if (
									! isFieldVisible( field, resolvedValues )
								) {
									return null;
								}

								if ( field.type === 'hidden' ) {
									return null;
								}

								if ( ! field.label ) {
									return (
										<tr key={ field.id }>
											<td colSpan={ 2 }>
												<SchemaField
													field={ field }
													value={ getResolvedFieldValue(
														field,
														resolvedValues
													) }
													onChange={ ( v ) =>
														onFieldChange(
															field.id,
															v
														)
													}
												/>
											</td>
										</tr>
									);
								}

								return (
									<tr key={ field.id }>
										<th scope="row">
											<FieldLabelHelp
												label={ field.label }
												description={
													field.description
												}
											/>
										</th>
										<td>
											<SchemaField
												field={ field }
												value={ getResolvedFieldValue(
													field,
													resolvedValues
												) }
												onChange={ ( v ) =>
													onFieldChange( field.id, v )
												}
												hideLabel
											/>
										</td>
									</tr>
								);
							} ) }
						</tbody>
					</table>
				</div>
			) ) }
		</div>
	);
}

/**
 * @param {Object}   props
 * @param {Array}    props.tabs
 * @param {Object}   props.values
 * @param {Function} props.setValues
 */
export default function SchemaSettings( { tabs, values, setValues } ) {
	const { tabSlug } = useParams();
	const [ saving, setSaving ] = useState( false );
	const [ notice, setNotice ] = useState( null );

	const activeTab = useMemo(
		() => ( tabs || [] ).find( ( t ) => t.slug === tabSlug ),
		[ tabs, tabSlug ]
	);

	const tabValues = useMemo(
		() =>
			values && tabSlug && values[ tabSlug ]
				? { ...values[ tabSlug ] }
				: {},
		[ values, tabSlug ]
	);

	const onFieldChange = useCallback(
		( fieldId, v ) => {
			if ( ! tabSlug ) {
				return;
			}
			setValues( ( prev ) => ( {
				...prev,
				[ tabSlug ]: {
					...( prev[ tabSlug ] || {} ),
					[ fieldId ]: v,
				},
			} ) );
		},
		[ setValues, tabSlug ]
	);

	const save = useCallback( () => {
		if ( ! tabSlug ) {
			return;
		}
		setSaving( true );
		setNotice( null );
		apiFetch( {
			path: SETTINGS_UI_PATH,
			method: 'POST',
			data: {
				tab: tabSlug,
				values: values[ tabSlug ] || {},
			},
		} )
			.then( ( res ) => {
				if ( res.values ) {
					setValues( res.values );
				}
				setNotice( {
					status: 'success',
					message: res.message || __( 'Saved.', 'dealpulse' ),
				} );
			} )
			.catch( ( err ) => {
				setNotice( {
					status: 'error',
					message:
						err?.data?.message ||
						err?.message ||
						__( 'Could not save settings.', 'dealpulse' ),
				} );
			} )
			.finally( () => setSaving( false ) );
	}, [ tabSlug, values, setValues ] );

	useEffect( () => {
		setupApiFetch();
	}, [] );

	useEffect( () => {
		if ( notice?.status !== 'success' ) {
			return undefined;
		}
		const timer = window.setTimeout( () => {
			setNotice( null );
		}, SAVE_SUCCESS_DISMISS_MS );
		return () => window.clearTimeout( timer );
	}, [ notice ] );

	return (
		<div className="wpext-dealpulse-settings-ui__content-pad">
			<TabPanel
				tab={ activeTab }
				values={ tabValues }
				onFieldChange={ onFieldChange }
			/>
			<div className="wpext-dealpulse-settings-ui__footer">
				<div className="wpext-dealpulse-settings-ui__footer-actions">
					<Button
						variant="primary"
						onClick={ save }
						disabled={ saving }
					>
						{ saving
							? __( 'Saving…', 'dealpulse' )
							: __( 'Save settings', 'dealpulse' ) }
					</Button>
					{ notice?.status === 'success' ? (
						<SaveFeedback notice={ notice } />
					) : null }
				</div>
				{ notice?.status === 'error' ? (
					<SaveFeedback notice={ notice } />
				) : null }
			</div>
		</div>
	);
}

export function useSettingsUiBootstrap() {
	const [ tabs, setTabs ] = useState( [] );
	const [ values, setValues ] = useState( {} );
	const [ loading, setLoading ] = useState( true );
	const [ error, setError ] = useState( null );

	useEffect( () => {
		setupApiFetch();
		let cancelled = false;
		setLoading( true );
		setError( null );
		apiFetch( { path: SETTINGS_UI_PATH } )
			.then( ( data ) => {
				if ( cancelled ) {
					return;
				}
				setTabs( Array.isArray( data.tabs ) ? data.tabs : [] );
				setValues(
					data.values && typeof data.values === 'object'
						? data.values
						: {}
				);
			} )
			.catch( ( err ) => {
				if ( ! cancelled ) {
					setError(
						err?.message ||
							__( 'Could not load settings UI.', 'dealpulse' )
					);
				}
			} )
			.finally( () => {
				if ( ! cancelled ) {
					setLoading( false );
				}
			} );
		return () => {
			cancelled = true;
		};
	}, [] );

	return { tabs, values, setValues, loading, error };
}
