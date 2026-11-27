/**
 * "Getting started" resource cards under the deal dashboard, plus a small
 * title bar. DOM + class names match src/admin/_dp-base.scss.
 *
 * Fed by wpextDealpulseLocalize.white_label.landingPage
 * (banner, normalColumns, topicLinks, changelog).
 */

/* Library */
import classnames from 'classnames';

/* Base */
import {
	DpWrap,
	DpText,
	DpHr,
	DpImg,
	DpButton,
	DpButtonGroup,
	DpIconSvg,
	DpNotice,
} from './ui';

/* Icon component (svg markup string, or a wp-style icon). */
const DpIcon = ( props ) => {
	if ( props.type === 'svg' ) {
		return <DpIconSvg { ...props } />;
	}
	return null;
};

const CardHeader = ( { icon, title } ) => (
	<>
		<DpWrap className={ classnames( 'at-card-header', 'at-p' ) }>
			<DpWrap
				className={ classnames( 'at-flx', 'at-al-itm-ctr', 'at-gap' ) }
			>
				{ icon ? <DpIconSvg svg={ icon } /> : null }
				{ title ? (
					<DpText
						tag="h5"
						className={ classnames( 'at-card-heading', 'at-m' ) }
					>
						{ title }
					</DpText>
				) : null }
			</DpWrap>
		</DpWrap>
		<DpHr className={ classnames( 'at-m' ) } />
	</>
);

