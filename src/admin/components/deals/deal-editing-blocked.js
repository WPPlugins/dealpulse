/**
 * Shown when deal editing is unavailable (blocking alerts, or an extension
 * returned allowed=false from wpext_dealpulse_deal_editing_state).
 */
import { __ } from '@wordpress/i18n';
import { Button } from '@wordpress/components';
import { getDealEditingState } from '../../utils/deal-editing';

export default function DealEditingBlocked() {
	const state = getDealEditingState();
	const fromExtension = ! state.allowed;

	const title =
		fromExtension && state.title
			? state.title
			: __( 'Deal editing is unavailable', 'dealpulse' );
	const message =
		fromExtension && state.message
			? state.message
			: __(
					'Resolve the alerts above before creating or editing deals.',
					'dealpulse'
			  );

	return (
		<div className="wpext-dealpulse-deal-blocked">
			<div className="wpext-dealpulse-deal-blocked__message">
				<h2>{ title }</h2>
				<p className="description">{ message }</p>
				{ fromExtension && state.action_label && state.action_url ? (
					<Button variant="primary" href={ state.action_url }>
						{ state.action_label }
					</Button>
				) : null }
			</div>
		</div>
	);
}
