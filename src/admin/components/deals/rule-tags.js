/**
 * Rule type tags (category-style pills).
 */
import { __ } from '@wordpress/i18n';
import { getDealRuleTags } from '../../utils/deal-rules-summary';

export default function RuleTags( { rules, ruleTypes } ) {
	const tags = getDealRuleTags( rules, ruleTypes );

	if ( ! tags.length ) {
		return (
			<span className="wpext-dealpulse-rule-tags__empty">
				{ __( 'Always', 'dealpulse' ) }
			</span>
		);
	}

	return (
		<div className="wpext-dealpulse-rule-tags">
			{ tags.map( ( tag ) => (
				<span key={ tag.id } className="wpext-dealpulse-rule-tags__tag">
					{ tag.label }
				</span>
			) ) }
		</div>
	);
}
