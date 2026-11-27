/**
 * Sticky admin header (logo, title, primary nav, floating sidebar toggle).
 * DOM + class names match the admin stylesheet (src/admin/_dp-base.scss).
 */

/* WordPress */
import { __ } from '@wordpress/i18n';
import {
	useCallback,
	useEffect,
	useRef,
	useState,
	createPortal,
} from '@wordpress/element';

/* Library */
import classnames from 'classnames';

/* Base */
import {
	DpWrap,
	DpText,
	DpLogo,
	DpNav,
	DpButton,
	DpTooltip,
	DpIconGlyph,
	DpSidebar,
} from './ui';

/* ---------- <header> ---------- */
const DpHeader = ( props ) => {
	const {
		isSticky = false,
		className = '',
		variant = '',
		children = '',
		...defaultProps
	} = props;

	return (
		<DpWrap
			tag="header"
			className={ classnames(
				'at-hdr',
				'at-bg-cl',
				className,
				isSticky ? 'at-hdr-stky at-pos at-z-idx' : '',
				variant && 'at-hdr' + variant
			) }
			{ ...defaultProps }
		>
			{ children }
		</DpWrap>
	);
};

/* ---------- Toggle + portal state (closes on Esc / outside click) ---------- */
function usePortalState() {
	const [ isOpen, setIsOpen ] = useState( false );
	const isOpenRef = useRef( false );
	const nodeRef = useRef( null );

	isOpenRef.current = isOpen;

	const openPortal = useCallback( ( e ) => {
		if ( isOpenRef.current ) {
			return;
		}
		// Stop the document "outside click" listener from closing it at once.
		if ( e && e.nativeEvent ) {
			e.nativeEvent.stopImmediatePropagation();
		}
		setIsOpen( true );
	}, [] );

	const closePortal = useCallback( () => {
		if ( ! isOpenRef.current ) {
			return;
		}
		setIsOpen( false );
	}, [] );

	useEffect( () => {
		const onKeydown = ( e ) => {
			if ( e.keyCode === 27 && isOpenRef.current ) {
				closePortal();
			}
		};
		const onClick = ( e ) => {
			if ( ! isOpenRef.current ) {
				return;
			}
			const root = nodeRef.current;
			if (
				! root ||
				root.contains( e.target ) ||
				( e.button && e.button !== 0 )
			) {
				return;
			}
			closePortal();
		};
		document.addEventListener( 'keydown', onKeydown );
		document.addEventListener( 'click', onClick );
		return () => {
			document.removeEventListener( 'keydown', onKeydown );
			document.removeEventListener( 'click', onClick );
		};
	}, [ closePortal ] );

	return { isOpen, openPortal, closePortal, nodeRef };
}

/* Renders children into a fresh <div> appended to <body> while mounted. */
const PortalNode = ( { nodeRef, children } ) => {
	const [ node, setNode ] = useState( null );

	useEffect( () => {
		const el = document.createElement( 'div' );
		document.body.appendChild( el );
		nodeRef.current = el;
		setNode( el );
		return () => {
			nodeRef.current = null;
			document.body.removeChild( el );
		};
	}, [ nodeRef ] );

	return node ? createPortal( children, node ) : null;
};

const DpFloatingSidebar = ( props ) => {
	const {
		direction = 'right',
		renderToggle = () => {},
		renderContent = () => {},
	} = props;

	const { isOpen, openPortal, closePortal, nodeRef } = usePortalState();

	const args = {
		isOpen,
		openPortal,
		onToggle: () => ( isOpen ? closePortal() : openPortal() ),
		onClose: closePortal,
	};

	return (
		<DpWrap
			className={ classnames(
				'at-sdbar-icon',
				direction ? 'at-sd-nav' + direction : ''
			) }
		>
			{ renderToggle( args ) }
			{ isOpen ? (
				<PortalNode nodeRef={ nodeRef }>
					<DpSidebar
						variant="flt"
						className="at-pos at-z-idx at-w at-h at-bg-cl at-p at-box-sdw"
						direction={ direction }
					>
						{ renderContent( args ) }
					</DpSidebar>
				</PortalNode>
			) : null }
		</DpWrap>
	);
};

/* ---------- Header template ---------- */
const DpHeaderTemplate1 = ( props ) => {
	const {
		className = '',
		variant = '',
		logo = null,
		title = null,
		primaryNav = null,
		floatingSidebar = null,
		...defaultProps
	} = props;

	return (
		<DpHeader
			className={ classnames(
				'at-main-header',
				'at-main-header-tpl-1',
				className,
				variant ? 'at-main-header-tpl-1-' + variant : '',
				'at-flx',
				'at-flx-col',
				'at-p'
			) }
			{ ...defaultProps }
		>
			<DpWrap className="at-flx at-jfy-cont-btw">
				<DpWrap
					className={ classnames(
						'at-flx',
						'at-jfy-cont-st',
						'at-al-itm-ctr',
						logo && title ? 'at-gap' : ''
					) }
				>
					{ logo ? <DpLogo { ...logo } /> : null }
					{ title ? (
						<DpText
							className={ classnames(
								'at-m',
								'at-main-header-tpl-1-ttl'
							) }
							{ ...title }
						/>
					) : null }
					{ primaryNav ? (
						<DpNav
							className={ classnames( 'at-p' ) }
							variant="primary"
							{ ...primaryNav }
						/>
					) : null }
				</DpWrap>
				<DpWrap className="at-flx at-jfy-cont-end at-al-itm-ctr">
					<DpWrap
						className={ classnames(
							'at-flx',
							'at-al-itm-ctr',
							' at-gap',
							'at-btn-grp-gap'
						) }
					>
						{ floatingSidebar ? (
							<DpFloatingSidebar
								direction="right"
								renderToggle={ ( { isOpen, openPortal } ) => (
									<DpButton
										variant="devices"
										aria-expanded={ isOpen }
										onClick={ openPortal }
									>
										<DpTooltip
											text={
												isOpen
													? __(
															'Close sidebar',
															'dealpulse'
													  )
													: __(
															'Open sidebar',
															'dealpulse'
													  )
											}
										>
											<DpIconGlyph icon="list" />
										</DpTooltip>
									</DpButton>
								) }
								renderContent={ ( { isOpen, onClose } ) => (
									<DpWrap>
										<DpWrap
											className={ classnames(
												'at-flx',
												'at-jfy-cont-end'
											) }
										>
											<DpButton
												variant="close"
												aria-expanded={ isOpen }
												onClick={ onClose }
												className={ classnames(
													'at-p',
													'at-m',
													'at-w',
													'at-h',
													'at-flx',
													'at-al-itm-ctr',
													'at-jfy-cont-ctr'
												) }
											>
												<DpTooltip
													text={ __(
														'Close notification',
														'dealpulse'
													) }
												>
													<DpIconGlyph icon="x" />
												</DpTooltip>
											</DpButton>
										</DpWrap>
										{ floatingSidebar() }
									</DpWrap>
								) }
							/>
						) : null }
					</DpWrap>
				</DpWrap>
			</DpWrap>
		</DpHeader>
	);
};

export default DpHeaderTemplate1;
