/* *********===================== Setup store ======================********* */
import { DpStore, registerDpStore } from './components/base/data';

/* Preferences (local only; replaces legacy GET/POST wpext-dealpulse/v1/settings). */
DpStore.register( {
	key: 'wpext-dealpulseLocal',
	type: 'localStorage',
} );
DpStore.register( {
	key: 'settings',
	type: 'localStorage',
} );

// eslint-disable-next-line no-undef
registerDpStore( wpextDealpulseLocalize.store );

import './routes';
