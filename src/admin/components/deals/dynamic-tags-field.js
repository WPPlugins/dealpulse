/**
 * Text / textarea with inline Dynamic Tags trigger.
 */
import { useRef, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { BaseControl, Button } from '@wordpress/components';
import { tag } from '@wordpress/icons';
import DynamicTagsModal from './dynamic-tags-modal';
import { getDynamicTagContext } from '../../utils/field-dynamic-tags';

export default function DynamicTagsField( {
	field,
	value,
	onChange,
	commonNext = {},
	hideLabel = false,
} ) {
	const [ modalOpen, setModalOpen ] = useState( false );
	const inputRef = useRef( null );
	const label = hideLabel ? undefined : field.label;
	const help = hideLabel ? undefined : field.description;
	const context = getDynamicTagContext( field );
	const isTextarea = field.type === 'textarea';
	const stringValue = value ?? '';

	const handleInsert = ( token ) => {
		const el = inputRef.current;
		if ( el && typeof el.selectionStart === 'number' ) {
			const start = el.selectionStart;
			const end = el.selectionEnd;
			const next = `${ stringValue.slice(
				0,
				start
			) }${ token }${ stringValue.slice( end ) }`;
			onChange( next );
			requestAnimationFrame( () => {
				el.focus();
				const pos = start + token.length;
				el.setSelectionRange( pos, pos );
			} );
			return;
		}
		onChange( `${ stringValue }${ token }` );
	};

	const inputProps = {
		ref: inputRef,
		id: field.id ? `camp-field-${ field.id }` : undefined,
		className: 'wpext-dealpulse-dynamic-tags-field__input',
		value: stringValue,
		onChange: ( e ) => onChange( e.target.value ),
	};

	return (
		<>
			<BaseControl
				label={ label }
				help={ help }
				className="wpext-dealpulse-dynamic-tags-field"
			>
				<div className="wpext-dealpulse-dynamic-tags-field__wrap">
					{ isTextarea ? (
						<textarea { ...inputProps } rows={ field.rows || 4 } />
					) : (
						<input type="text" { ...inputProps } />
					) }
					<Button
						type="button"
						className="wpext-dealpulse-dynamic-tags-field__trigger"
						icon={ tag }
						onClick={ () => setModalOpen( true ) }
						aria-label={ __( 'Dynamic Tags', 'dealpulse' ) }
					>
						{ __( 'Tags', 'dealpulse' ) }
					</Button>
				</div>
			</BaseControl>
			<DynamicTagsModal
				isOpen={ modalOpen }
				onClose={ () => setModalOpen( false ) }
				context={ context }
				onSelect={ handleInsert }
			/>
		</>
	);
}
