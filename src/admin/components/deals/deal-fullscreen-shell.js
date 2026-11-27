/**
 * Full-page deal editor shell.
 */
import { __ } from '@wordpress/i18n';
import { Button, FormToggle, TextControl } from '@wordpress/components';
import { FieldLabelHelp } from '../field-label-help';

export default function DealFullscreenShell( {
	title,
	onTitleChange,
	priority,
	onPriorityChange,
	status,
	onStatusChange,
	onClose,
	onSave,
	saving,
	notice,
	sidebar,
	children,
} ) {
	const isActive = status === 'active';
	const canEditTitle = typeof onTitleChange === 'function';

	return (
		<div className="wpext-dealpulse-deal-fs">
			<header className="wpext-dealpulse-deal-fs__header">
				<div className="wpext-dealpulse-deal-fs__header-left">
					{ canEditTitle ? (
						<TextControl
							className="wpext-dealpulse-deal-fs__title-input"
							value={ title || '' }
							onChange={ onTitleChange }
							placeholder={ __( 'Untitled deal', 'dealpulse' ) }
							hideLabelFromVision
							__next40pxDefaultSize
							__nextHasNoMarginBottom
						/>
					) : (
						<h1 className="wpext-dealpulse-deal-fs__title">
							{ title || __( 'Untitled deal', 'dealpulse' ) }
						</h1>
					) }
				</div>
				<div className="wpext-dealpulse-deal-fs__header-right">
					<div className="wpext-dealpulse-deal-fs__header-toolbar">
						{ typeof onPriorityChange === 'function' ? (
							<>
								<div className="wpext-dealpulse-deal-fs__toolbar-group wpext-dealpulse-deal-fs__priority">
									<FieldLabelHelp
										label={ __( 'Priority', 'dealpulse' ) }
										tooltip={ __(
											'Higher number wins when multiple deals match the same product.',
											'dealpulse'
										) }
										htmlFor="wpext-dealpulse-deal-priority"
										className="wpext-dealpulse-deal-fs__priority-label"
									/>
									<input
										id="wpext-dealpulse-deal-priority"
										className="wpext-dealpulse-deal-fs__priority-field"
										type="number"
										min="0"
										step="1"
										value={ String( priority ?? 10 ) }
										onChange={ ( event ) =>
											onPriorityChange(
												parseInt(
													event.target.value,
													10
												) || 0
											)
										}
									/>
								</div>
								<span
									className="wpext-dealpulse-deal-fs__toolbar-divider"
									aria-hidden="true"
								/>
							</>
						) : null }
						<div className="wpext-dealpulse-deal-fs__toolbar-group wpext-dealpulse-deal-fs__status">
							<span
								className={ `wpext-dealpulse-deal-fs__status-label wpext-dealpulse-deal-fs__status-label--${
									isActive ? 'active' : 'inactive'
								}` }
							>
								{ isActive
									? __( 'Active', 'dealpulse' )
									: __( 'Inactive', 'dealpulse' ) }
							</span>
							<FormToggle
								id="wpext-dealpulse-deal-status"
								className="wpext-dealpulse-deal-fs__status-toggle"
								checked={ isActive }
								onChange={ () =>
									onStatusChange(
										isActive ? 'inactive' : 'active'
									)
								}
							/>
						</div>
						<span
							className="wpext-dealpulse-deal-fs__toolbar-divider"
							aria-hidden="true"
						/>
						<Button
							variant="tertiary"
							className="wpext-dealpulse-deal-fs__toolbar-close"
							onClick={ onClose }
							label={ __( 'Close', 'dealpulse' ) }
						>
							×
						</Button>
					</div>
				</div>
			</header>
			<div className="wpext-dealpulse-deal-fs__layout">
				{ sidebar ? (
					<aside className="wpext-dealpulse-deal-fs__sidebar">
						{ sidebar }
					</aside>
				) : null }
				<main className="wpext-dealpulse-deal-fs__main">
					<div className="wpext-dealpulse-deal-fs__canvas">
						{ children }
					</div>
				</main>
			</div>
			{ typeof onSave === 'function' ? (
				<footer className="wpext-dealpulse-deal-fs__footer">
					<div className="wpext-dealpulse-deal-fs__footer-actions">
						<Button
							variant="primary"
							onClick={ onSave }
							isBusy={ saving }
							disabled={ saving }
						>
							{ saving
								? __( 'Saving…', 'dealpulse' )
								: __( 'Update', 'dealpulse' ) }
						</Button>
						{ notice?.status === 'success' ? (
							<p
								className="wpext-dealpulse-deal-fs__save-feedback wpext-dealpulse-deal-fs__save-feedback--success"
								role="status"
								aria-live="polite"
							>
								{ notice.message }
							</p>
						) : null }
					</div>
				</footer>
			) : null }
		</div>
	);
}
