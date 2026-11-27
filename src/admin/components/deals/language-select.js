import { __ } from '@wordpress/i18n';
import { useCallback, useMemo } from '@wordpress/element';
import { Button } from '@wordpress/components';
import { closeSmall } from '@wordpress/icons';

export default function MultiSelectChips( {
	value = '',
	onChange,
	options = {},
	emptyMessage = '',
	addPlaceholder = '',
} ) {
	const selected = useMemo(
		() =>
			value
				? value
						.split( ',' )
						.map( ( s ) => s.trim() )
						.filter( Boolean )
				: [],
		[ value ]
	);

	const available = useMemo(
		() =>
			Object.entries( options ).filter(
				( [ code ] ) => ! selected.includes( code )
			),
		[ options, selected ]
	);

	const handleAdd = useCallback(
		( code ) => {
			const next = [ ...selected, code ];
			onChange( next.join( ',' ) );
		},
		[ selected, onChange ]
	);

	const handleRemove = useCallback(
		( code ) => {
			const next = selected.filter( ( s ) => s !== code );
			onChange( next.join( ',' ) );
		},
		[ selected, onChange ]
	);

	if ( Object.keys( options ).length === 0 ) {
		const msg = emptyMessage || __( 'No options available.', 'dealpulse' );

		return (
			<p className="wpext-dealpulse-rules-builder__value-summary">
				{ msg }
			</p>
		);
	}

	const addText = addPlaceholder || __( 'Add…', 'dealpulse' );

	return (
		<div className="wpext-dealpulse-language-select">
			{ selected.length > 0 && (
				<ul className="wpext-dealpulse-language-select__selected">
					{ selected.map( ( code ) => (
						<li
							key={ code }
							className="wpext-dealpulse-language-select__chip"
						>
							<span>{ options[ code ] || code }</span>
							<Button
								icon={ closeSmall }
								label={ __( 'Remove', 'dealpulse' ) }
								onClick={ () => handleRemove( code ) }
								className="wpext-dealpulse-language-select__chip-remove"
								showTooltip
							/>
						</li>
					) ) }
				</ul>
			) }

			{ available.length > 0 ? (
				<select
					className="wpext-dealpulse-language-select__add"
					value=""
					onChange={ ( e ) => {
						if ( e.target.value ) {
							handleAdd( e.target.value );
						}
					} }
				>
					<option value="">{ addText }</option>
					{ available.map( ( [ code, label ] ) => (
						<option key={ code } value={ code }>
							{ label }
						</option>
					) ) }
				</select>
			) : null }
		</div>
	);
}
