/**
 * Landing page — deal dashboard.
 */
import { DpLandingTemplate1 } from '../../components/base/landing';
import DealDashboard from '../../components/deals/deal-dashboard';

const Landing = () => {
	const { white_label: dynamicWhitelabel } = wpextDealpulseLocalize;
	const { landingPage } = dynamicWhitelabel;

	const whiteLabel = {
		notice: { on: false },
	};

	if ( landingPage ) {
		if ( landingPage.banner ) {
			whiteLabel.banner = landingPage.banner;
		}
		if ( landingPage.normalColumns ) {
			whiteLabel.normalColumns = landingPage.normalColumns;
		}
		if ( landingPage.topicLinks ) {
			whiteLabel.topicLinks = landingPage.topicLinks;
		}
		if ( landingPage.changelog ) {
			whiteLabel.changelog = landingPage.changelog;
		}
	}

	return (
		<>
			<DealDashboard />
			<DpLandingTemplate1 { ...whiteLabel } />
		</>
	);
};

export default Landing;
