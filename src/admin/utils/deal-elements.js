/**
 * Enabled storefront elements for deal list tags.
 */
import { __ } from '@wordpress/i18n';

export function isInventoryEnabled( settings = {} ) {
	const inventory = settings?.inventory || {};
	const value = inventory.inventory_enabled;
	return value === 'yes' || value === true || value === 1 || value === '1';
}

/**
 * @param {Record<string, unknown>} settings Deal settings.
 * @return {Array<{ id: string, label: string }>}
 */
export function getEnabledElementTags( settings = {} ) {
	const e = settings?.elements || {};
	const tags = [];

	if ( e.timer_visibility === 'show' ) {
		tags.push( {
			id: 'timer',
			label: __( 'Timer', 'dealpulse' ),
		} );
	}
	if ( e.bar_visibility === 'show' ) {
		tags.push( {
			id: 'bar',
			label: __( 'Bar', 'dealpulse' ),
		} );
	}
	if ( isInventoryEnabled( settings ) ) {
		tags.push( {
			id: 'inventory',
			label: __( 'Inventory', 'dealpulse' ),
		} );
	}
	if ( e.sticky_header_visibility === 'show' ) {
		tags.push( {
			id: 'sticky_header',
			label: __( 'Sticky Header', 'dealpulse' ),
		} );
	}
	if ( e.sticky_footer_visibility === 'show' ) {
		tags.push( {
			id: 'sticky_footer',
			label: __( 'Sticky Footer', 'dealpulse' ),
		} );
	}
	if ( e.custom_text_visibility === 'show' ) {
		tags.push( {
			id: 'custom_text',
			label: __( 'Custom Text', 'dealpulse' ),
		} );
	}

	return tags;
}
