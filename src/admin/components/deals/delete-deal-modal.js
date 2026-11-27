/**
 * Delete confirmation modal.
 */
import { __ } from '@wordpress/i18n';
import { Button, Modal } from '@wordpress/components';

export default function DeleteDealModal( {
	deal,
	bulkCount = 0,
	isOpen,
	isDeleting,
	onCancel,
	onConfirm,
} ) {
	if ( ! isOpen || ( ! deal && bulkCount < 1 ) ) {
		return null;
	}

	const title = deal?.title || __( '(no title)', 'dealpulse' );
	const isBulk = bulkCount > 0;

	return (
		<Modal
			title={
				isBulk
					? __( 'Delete Deals', 'dealpulse' )
					: __( 'Delete Deal', 'dealpulse' )
			}
			onRequestClose={ onCancel }
			className="wpext-dealpulse-delete-modal"
			isDismissible
			shouldCloseOnClickOutside
			shouldCloseOnEsc
		>
			<p className="wpext-dealpulse-delete-modal__message">
				{ isBulk ? (
					<>
						{ __( 'You are about to delete', 'dealpulse' ) }{ ' ' }
						<strong>{ bulkCount }</strong>{ ' ' }
						{ __( 'deals', 'dealpulse' ) }
					</>
				) : (
					<>
						{ __( 'You are about to delete', 'dealpulse' ) }{ ' ' }
						<strong>{ title }</strong>
					</>
				) }
				{ __(
					'. This action cannot be undone. Cancel to stop, Delete to proceed.',
					'dealpulse'
				) }
			</p>
			<div className="wpext-dealpulse-delete-modal__actions">
				<Button
					variant="tertiary"
					onClick={ onCancel }
					disabled={ isDeleting }
				>
					{ __( 'Cancel', 'dealpulse' ) }
				</Button>
				<Button
					className="wpext-dealpulse-delete-modal__confirm"
					variant="primary"
					isDestructive
					onClick={ onConfirm }
					isBusy={ isDeleting }
					disabled={ isDeleting }
				>
					{ __( 'Delete', 'dealpulse' ) }
				</Button>
			</div>
		</Modal>
	);
}
