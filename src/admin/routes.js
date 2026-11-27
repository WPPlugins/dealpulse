/*CSS*/
import './admin.scss';

/* WordPress */
import { render, createContext, useContext } from '@wordpress/element';
import { applyFilters } from '@wordpress/hooks';
import { useLocation } from 'react-router-dom';

/* Library */
import { map, isEmpty } from 'lodash';

/* React Router */
import { HashRouter, Route, Routes } from 'react-router-dom';

/* Base */
import { DpWrap, DpNotice, DpWrapFloating, DpMain } from './components/base/ui';
import { withDpSettings } from './components/base/data';

/*Inbuilt*/
import AdminHeader from './components/organisms/admin-header';
import AdminNotices from './components/admin-notices';
import Initlanding from './pages/landing';
import InitSettings from './pages/settings/routes';
import DealRoutes from './pages/deals/routes';
import ToolsPage from './pages/tools';

/* Local */

/* ==============Create Local Storage and Database Settings Context================== */
export const DpSettingsContext = createContext();

const isDealSingleView = ( pathname ) => /^\/deals\/\d+/.test( pathname || '' );

const AppRootWrap = ( { children } ) => {
	const location = useLocation();
	const fullscreen = isDealSingleView( location.pathname );

	return (
		<DpWrap
			variant="wrp"
			className={
				fullscreen
					? 'wpext-dealpulse-root--deal-fs'
					: 'at-box-szg at-m at-typ'
			}
		>
			{ children }
		</DpWrap>
	);
};

const AdminRoutes = () => {
	const data = useContext( DpSettingsContext );
	const { dbNotices, dbRemoveNotice } = data;
	const location = useLocation();
	const fullscreenDeal = isDealSingleView( location.pathname );

	return (
		<>
			{ ! fullscreenDeal ? <AdminHeader /> : null }
			<DpMain
				className={
					fullscreenDeal ? 'wpext-dealpulse-main--deal-fs' : ''
				}
			>
				{ ! fullscreenDeal ? (
					<>
						<AdminNotices variant="hero-only" />
						<AdminNotices variant="inline" />
					</>
				) : null }
				<Routes>
					<Route index element={ <Initlanding /> } />
					<Route
						exact
						path="/settings/*"
						element={ <InitSettings /> }
					/>
					<Route path="/deals/*" element={ <DealRoutes /> } />
					{ /* Screens registered by an add-on: [ { path, Component } ]. */ }
					{ (
						applyFilters( 'wpextDealpulse.adminRoutes', [] ) || []
					).map( ( { path, Component } ) => (
						<Route
							key={ path }
							path={ path }
							element={ <Component /> }
						/>
					) ) }
					<Route path="/tools" element={ <ToolsPage /> } />
				</Routes>
				{ /*Notice is common for settings*/ }
				{ ! isEmpty( dbNotices ) ? (
					<DpWrapFloating>
						{ map( dbNotices, ( value, key ) => (
							<DpNotice
								key={ key }
								autoDismiss={ 5000 }
								onAutoRemove={ () => dbRemoveNotice( key ) }
								onRemove={ () => dbRemoveNotice( key ) }
							>
								{ value.message }
							</DpNotice>
						) ) }
					</DpWrapFloating>
				) : null }
			</DpMain>
		</>
	);
};

/* Init actual WordPress settings */
const InitDatabaseSettings = ( props ) => {
	const {
		isLoading,
		canSave,
		settings,
		updateSetting,
		saveSettings,
		notices,
		removeNotice,
		lsSettings,
		lsUpdateSetting,
		lsSaveSettings,
	} = props;

	const dbProps = {
		dbIsLoading: isLoading,
		dbCanSave: canSave,
		dbSettings: settings,
		dbUpdateSetting: updateSetting,
		dbSaveSettings: saveSettings,
		dbNotices: notices,
		dbRemoveNotice: removeNotice,
		lsSettings,
		lsUpdateSetting,
		lsSaveSettings,
	};
	return (
		<DpSettingsContext.Provider value={ { ...dbProps } }>
			<HashRouter
				basename="/"
				future={ {
					v7_startTransition: true,
					v7_relativeSplatPath: true,
				} }
			>
				<AppRootWrap>
					<AdminRoutes />
				</AppRootWrap>
			</HashRouter>
		</DpSettingsContext.Provider>
	);
};
const InitDataBaseSettingsWithHoc = withDpSettings( InitDatabaseSettings );

/* Init local storage settings */
const InitLocalStorageSettings = ( props ) => {
	const { settings, updateSetting, saveSettings } = props;
	const defaultSettings = {};
	return (
		<InitDataBaseSettingsWithHoc
			dpStore={ wpextDealpulseLocalize.store } //store from registerDpStore
			dpStoreKey="settings" //key from admin.js
			lsSettings={ settings || defaultSettings }
			lsUpdateSetting={ updateSetting }
			lsSaveSettings={ saveSettings }
		/>
	);
};
const InitLocalStorageSettingsWithHoc = withDpSettings(
	InitLocalStorageSettings
);

document.addEventListener( 'DOMContentLoaded', () => {
	// Check if the root element exists in the DOM
	const rootElement = document.getElementById(
		wpextDealpulseLocalize.root_id
	);

	if ( rootElement ) {
		// Render the component into the root element
		render(
			<InitLocalStorageSettingsWithHoc
				dpStore={ wpextDealpulseLocalize.store } //store from registerDpStore
				dpStoreKey="wpext-dealpulseLocal" //key from admin.js
			/>,
			rootElement
		);
	}
} );
