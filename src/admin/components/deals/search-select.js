import { __ } from '@wordpress/i18n';
import { useState, useCallback, useEffect } from '@wordpress/element';
import { Spinner } from '@wordpress/components';

export default function SearchSelect( {
	value = '',
	onChange,
	fetchFn,
	emptyPlaceholder = __( 'Search…', 'dealpulse' ),
	addPlaceholder = __( 'Add another…', 'dealpulse' ),
	removeLabel = __( 'Remove', 'dealpulse' ),
} ) {
	const [ suggestions, setSuggestions ] = useState( [] );
	const [ loading, setLoading ] = useState( false );
	const [ input, setInput ] = useState( '' );
	const [ open, setOpen ] = useState( false );
	const [ selectedItems, setSelectedItems ] = useState( [] );

	const selectedIds = value
		? value
				.split( ',' )
				.map( ( s ) => s.trim() )
				.filter( Boolean )
		: [];

	useEffect( () => {
		if ( selectedIds.length > 0 ) {
			const missing = selectedIds.filter(
				( id ) => ! selectedItems.find( ( item ) => item.value === id )
			);
			if ( missing.length > 0 ) {
				fetchFn( { ids: missing.join( ',' ) } ).then( ( results ) => {
					setSelectedItems( ( prev ) => {
						const map = new Map(
							prev.map( ( p ) => [ p.value, p ] )
						);
						results.forEach( ( r ) => map.set( r.value, r ) );
						return Array.from( map.values() );
					} );
				} );
			}
		} else {
			setSelectedItems( [] );
		}
	}, [ value ] );

	const loadSuggestions = useCallback(
		async ( searchTerm ) => {
			setLoading( true );
			try {
				const results = await fetchFn( { search: searchTerm } );
				setSuggestions( results );
			} catch {
				setSuggestions( [] );
			} finally {
				setLoading( false );
			}
		},
		[ fetchFn ]
	);

	const handleInputChange = ( val ) => {
		setInput( val );
		if ( val.length >= 1 ) {
			loadSuggestions( val );
			setOpen( true );
		} else {
			setSuggestions( [] );
			setOpen( false );
		}
	};

	const addItem = ( item ) => {
		if ( ! selectedIds.includes( item.value ) ) {
			setSelectedItems( ( prev ) => [ ...prev, item ] );
			onChange( [ ...selectedIds, item.value ].join( ',' ) );
		}
		setInput( '' );
		setSuggestions( [] );
		setOpen( false );
	};

	const removeItem = ( id ) => {
		setSelectedItems( ( prev ) => prev.filter( ( p ) => p.value !== id ) );
		onChange( selectedIds.filter( ( s ) => s !== id ).join( ',' ) );
	};

	const handleFocus = () => {
		if ( input.length >= 1 && suggestions.length > 0 ) {
			setOpen( true );
		}
	};

	const handleBlur = () => {
		setTimeout( () => setOpen( false ), 200 );
	};

	return (
		<div style={ { position: 'relative' } }>
			{ selectedItems.length > 0 && (
				<div
					style={ {
						display: 'flex',
						flexWrap: 'wrap',
						gap: 4,
						marginBottom: 4,
					} }
				>
					{ selectedItems.map( ( item ) => (
						<span
							key={ item.value }
							style={ {
								display: 'inline-flex',
								alignItems: 'center',
								background: '#f0f0f1',
								borderRadius: 2,
								padding: '2px 8px',
								fontSize: 13,
								gap: 4,
							} }
						>
							{ item.label }
							<button
								type="button"
								onClick={ () => removeItem( item.value ) }
								style={ {
									border: 'none',
									background: 'none',
									cursor: 'pointer',
									padding: 0,
									fontSize: 14,
									lineHeight: 1,
									color: '#787c82',
								} }
								aria-label={ removeLabel }
							>
								×
							</button>
						</span>
					) ) }
				</div>
			) }
			<div style={ { position: 'relative' } }>
				<input
					type="text"
					className="components-text-control__input"
					value={ input }
					onChange={ ( e ) => handleInputChange( e.target.value ) }
					onFocus={ handleFocus }
					onBlur={ handleBlur }
					placeholder={
						selectedItems.length === 0
							? emptyPlaceholder
							: addPlaceholder
					}
					style={ { width: '100%' } }
				/>
				{ loading && (
					<span
						style={ {
							position: 'absolute',
							right: 8,
							top: '50%',
							transform: 'translateY(-50%)',
						} }
					>
						<Spinner />
					</span>
				) }
				{ open && suggestions.length > 0 && (
					<ul
						style={ {
							position: 'absolute',
							zIndex: 100,
							top: '100%',
							left: 0,
							right: 0,
							background: '#fff',
							border: '1px solid #ccc',
							maxHeight: 200,
							overflowY: 'auto',
							margin: 0,
							padding: 0,
							listStyle: 'none',
						} }
					>
						{ suggestions
							.filter(
								( item ) => ! selectedIds.includes( item.value )
							)
							.map( ( item ) => (
								<li
									key={ item.value }
									onMouseDown={ () => addItem( item ) }
									style={ {
										padding: '6px 12px',
										cursor: 'pointer',
										fontSize: 13,
									} }
								>
									{ item.label }
								</li>
							) ) }
					</ul>
				) }
			</div>
		</div>
	);
}
