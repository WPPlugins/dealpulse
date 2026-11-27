/* WordPress */
import { __ } from '@wordpress/i18n';

/* React Router */
import { Route, Routes, Navigate } from 'react-router-dom';

/* Base */
import { DpNav, DpSidebarContent } from '../../components/base/ui';

/* Inbuilt */
import SchemaSettings, { useSettingsUiBootstrap } from './schema-settings';

/* PHP-driven settings (sidebar + tabs from REST). */
const SettingsIndexRedirect = ( { firstSlug } ) => {
	if ( ! firstSlug ) {
		return (
			<p className="wpext-dealpulse-settings-ui__loading-inline">
				{ __( 'No tabs registered in PHP.', 'dealpulse' ) }
			</p>
		);
	}
	return <Navigate to={ `/settings/${ firstSlug }` } replace />;
};

const SettingsRouters = ( { tabs, values, setValues } ) => {
	const firstSlug = tabs[ 0 ]?.slug || '';

	return (
		<Routes>
			<Route
				index
				element={ <SettingsIndexRedirect firstSlug={ firstSlug } /> }
			/>
			<Route
				path=":tabSlug"
				element={
					<SchemaSettings
						tabs={ tabs }
						values={ values }
						setValues={ setValues }
					/>
				}
			/>
		</Routes>
	);
};

const InitSettings = () => {
	const { tabs, values, setValues, loading, error } =
		useSettingsUiBootstrap();

	if ( loading ) {
		return (
			<div className="wpext-dealpulse-settings-ui__loading">
				{ __( 'Loading settings…', 'dealpulse' ) }
			</div>
		);
	}

	if ( error ) {
		return (
			<div className="wpext-dealpulse-settings-ui__error">{ error }</div>
		);
	}

	const navs = tabs.map( ( tab ) => ( {
		to: `/settings/${ tab.slug }`,
		children: tab.label || tab.slug,
	} ) );

	return (
		<DpSidebarContent
			wrapProps={ {
				tag: 'div',
				className: 'at-ctnr-fld wpext-dealpulse-settings-ui',
			} }
			rowProps={ {} }
			renderSidebar={
				<div className="wpext-dealpulse-settings-ui__sidebar-inner">
					<h2 className="wpext-dealpulse-settings-ui__sidebar-title">
						{ __( 'Settings', 'dealpulse' ) }
					</h2>
					<DpNav variant="vertical" navs={ navs } />
				</div>
			}
			renderContent={
				<SettingsRouters
					tabs={ tabs }
					values={ values }
					setValues={ setValues }
				/>
			}
			contentProps={ {
				tag: 'div',
				contentCol: 'at-col-10',
			} }
			sidebarProps={ {
				sidebarCol: 'at-col-2',
			} }
		/>
	);
};

export default InitSettings;