export const DpLandingTemplate1 = ( props ) => {
	const {
		className = '',
		variant = '',
		notice,
		banner,
		normalColumns,
		topicLinks,
		changelog,
		...defaultProps
	} = props;

	return (
		<DpWrap
			className={ classnames(
				'at-landing',
				'at-bg-cl',
				className,
				variant ? 'at-landing-' + variant : ''
			) }
			{ ...defaultProps }
		>
			<DpWrap className="at-ctnr-fld">
				{ notice && notice.on ? (
					<DpNotice
						autoDismiss={ false }
						onRemove={ notice.onRemove }
					>
						{ notice.text }
					</DpNotice>
				) : null }

				{ banner ? (
					<DpWrap
						className={ classnames(
							'at-hero-banner',
							'at-bg-cl',
							'at-p',
							'at-m',
							'at-typ',
							'at-bdr-rad',
							'at-bg-img'
						) }
					>
						<DpWrap className="at-row at-al-itm-ctr">
							<DpWrap className={ classnames( 'at-col-md-7' ) }>
								{ banner.heading ? (
									<DpText
										tag="h1"
										className={ classnames( 'at-m' ) }
									>
										{ banner.heading }
									</DpText>
								) : null }
								{ banner.leadText ? (
									<DpText
										tag="p"
										className={ classnames(
											'at-p-lead',
											'at-m'
										) }
									>
										{ banner.leadText }
									</DpText>
								) : null }
								{ banner.normalText ? (
									<DpText
										className={ classnames( 'at-m' ) }
										tag="p"
									>
										{ banner.normalText }
									</DpText>
								) : null }
								{ banner.buttons ? (
									<DpButtonGroup
										className={ classnames(
											'at-hero-btn-grp',
											'at-m'
										) }
									>
										{ banner.buttons.map( ( item, iDx ) => (
											<DpButton
												isLink={ true }
												hasIcon={ true }
												key={ `at-banner-button-${ iDx }` }
												className={ classnames(
													'at-p'
												) }
												variant={
													item.variant
														? item.variant
														: null
												}
												href={ item.url }
												target={
													item.target
														? item.target
														: '__blank'
												}
											>
												<DpIconSvg svg={ item.icon } />
												{ item.text }
											</DpButton>
										) ) }
									</DpButtonGroup>
								) : null }
							</DpWrap>
							{ banner.image ? (
								<DpWrap className="at-col-md-5">
									<DpImg
										src={ banner.image }
										alt={ banner.heading || '' }
									/>
								</DpWrap>
							) : null }
						</DpWrap>
					</DpWrap>
				) : null }

				<DpWrap className="at-row">
					<DpWrap className="at-col-md-8 at-col-lg-9">
						{ normalColumns ? (
							<DpWrap
								className={ classnames( 'at-m', 'at-row' ) }
							>
								{ normalColumns.map( ( item, iDx ) => (
									<DpWrap
										key={ `at-normal-column-${ iDx }` }
										className="at-col-md-3"
									>
										<DpWrap
											className={ classnames(
												'at-card',
												'at-bg-white',
												'at-bg-cl',
												'at-bdr-rad'
											) }
										>
											{ item.icon || item.title ? (
												<CardHeader
													icon={ item.icon }
													title={ item.title }
												/>
											) : null }

											{ item.content ||
											item.buttonText ? (
												<DpWrap
													className={ classnames(
														'at-card-body',
														'at-p'
													) }
												>
													{ item.content ? (
														<DpText
															tag="p"
															className={ classnames(
																'at-m'
															) }
														>
															{ item.content }
														</DpText>
													) : null }
													{ item.buttonText ? (
														<DpButton
															isLink={ true }
															variant="primary"
															className={ classnames(
																'at-m'
															) }
															href={
																item.buttonLink
															}
															target={
																item.target
																	? item.target
																	: '__blank'
															}
														>
															{ item.buttonText }
														</DpButton>
													) : null }
												</DpWrap>
											) : null }
										</DpWrap>
									</DpWrap>
								) ) }
							</DpWrap>
						) : null }

						{ topicLinks ? (
							<DpWrap
								className={ classnames(
									'at-card',
									'at-bg-white',
									'at-bg-cl',
									'at-m',
									'at-bdr-rad'
								) }
							>
								{ topicLinks.title || topicLinks.icon ? (
									<CardHeader
										icon={ topicLinks.icon }
										title={ topicLinks.title }
									/>
								) : null }
								{ topicLinks.columns ? (
									<DpWrap
										className={ classnames(
											'at-card-body',
											'at-p'
										) }
									>
										<DpWrap
											className={ classnames(
												'at-col-btn-grp',
												'at-row',
												'at-gap'
											) }
										>
											{ topicLinks.columns.map(
												( item, iDx ) => (
													<DpWrap
														key={ `at-topic-link-column-${ iDx }` }
														className={ classnames(
															'at-col-md-2m3',
															'at-flx'
														) }
													>
														<DpButton
															isLink={ true }
															hasIcon={ true }
															variant={
																item.variant
																	? item.variant
																	: null
															}
															className={ classnames(
																'at-jfy-cont-ctr',
																'at-p',
																'at-flx-grw-1'
															) }
															href={ item.link }
															target={
																item.target
																	? item.target
																	: '__blank'
															}
														>
															{ item.icon ? (
																<DpIconSvg
																	svg={
																		item.icon
																	}
																/>
															) : null }
															{ item.title }
														</DpButton>
													</DpWrap>
												)
											) }
										</DpWrap>
									</DpWrap>
								) : null }
							</DpWrap>
						) : null }

						{ changelog ? (
							<DpWrap
								className={ classnames( 'at-m', 'at-row' ) }
							>
								<DpWrap className="at-col-12">
									<DpWrap
										className={ classnames(
											'at-card',
											'at-bg-white',
											'at-bg-cl',
											'at-bdr-rad'
										) }
									>
										{ changelog.title || changelog.icon ? (
											<CardHeader
												icon={ changelog.icon }
												title={ changelog.title }
											/>
										) : null }
										{ changelog.content ? (
											<DpWrap
												className={ classnames(
													'at-card-body',
													'at-p'
												) }
											>
												<DpWrap
													className={ classnames(
														'at-pre-tpl-1',
														'',
														'at-p',
														'at-bdr',
														'at-bg-img'
													) }
												>
													<DpWrap
														tag="pre"
														className={ classnames(
															'at-pre',
															'at-m'
														) }
													>
														{ changelog.content }
													</DpWrap>
												</DpWrap>
											</DpWrap>
										) : null }
									</DpWrap>
								</DpWrap>
							</DpWrap>
						) : null }
					</DpWrap>
				</DpWrap>
			</DpWrap>
		</DpWrap>
	);
};

/* Title bar with icon buttons (used by the docs panel). */
export const DpTitleTemplate2 = ( props ) => {
	const { title, buttons = [], className = '', ...defaultProps } = props;
	return (
		<>
			<DpWrap
				className={ classnames(
					'at-flx',
					'at-al-itm-ctr',
					'at-jfy-cont-btw',
					'at-p',
					className ? className : ''
				) }
				{ ...defaultProps }
			>
				<DpText tag="h5" className={ classnames( 'at-m' ) }>
					{ title }
				</DpText>
				{ buttons && buttons.length ? (
					<DpButtonGroup>
						{ buttons.map( ( item, iDx ) => {
							const {
								iconPos = 'before',
								iconProps = null,
								children,
								text = '',
								...buttonProps
							} = item;
							return (
								<DpButton
									key={ `at-title-button-icon-${ iDx }` }
									{ ...buttonProps }
								>
									{ iconProps && 'after' !== iconPos ? (
										<DpIcon { ...iconProps } />
									) : null }
									{ children || text }
									{ iconProps && 'after' === iconPos ? (
										<DpIcon { ...iconProps } />
									) : null }
								</DpButton>
							);
						} ) }
					</DpButtonGroup>
				) : null }
			</DpWrap>
			<DpHr className={ classnames( 'at-m' ) } />
		</>
	);
};
