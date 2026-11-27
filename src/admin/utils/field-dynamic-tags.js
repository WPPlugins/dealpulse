/**
 * Whether a schema field supports Dynamic Tags.
 *
 * Enable on any text/textarea field in PHP:
 *   'dynamic_tags' => true
 *   // or
 *   'dealpulse_dynamic_tag' => true
 *
 * @param {Object} field Field schema.
 * @return {boolean}
 */
export function fieldUsesDynamicTags( field ) {
	if ( ! field ) {
		return false;
	}

	if ( field.dynamic_tags || field.dealpulse_dynamic_tag ) {
		return true;
	}

	// Context without explicit flag still means Dynamic Tags were enabled in PHP.
	if (
		field.dynamic_tag_context &&
		( field.type === 'text' || field.type === 'textarea' )
	) {
		return true;
	}

	return false;
}

/**
 * Ensure REST / cached tab schemas keep Dynamic Tags metadata.
 *
 * @param {Object} field Field schema.
 * @return {Object}
 */
export function normalizeDynamicTagField( field ) {
	if ( ! field || ! fieldUsesDynamicTags( field ) ) {
		return field;
	}

	return {
		...field,
		dynamic_tags: true,
		dealpulse_dynamic_tag: true,
	};
}

/**
 * @param {Object} field Field schema.
 * @return {string}
 */
export function getDynamicTagContext( field ) {
	return field?.dynamic_tag_context || 'deal';
}
