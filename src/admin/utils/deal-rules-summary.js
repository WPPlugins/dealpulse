/**
 * Rule labels for deal list / elements summary.
 */
import { normalizeGroups } from './rules-helpers';

function getRuleTypeLabel( ruleType, ruleTypes ) {
	const groups = ruleTypes?.groups || [];
	for ( const group of groups ) {
		const match = ( group.options || [] ).find(
			( opt ) => opt.value === ruleType
		);
		if ( match?.label ) {
			return match.label;
		}
	}
	return ruleType.replace( /_/g, ' ' );
}

/**
 * @param {Object} rules     Deal rules groups.
 * @param {Object} ruleTypes Rule type registry from API.
 * @return {Array<{ id: string, label: string }>}
 */
export function getDealRuleTags( rules, ruleTypes ) {
	const groups = normalizeGroups( rules );
	const tags = [];
	const seen = new Set();

	Object.values( groups ).forEach( ( groupRules ) => {
		Object.values( groupRules || {} ).forEach( ( rule ) => {
			const type = rule?.rule_type;
			if ( ! type || seen.has( type ) ) {
				return;
			}
			seen.add( type );
			tags.push( {
				id: type,
				label: getRuleTypeLabel( type, ruleTypes ),
			} );
		} );
	} );

	return tags;
}

/**
 * @param {Object} rules Deal rules.
 * @return {number}
 */
export function countRuleGroups( rules ) {
	return Object.keys( normalizeGroups( rules ) ).length;
}
