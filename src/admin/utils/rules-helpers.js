/**
 * Rule group helpers.
 */

export function createRuleId() {
	return `rule${ Math.random().toString( 36 ).slice( 2, 10 ) }`;
}

export function createGroupId( index ) {
	return `group${ index }`;
}

export function defaultRuleGroups() {
	const ruleId = createRuleId();
	return {
		group0: {
			[ ruleId ]: {
				rule_type: 'general_always',
				operator: '',
				condition: '',
			},
		},
	};
}

export function normalizeGroups( rules ) {
	if ( ! rules || typeof rules !== 'object' || Array.isArray( rules ) ) {
		return defaultRuleGroups();
	}

	const cleaned = {};

	Object.entries( rules ).forEach( ( [ groupId, group ] ) => {
		if ( ! group || typeof group !== 'object' || Array.isArray( group ) ) {
			return;
		}

		const validRules = {};

		Object.entries( group ).forEach( ( [ ruleId, rule ] ) => {
			if (
				rule &&
				typeof rule === 'object' &&
				! Array.isArray( rule ) &&
				rule.rule_type
			) {
				validRules[ ruleId ] = rule;
			}
		} );

		if ( Object.keys( validRules ).length > 0 ) {
			cleaned[ groupId ] = validRules;
		}
	} );

	if ( Object.keys( cleaned ).length === 0 ) {
		return defaultRuleGroups();
	}

	return cleaned;
}

export function getRuleSummary( ruleType, rule, definitions ) {
	const def = definitions?.[ ruleType ];
	if ( ! def?.summary ) {
		return '';
	}
	if ( typeof def.summary === 'function' ) {
		return def.summary( rule );
	}
	return def.summary;
}
