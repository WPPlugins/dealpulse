/**
 * Element tags for deal list.
 */
import { getEnabledElementTags } from '../../utils/deal-elements';

export default function ElementTags( { settings } ) {
	const tags = getEnabledElementTags( settings );

	if ( ! tags.length ) {
		return <span className="wpext-dealpulse-element-tags__empty">—</span>;
	}

	return (
		<div className="wpext-dealpulse-element-tags">
			{ tags.map( ( tag ) => (
				<span
					key={ tag.id }
					className="wpext-dealpulse-element-tags__tag"
				>
					{ tag.label }
				</span>
			) ) }
		</div>
	);
}
