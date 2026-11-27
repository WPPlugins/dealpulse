/**
 * Deal routes: /deals, /deals/:id, /deals/:id/:tabId
 */
import { Route, Routes } from 'react-router-dom';
import DealsList from './list';
import DealSingle from './single';

export default function DealRoutes() {
	return (
		<Routes>
			<Route index element={ <DealsList /> } />
			<Route path=":id" element={ <DealSingle /> } />
			<Route path=":id/:tabId" element={ <DealSingle /> } />
		</Routes>
	);
}
