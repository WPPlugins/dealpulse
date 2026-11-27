/**
 * Rules tab — summary tags + filters builder.
 */
import { __, sprintf } from '@wordpress/i18n';
import RulesBuilder from './rules-builder';
import RuleTags from './rule-tags';
import { countRuleGroups } from '../../utils/deal-rules-summary';

export default function RulesPanel( {
	rules,
	ruleTypes,
	onChange,
	sharedNote,
} ) {
	return (
		<div className="wpext-dealpulse-rules-panel">
			{ sharedNote ? (
				<p className="wpext-dealpulse-deal-fs__shared-note">
					{ sharedNote }
				</p>
			) : null }

			<div className="wpext-dealpulse-rules-panel__summary">
				<div className="wpext-dealpulse-rules-panel__summary-text">
					<strong>
						{ __( 'Conditional display rules', 'dealpulse' ) }
					</strong>
					<span className="description">
						{ sprintf(
							/* translators: %d: number of rule groups */
							__( '%d filter group(s)', 'dealpulse' ),
							countRuleGroups( rules )
						) }
					</span>
				</div>
				<RuleTags rules={ rules } ruleTypes={ ruleTypes } />
			</div>

			<RulesBuilder
				value={ rules }
				ruleTypes={ ruleTypes }
				onChange={ onChange }
			/>
		</div>
	);
}
