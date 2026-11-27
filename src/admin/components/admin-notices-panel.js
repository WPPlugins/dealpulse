/**
 * Sidebar panel — all notices + hidden/docs toggle.
 */
import { __ } from '@wordpress/i18n';
import { useContext } from '@wordpress/element';
import classNames from 'classnames';
import { cloneDeep } from 'lodash';
import AdminNotices from './admin-notices';
import useAdminNotices from '../hooks/use-admin-notices';
import { DpSettingsContext } from '../routes';

export default function AdminNoticesPanel() {
	const { hidden, count, showHidden, setShowHidden } = useAdminNotices();
	const data = useContext( DpSettingsContext );
	const { lsSettings, lsSaveSettings } = data || {};

	const restoreNotice = ( notice ) => {
		if ( ! lsSaveSettings ) {
			return;
		}
		const key = notice.dismiss_key || `notice_${ notice.id }`;
		const next = cloneDeep( lsSettings || {} );
		delete next[ key ];
		lsSaveSettings( next );
	};

	return (
		<div className="wpext-dealpulse-notices-panel">
			<button
				type="button"
				className={ classNames(
					'wpext-dealpulse-notices-panel__banner',
					showHidden && 'is-active'
				) }
				onClick={ () => setShowHidden( ! showHidden ) }
			>
				{ __(
					'Show all hidden informations, notices and documentations',
					'dealpulse'
				) }
			</button>

			{ showHidden ? (
				<div className="wpext-dealpulse-notices-panel__hidden">
					{ hidden.length > 0 ? (
						hidden.map( ( notice ) => (
							<button
								key={ notice.id }
								type="button"
								className="wpext-dealpulse-notices-panel__hidden-item"
								onClick={ () => restoreNotice( notice ) }
							>
								{ notice.title || notice.message }
							</button>
						) )
					) : (
						<p className="description">
							{ __( 'No dismissed notices.', 'dealpulse' ) }
						</p>
					) }
					<div className="wpext-dealpulse-notices-panel__docs">
						<a
							href="https://wpextender.dev/docs/dealpulse/"
							target="_blank"
							rel="noopener noreferrer"
						>
							{ __( 'Documentation', 'dealpulse' ) }
						</a>
					</div>
				</div>
			) : null }

			{ count > 0 ? (
				<div className="wpext-dealpulse-notices-panel__list">
					<AdminNotices variant="sidebar" />
				</div>
			) : (
				<p className="wpext-dealpulse-notices-panel__empty description">
					{ __(
						'No active notices. Everything looks good.',
						'dealpulse'
					) }
				</p>
			) }
		</div>
	);
}
