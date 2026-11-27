/**
 * Searchable multi-select from static schema options (stores string[] values).
 */
import { __ } from '@wordpress/i18n';
import { useEffect, useMemo, useRef, useState } from '@wordpress/element';
import { BaseControl } from '@wordpress/components';

export default function OptionsSearchMultiselect( {
	field,
	value,
	onChange,
	label,
	help,
} ) {
	const selected = Array.isArray( value ) ? value.map( String ) : [];
	const [ query, setQuery ] = useState( '' );
	const [ open, setOpen ] = useState( false );
	const wrapRef = useRef( null );

	const options = field?.options || [];

	const optionMap = useMemo( () => {
		const map = new Map();
		options.forEach( ( o ) => {
			map.set( String( o.value ), String( o.label || o.value ) );
		} );
		return map;
	}, [ options ] );

	const selectedSet = useMemo(
		() => new Set( selected.map( ( s ) => s.toLowerCase() ) ),
		[ selected ]
	);

	const suggestions = useMemo( () => {
		const q = query.trim().toLowerCase();
		return options
			.filter(
				( o ) => ! selectedSet.has( String( o.value ).toLowerCase() )
			)
			.filter( ( o ) => {
				if ( ! q ) {
					return true;
				}
				const labelText = String( o.label || o.value ).toLowerCase();
				const valueText = String( o.value ).toLowerCase();
				return labelText.includes( q ) || valueText.includes( q );
			} );
	}, [ options, query, selectedSet ] );

	useEffect( () => {
		function onDoc( e ) {
			if ( wrapRef.current && ! wrapRef.current.contains( e.target ) ) {
				setOpen( false );
			}
		}
		document.addEventListener( 'mousedown', onDoc );
		return () => document.removeEventListener( 'mousedown', onDoc );
	}, [] );

	const addValue = ( slug ) => {
		const key = String( slug );
		if ( selectedSet.has( key.toLowerCase() ) ) {
			return;
		}
		onChange( [ ...selected, key ] );
		setQuery( '' );
		setOpen( false );
	};

	const removeValue = ( slug ) => {
		onChange( selected.filter( ( s ) => s !== slug ) );
	};

	const placeholder =
		field?.placeholder || __( 'Search product types…', 'dealpulse' );

	const showDropdown = open && suggestions.length > 0;

	return (
		<BaseControl
			className="wpext-dealpulse-search-multi"
			label={ label }
			help={ help }
		>
			<div ref={ wrapRef } className="wpext-dealpulse-search-multi__wrap">
				{ selected.length > 0 && (
					<div className="wpext-dealpulse-search-multi__pills">
						{ selected.map( ( slug ) => (
							<span
								key={ slug }
								className="wpext-dealpulse-search-multi__pill"
							>
								<span className="wpext-dealpulse-search-multi__pill-label">
									{ optionMap.get( slug ) || slug }
								</span>
								<button
									type="button"
									className="wpext-dealpulse-search-multi__pill-remove"
									onClick={ () => removeValue( slug ) }
									aria-label={ __( 'Remove', 'dealpulse' ) }
								>
									×
								</button>
							</span>
						) ) }
					</div>
				) }
				<div className="wpext-dealpulse-search-multi__input-row">
					<span
						className="wpext-dealpulse-search-multi__icon dashicons dashicons-search"
						aria-hidden
					/>
					<input
						type="text"
						className="wpext-dealpulse-search-multi__input"
						value={ query }
						placeholder={
							selected.length === 0
								? placeholder
								: __( 'Add another product type…', 'dealpulse' )
						}
						onChange={ ( e ) => {
							setQuery( e.target.value );
							setOpen( true );
						} }
						onFocus={ () => setOpen( true ) }
						autoComplete="off"
					/>
				</div>
				{ showDropdown ? (
					<ul
						className="wpext-dealpulse-search-multi__dropdown"
						role="listbox"
					>
						{ suggestions.map( ( o ) => (
							<li key={ o.value } role="none">
								<button
									type="button"
									className="wpext-dealpulse-search-multi__suggest"
									onClick={ () => addValue( o.value ) }
								>
									{ o.label }
								</button>
							</li>
						) ) }
					</ul>
				) : null }
			</div>
		</BaseControl>
	);
}
