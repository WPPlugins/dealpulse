/**
 * Admin notices — card layout, sidebar panel, inline alerts.
 */
import { __ } from '@wordpress/i18n';
import { Icon, bell, info, warning } from '@wordpress/icons';
import classNames from 'classnames';
import { useNavigate } from 'react-router-dom';
import useAdminNotices from '../hooks/use-admin-notices';
import { handleNoticeButtonClick } from '../utils/notice-link';

function wfTypeClass( type ) {
	switch ( type ) {
		case 'alert':
			return 'is-alert';
		case 'warning':
			return 'is-warning';
		case 'upsell':
			return 'is-upsell';
		case 'info':
			return 'is-info';
		default:
			return 'is-info';
	}
}

function NoticeIcon( { type } ) {
	let icon = info;
	let modifier = 'info';

	switch ( type ) {
		case 'alert':
			icon = bell;
			modifier = 'alert';
			break;
		case 'warning':
			icon = warning;
			modifier = 'warning';
			break;
		case 'upsell':
			icon = bell;
			modifier = 'upsell';
			break;
		default:
			icon = info;
			modifier = 'info';
	}

	return (
		<span
			className={ classNames(
				'wpext-dealpulse-fk-notice-card__icon',
				`wpext-dealpulse-fk-notice-card__icon--${ modifier }`
			) }
			aria-hidden="true"
		>
			<Icon icon={ icon } size={ 20 } />
		</span>
	);
}

function noticeButtonClass( noticeType, btn, isRunning ) {
	const isPrimary =
		btn.variant === 'primary' ||
		( noticeType === 'alert' && btn.variant !== 'secondary' );

	return classNames(
		'wpext-dealpulse-fk-notice-card__btn',
		isPrimary && 'is-primary',
		! isPrimary && 'is-secondary',
		isRunning && 'is-busy'
	);
}

function NoticeButtons( {
	buttons,
	noticeId,
	noticeType,
	onDismiss,
	onAjaxAction,
	runningAction,
	navigate,
} ) {
	if ( ! buttons?.length ) {
		return null;
	}

	return (
		<div className="wpext-dealpulse-fk-notice-card__actions">
			{ buttons.map( ( btn, idx ) => {
				const isRunning =
					Boolean( btn.ajax_action ) &&
					runningAction === btn.ajax_action;

				return (
					<button
						key={ `${ btn.text }-${ idx }` }
						type="button"
						className={ noticeButtonClass(
							noticeType,
							btn,
							isRunning
						) }
						disabled={ isRunning }
						onMouseDown={ ( event ) => event.stopPropagation() }
						onClick={ ( event ) =>
							handleNoticeButtonClick( event, btn, {
								navigate,
								onDismiss,
								onAjaxAction: ( action ) =>
									onAjaxAction?.( noticeId, action ),
							} )
						}
					>
						{ btn.text }
					</button>
				);
			} ) }
		</div>
	);
}

function noticeTitle( notice ) {
	if ( ! notice.title ) {
		return '';
	}

	if ( notice.type === 'alert' ) {
		return `${ __( 'Alert!', 'dealpulse' ) } ${ notice.title }`;
	}

	return notice.title;
}

function noticeDescription( notice ) {
	return [ notice.lead_text, notice.message ].filter( Boolean ).join( ' ' );
}

