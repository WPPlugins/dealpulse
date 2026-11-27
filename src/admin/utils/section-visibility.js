/**
 * Section visibility (schedule type sections + depends_on).
 */
import { isFieldVisible } from './field-visibility';

/**
 * @param {Object} section Section schema.
 * @return {string|null}
 */
export function getSectionScheduleType( section ) {
	if ( section?.schedule_type ) {
		return section.schedule_type;
	}

	const id = section?.id || '';
	if ( id.startsWith( 'schedule_type_' ) ) {
		return id.replace( 'schedule_type_', '' );
	}

	return null;
}

/**
 * @param {Object} section   Section schema.
 * @param {Object} tabValues Flat tab values.
 * @return {boolean}
 */
export function isSectionVisible( section, tabValues ) {
	const scheduleType = getSectionScheduleType( section );
	if ( scheduleType ) {
		const current = tabValues?.schedule_type || 'one_time';
		return current === scheduleType;
	}

	return isFieldVisible( section, tabValues );
}
