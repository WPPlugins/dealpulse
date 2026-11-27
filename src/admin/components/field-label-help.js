/**
 * Label + description tooltip.
 */
import { Tooltip } from '@wordpress/components';

export function FieldHelpTooltip( { text, className = '' } ) {
	if ( ! text ) {
		return null;
	}

	return (
		<Tooltip text={ text }>
			<button
				type="button"
				className={ `wpext-dealpulse-field-help${
					className ? ` ${ className }` : ''
				}` }
				aria-label={ text }
			>
				<span
					className="dashicons dashicons-editor-help"
					aria-hidden="true"
				/>
			</button>
		</Tooltip>
	);
}

export function FieldLabelHelp( {
	label,
	description,
	tooltip,
	htmlFor,
	as = 'label',
	className = '',
} ) {
	if ( ! label ) {
		return null;
	}

	const tooltipText = tooltip || description;
	const Tag = as === 'label' ? 'label' : 'span';
	const labelProps = as === 'label' && htmlFor ? { htmlFor } : {};

	return (
		<span
			className={ `wpext-dealpulse-field-label${
				className ? ` ${ className }` : ''
			}` }
		>
			<Tag { ...labelProps }>{ label }</Tag>
			<FieldHelpTooltip text={ tooltipText } />
		</span>
	);
}

export function SectionLabelHelp( { title, description } ) {
	if ( ! title ) {
		return null;
	}

	return (
		<span className="wpext-dealpulse-section-label">
			{ title }
			<FieldHelpTooltip text={ description } />
		</span>
	);
}
