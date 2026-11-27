/**
 * Horizontal radio options (Timer skin, alignment, etc.).
 */
import { Button } from '@wordpress/components';
import classNames from 'classnames';

export default function InlineRadioControl( { field, value, onChange } ) {
	const options = field?.options || [];
	const current = value ?? field?.default ?? '';

	return (
		<div
			className="wpext-dealpulse-inline-radio"
			role="radiogroup"
			aria-label={ field?.label || undefined }
		>
			{ options.map( ( opt ) => {
				const isActive = String( current ) === String( opt.value );

				return (
					<Button
						key={ opt.value }
						type="button"
						role="radio"
						aria-checked={ isActive }
						variant={ isActive ? 'primary' : 'secondary' }
						className={ classNames(
							'wpext-dealpulse-inline-radio__option'
						) }
						disabled={ !! opt.disabled }
						onClick={ () => onChange( opt.value ) }
					>
						{ opt.label }
					</Button>
				);
			} ) }
		</div>
	);
}