function FkNoticeCard( {
	notice,
	onDismiss,
	dismissing,
	onAjaxAction,
	runningAction,
	compact = false,
	inSidebar = false,
	navigate,
} ) {
	const typeClass = wfTypeClass( notice.type );
	const title = noticeTitle( notice );
	const description = noticeDescription( notice );

	return (
		<div
			className={ classNames(
				'wpext-dealpulse-fk-notice-card',
				typeClass,
				compact && 'wpext-dealpulse-fk-notice-card--compact',
				notice.layout === 'hero' &&
					'wpext-dealpulse-fk-notice-card--hero',
				inSidebar && 'wpext-dealpulse-fk-notice-card--in-sidebar'
			) }
			data-notice-id={ notice.id }
		>
			{ dismissing ? (
				<div
					className="wpext-dealpulse-fk-notice-card__overlay"
					aria-hidden
				/>
			) : null }
			<div className="wpext-dealpulse-fk-notice-card__inner">
				<NoticeIcon type={ notice.type } />
				<div className="wpext-dealpulse-fk-notice-card__body">
					{ title ? (
						<strong className="wpext-dealpulse-fk-notice-card__title">
							{ title }
						</strong>
					) : null }
					{ ! inSidebar && description ? (
						<p className="wpext-dealpulse-fk-notice-card__message">
							{ description }
						</p>
					) : null }
					{ ! inSidebar && notice.image ? (
						<img
							className="wpext-dealpulse-fk-notice-card__image"
							src={ notice.image }
							alt=""
						/>
					) : null }
					<div className="wpext-dealpulse-fk-notice-card__footer">
						<NoticeButtons
							buttons={ notice.buttons }
							noticeId={ notice.id }
							noticeType={ notice.type }
							onDismiss={ onDismiss }
							onAjaxAction={ onAjaxAction }
							runningAction={ runningAction }
							navigate={ navigate }
						/>
						{ notice.dismissible && notice.type !== 'alert' ? (
							<button
								type="button"
								className="wpext-dealpulse-fk-notice-card__dismiss wpext-dealpulse-fk-notice-card__dismiss--delete"
								onClick={ ( event ) => {
									event.preventDefault();
									event.stopPropagation();
									onDismiss();
								} }
								disabled={ dismissing }
							>
								{ __( 'Dismiss', 'dealpulse' ) }
							</button>
						) : null }
					</div>
				</div>
			</div>
		</div>
	);
}

function HeroNotice( props ) {
	const { notice } = props;
	return (
		<div
			className="wpext-dealpulse-fk-notice-hero at-hero-banner at-bg-cl at-p at-m at-typ at-bdr-rad at-bg-img"
			data-notice-id={ notice.id }
		>
			<FkNoticeCard { ...props } compact />
		</div>
	);
}

/**
 * @param {Object} props
 * @param {string} props.variant   inline | sidebar | page
 * @param {Array}  props.filterIds Optional notice ids
 */
export default function AdminNotices( { variant = 'page', filterIds = null } ) {
	const { visible, dismiss, dismissingId, handleAjaxAction, runningAction } =
		useAdminNotices();
	const navigate = useNavigate();

	let list = visible;
	if ( filterIds?.length ) {
		list = list.filter( ( n ) => filterIds.includes( n.id ) );
	}
	if ( variant === 'inline' ) {
		list = list.filter(
			( n ) => n.type === 'alert' || n.type === 'warning'
		);
	}
	if ( variant === 'hero-only' ) {
		list = list.filter( ( n ) => n.layout === 'hero' );
	}

	if ( ! list.length ) {
		return null;
	}

	const heroNotices = list.filter( ( n ) => n.layout === 'hero' );
	const cardNotices = list.filter( ( n ) => n.layout !== 'hero' );
	const inSidebar = variant === 'sidebar';

	const renderNotice = ( notice ) => {
		const isHero = notice.layout === 'hero';
		const useHeroBanner =
			isHero && variant !== 'sidebar' && variant !== 'inline';

		if ( useHeroBanner ) {
			return (
				<HeroNotice
					key={ notice.id }
					notice={ notice }
					dismissing={ dismissingId === notice.id }
					onDismiss={ () => dismiss( notice ) }
					onAjaxAction={ handleAjaxAction }
					runningAction={ runningAction }
					navigate={ navigate }
				/>
			);
		}

		return (
			<FkNoticeCard
				key={ notice.id }
				notice={ notice }
				dismissing={ dismissingId === notice.id }
				onDismiss={ () => dismiss( notice ) }
				onAjaxAction={ handleAjaxAction }
				runningAction={ runningAction }
				compact={ inSidebar }
				inSidebar={ inSidebar }
				navigate={ navigate }
			/>
		);
	};

	return (
		<div
			className={ classNames(
				'wpext-dealpulse-admin-notices',
				variant && `wpext-dealpulse-admin-notices--${ variant }`
			) }
		>
			{ heroNotices.map( renderNotice ) }
			{ cardNotices.map( renderNotice ) }
		</div>
	);
}

export { useAdminNotices };
