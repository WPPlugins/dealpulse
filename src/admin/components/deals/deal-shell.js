/**
 * Shared layout for deal list + single.
 */
import { __ } from '@wordpress/i18n';
import { Button } from '@wordpress/components';
import { DpLink, DpWrap } from '../base/ui';
import classNames from 'classnames';

export default function DealShell( {
	title,
	backTo,
	backLabel,
	onClose,
	actions,
	sidebar,
	children,
} ) {
	return (
		<div className="wpext-dealpulse-deals">
			<div className="wpext-dealpulse-deals__toolbar">
				<div className="wpext-dealpulse-deals__toolbar-start">
					{ backTo ? (
						<DpLink
							type="router-link"
							to={ backTo }
							className="wpext-dealpulse-deals__back"
						>
							<span aria-hidden="true">←</span>{ ' ' }
							{ backLabel || __( 'Back to deals', 'dealpulse' ) }
						</DpLink>
					) : null }
					{ onClose ? (
						<Button
							variant="link"
							className="wpext-dealpulse-deals__close"
							onClick={ onClose }
							label={ __( 'Close', 'dealpulse' ) }
						>
							×
						</Button>
					) : null }
				</div>
				{ title ? (
					<h1 className="wpext-dealpulse-deals__page-title">
						{ title }
					</h1>
				) : null }
				{ actions ? (
					<div className="wpext-dealpulse-deals__toolbar-actions">
						{ actions }
					</div>
				) : null }
			</div>
			<DpWrap
				className={ classNames(
					'wpext-dealpulse-deals__body',
					sidebar && 'wpext-dealpulse-deals__body--with-sidebar'
				) }
			>
				{ sidebar ? (
					<aside className="wpext-dealpulse-deals__sidebar">
						{ sidebar }
					</aside>
				) : null }
				<main className="wpext-dealpulse-deals__main">
					{ children }
				</main>
			</DpWrap>
		</div>
	);
}
