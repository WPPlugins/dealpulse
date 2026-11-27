/* WordPress */
import { __ } from '@wordpress/i18n';
import { applyFilters } from '@wordpress/hooks';

/* Library */
import classNames from 'classnames';

/* Base */
import DpHeaderTemplate1 from '../base/header';

/* Inbuilt */
import AdminNoticesPanel from '../admin-notices-panel';
import useAdminNotices from '../../hooks/use-admin-notices';

/*Local*/
const AdminHeader = () => {
	const { count } = useAdminNotices();

	const coreNav = [
		{
			to: '/',
			children: __( 'Getting started', 'dealpulse' ),
			end: true,
		},
		{
			to: '/deals',
			children: __( 'Deals', 'dealpulse' ),
		},
		{
			to: '/settings',
			children: __( 'Settings', 'dealpulse' ),
		},
		{
			to: '/tools',
			children: __( 'Tools', 'dealpulse' ),
		},
	];

	// Add-ons can add header links (for example a screen added with wpextDealpulse.adminRoutes).
	const primaryNav = applyFilters( 'wpextDealpulse.adminNavItems', coreNav );

	const pluginTitle =
		wpextDealpulseLocalize?.white_label?.admin_menu_page?.menu_title ||
		__( 'DealPulse', 'dealpulse' );

	return (
		<DpHeaderTemplate1
			isSticky
			className={ classNames(
				count > 0 && 'wpext-dealpulse-header--has-notices'
			) }
			logo={ {
				src: wpextDealpulseLocalize.white_label.dashboard.logo,
				className: 'wpext-dealpulse-header-brand__logo',
			} }
			title={ {
				tag: 'span',
				children: pluginTitle,
				className: classNames(
					'at-m',
					'at-main-header-tpl-1-ttl',
					'wpext-dealpulse-header-title'
				),
			} }
			primaryNav={ {
				navs: primaryNav,
			} }
			floatingSidebar={ () => <AdminNoticesPanel /> }
		/>
	);
};

export default AdminHeader;
