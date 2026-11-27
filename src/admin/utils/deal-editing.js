/**
 * Deal editor state from PHP (filter wpext_dealpulse_deal_editing_state).
 *
 * DealPulse never locks the editor itself; extensions may.
 *
 * @return {{allowed: boolean, title: string, message: string, action_label: string, action_url: string}} State.
 */
export function getDealEditingState() {
	const state =
		typeof wpextDealpulseLocalize !== 'undefined' &&
		wpextDealpulseLocalize.deal_editing
			? wpextDealpulseLocalize.deal_editing
			: {};

	return {
		allowed: state.allowed !== false,
		title: state.title || '',
		message: state.message || '',
		action_label: state.action_label || '',
		action_url: state.action_url || '',
	};
}
