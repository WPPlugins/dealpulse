/**
 * Dependent field visibility (PHP depends_on → show/hide fields).
 */

function matchValue( actual, expected ) {
	if ( Array.isArray( expected ) ) {
		return expected.includes( actual );
	}
	if ( typeof expected === 'boolean' ) {
		return !! actual === expected;
	}
	if ( Array.isArray( actual ) ) {
		return (
			actual.includes( expected ) ||
			actual.map( String ).includes( String( expected ) )
		);
	}
	return String( actual ) === String( expected );
}

function matchRule( rule, values ) {
	if ( ! rule?.field ) {
		return true;
	}
	const actual = values?.[ rule.field ];
	const op = rule.operator || '==';

	if ( op === '!=' ) {
		return ! matchValue( actual, rule.value );
	}
	if ( op === 'contains' ) {
		if ( Array.isArray( actual ) ) {
			return actual.map( String ).includes( String( rule.value ) );
		}
		return false;
	}
	if ( op === 'in' && Array.isArray( rule.value ) ) {
		return rule.value.includes( actual );
	}

	return matchValue( actual, rule.value );
}

/**
 * @param {Object} field  Field schema.
 * @param {Object} values Flat values for current tab.
 * @return {boolean}
 */
export function isFieldVisible( field, values ) {
	if ( ! field?.depends_on ) {
		return true;
	}

	const rules = Array.isArray( field.depends_on )
		? field.depends_on
		: [ field.depends_on ];

	return rules.every( ( rule ) => matchRule( rule, values ) );
}
