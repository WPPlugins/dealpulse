/**
 * Small layout / UI building blocks for the admin app.
 *
 * Every component outputs the exact DOM and class names the admin CSS
 * (src/admin/_dp-base.scss + admin.scss) is written for. Keep the class
 * strings in sync with that stylesheet.
 */

/* WordPress */
import {
	forwardRef,
	useEffect,
	useState,
	createPortal,
} from '@wordpress/element';
import { Notice, Tooltip, ButtonGroup } from '@wordpress/components';

/* Library */
import classnames from 'classnames';
import { Link, NavLink } from 'react-router-dom';

/* ---------- Wrap ---------- */
export const DpWrap = forwardRef( ( props, ref ) => {
	const {
		tag = 'div',
		className = '',
		variant = '',
		children = '',
		dangerouslySetInnerHTML = '',
		...defaultProps
	} = props;

	const WrapTag = tag;
	const thisClassNames = classnames(
		className,
		variant ? 'at-' + variant : ''
	);

	if ( dangerouslySetInnerHTML ) {
		return (
			<WrapTag
				ref={ ref }
				className={ thisClassNames }
				dangerouslySetInnerHTML={ dangerouslySetInnerHTML }
				{ ...defaultProps }
			/>
		);
	}

	return (
		<WrapTag ref={ ref } className={ thisClassNames } { ...defaultProps }>
			{ children }
		</WrapTag>
	);
} );

/* ---------- Main ---------- */
export const DpMain = ( props ) => {
	const {
		className = '',
		variant = '',
		children = '',
		dangerouslySetInnerHTML = '',
		...defaultProps
	} = props;

	return (
		<DpWrap
			tag="main"
			className={ classnames(
				'at-main',
				className,
				variant ? 'at-' + variant : ''
			) }
			id="at-main"
			{ ...defaultProps }
		>
			{ children }
		</DpWrap>
	);
};

/* ---------- Link ---------- */
export const DpLink = ( props ) => {
	const {
		className = '',
		variant = '',
		type = 'a',
		to = '#',
		children = '',
		isButton = false,
		isActive = false,
		dangerouslySetInnerHTML = '',
		...defaultProps
	} = props;

	const thisClassName = classnames(
		! isButton ? 'at-lnk' : null,
		! isButton ? 'at-txt' : null,
		className,
		variant ? 'at-lnk-' + variant : '',
		isActive ? 'at-lnk-active' : null
	);

	if ( type === 'nav-lnk' ) {
		return (
			<NavLink
				to={ to }
				className={ () => classnames( 'at-lnk-nav', thisClassName ) }
				{ ...defaultProps }
			>
				{ children }
			</NavLink>
		);
	}

	if ( type === 'router-link' ) {
		return (
			<Link className={ thisClassName } to={ to } { ...defaultProps }>
				{ children }
			</Link>
		);
	}

	if ( dangerouslySetInnerHTML ) {
		return (
			<a
				className={ thisClassName }
				dangerouslySetInnerHTML={ dangerouslySetInnerHTML }
				{ ...defaultProps }
			/>
		);
	}

	return (
		<a className={ thisClassName } { ...defaultProps }>
			{ children }
		</a>
	);
};

/* ---------- Text ---------- */
export const DpText = ( props ) => {
	const {
		tag = 'p',
		className = '',
		variant = '',
		children = '',
		dangerouslySetInnerHTML,
		...defaultProps
	} = props;

	const TextTag = tag;
	const thisClassNames = classnames(
		'at-txt',
		className,
		'at-txt-' + tag,
		variant ? 'at-txt-' + variant : ''
	);

	if ( dangerouslySetInnerHTML ) {
		return (
			<TextTag
				className={ thisClassNames }
				dangerouslySetInnerHTML={ dangerouslySetInnerHTML }
				{ ...defaultProps }
			/>
		);
	}

	return (
		<TextTag className={ thisClassNames } { ...defaultProps }>
			{ children }
		</TextTag>
	);
};

/* ---------- Span ---------- */
export const DpSpan = forwardRef( ( props, ref ) => {
	const {
		children = '',
		isNum = false,
		variant = '',
		className = '',
		...defaultProps
	} = props;

	return (
		<DpWrap
			tag="span"
			className={ classnames(
				'at-span',
				className,
				isNum ? 'at-num' : '',
				variant ? 'at-span-' + variant : ''
			) }
			ref={ ref }
			{ ...defaultProps }
		>
			{ children }
		</DpWrap>
	);
} );

/* ---------- Hr ---------- */
export const DpHr = ( props ) => {
	const { className = '', variant = '', ...defaultProps } = props;
	return (
		<hr
			className={ classnames(
				'at-hr',
				className,
				variant ? 'at-hr-' + variant : ''
			) }
			{ ...defaultProps }
		/>
	);
};

/* ---------- Figure + Img ---------- */
export const DpFigure = ( props ) => {
	const { className = '', variant = '', ...defaultProps } = props;
	return (
		<DpWrap
			tag="figure"
			className={ classnames(
				'at-fig',
				className,
				variant ? 'at-fig-' + variant : ''
			) }
			{ ...defaultProps }
		/>
	);
};

const DpImgTag = ( props ) => {
	const {
		className = '',
		variant = '',
		srcset = '',
		...defaultProps
	} = props;
	return (
		// eslint-disable-next-line jsx-a11y/alt-text
		<img
			className={ classnames(
				'at-img',
				className,
				variant ? 'at-img-' + variant : ''
			) }
			srcSet={ srcset }
			{ ...defaultProps }
		/>
	);
};

export const DpImg = ( props ) => {
	const { wrapfigure = true, figureProps = {}, ...imgProps } = props;

	if ( ! imgProps.src ) {
		return null;
	}
	if ( wrapfigure ) {
		return (
			<DpFigure { ...figureProps } variant="img">
				<DpImgTag { ...imgProps } />
			</DpFigure>
		);
	}
	return <DpImgTag { ...imgProps } />;
};

/* ---------- Logo ---------- */
export const DpLogo = ( props ) => {
	const {
		variant = '',
		className = '',
		src = '',
		imgProps = {},
		...defaultProps
	} = props;

	return (
		<DpWrap
			className={ classnames(
				'at-logo',
				className,
				variant ? 'at-logo-' + variant : ''
			) }
			{ ...defaultProps }
		>
			<DpLink type="nav-lnk" to={ '/' } end={ true }>
				<DpImg variant="logo" src={ src } { ...imgProps } />
			</DpLink>
		</DpWrap>
	);
};

/* ---------- Button ---------- */
function getVariantClass( variant ) {
	if ( variant.includes( 'outline' ) ) {
		variant = variant.replace( /outline/, 'outln' );
	} else if ( variant.includes( 'link' ) ) {
		variant = variant.replace( /link/, 'lnk' );
	}
	return 'at-btn-' + variant;
}

/* hasIcon: use only when both text & icon. */
export const DpButton = ( props ) => {
	const {
		className = '',
		variant = 'primary',
		isActive = false,
		text = '',
		children = '',
		hasIcon = false,
		isLink = false,
		...defaultProps
	} = props;

	const thisClassName = classnames(
		'at-btn',
		className,
		isActive ? 'at-btn-active' : '',
		variant ? getVariantClass( variant ) : '',
		hasIcon ? 'at-al-itm-ctr at-flx at-jfy-cont-ctr at-gap at-btn-icon' : ''
	);

	if ( isLink ) {
		return (
			<DpLink
				className={ thisClassName }
				isButton={ true }
				children={ children || text } // eslint-disable-line react/no-children-prop
				{ ...defaultProps }
			/>
		);
	}

	return (
		<button className={ thisClassName } { ...defaultProps }>
			{ children || text }
		</button>
	);
};

/* ---------- Button group ---------- */
export const DpButtonGroup = ( props ) => {
	const { className = '', variant = '', ...defaultProps } = props;
	return (
		<ButtonGroup
			className={ classnames(
				'at-btn-grp',
				'at-flx',
				'at-flx-wrp',
				'at-gap',
				className,
				variant ? 'at-btn-grp-' + variant : '',
				variant === 'vertical'
					? 'at-al-itm-st at-flx-col'
					: 'at-al-itm-ctr'
			) }
			{ ...defaultProps }
		/>
	);
};

/* ---------- Icons ---------- */
export const DpIconSvg = ( props ) => {
	const { svg, variant = '', className = '', ...defaultProps } = props;

	const div = document.createElement( 'div' );
	div.innerHTML = svg;
	const hasHtmlTags = div.querySelector( '*' ) !== null;
	const thisClassName = classnames(
		className,
		'at-svg-wrp',
		variant ? 'at-svg-' + variant : ''
	);

	return hasHtmlTags ? (
		<span
			className={ thisClassName }
			dangerouslySetInnerHTML={ { __html: svg } }
			{ ...defaultProps }
		/>
	) : (
		<span className={ thisClassName } { ...defaultProps }>
			{ svg }
		</span>
	);
};

/* 16x16 "list" and "x" glyphs (Bootstrap Icons, MIT), same markup as before. */
const ICON_PATHS = {
	list: {
		fillRule: 'evenodd',
		d: 'M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5',
	},
	x: {
		d: 'M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708',
	},
};

export const DpIconGlyph = ( { icon, className = '' } ) => (
	<svg
		stroke="currentColor"
		fill="currentColor"
		strokeWidth="0"
		viewBox="0 0 16 16"
		className={ classnames( 'at-svg', 'at-w', 'at-h', className ) }
		height="1em"
		width="1em"
		xmlns="http://www.w3.org/2000/svg"
	>
		<path { ...ICON_PATHS[ icon ] } />
	</svg>
);

/* ---------- Tooltip ---------- */
export const DpTooltip = ( props ) => {
	const {
		children = '',
		className = '',
		variant = '',
		...defaultProps
	} = props;

	return (
		<Tooltip { ...defaultProps }>
			<DpSpan
				className={ classnames(
					'at-ttip',
					className,
					variant ? 'at-ttip-' + variant : ''
				) }
			>
				{ children }
			</DpSpan>
		</Tooltip>
	);
};

/* ---------- List + Nav ---------- */
const DpList = ( {
	className,
	variant = '',
	column = '',
	type = 'ul',
	children,
} ) => {
	const Tag = 'ol' === type ? 'ol' : 'ul';
	return (
		<Tag
			className={ classnames(
				'at-ls',
				className,
				column ? 'at-ls-col-' + column : '',
				variant ? 'at-ls-' + variant : ''
			) }
		>
			{ children }
		</Tag>
	);
};

const DpLi = ( props ) => {
	const {
		className = '',
		variant = '',
		hasIcon = false,
		children = '',
		...defaultProps
	} = props;

	return (
		<li
			className={ classnames(
				'at-li',
				className,
				variant ? 'at-li-' + variant : '',
				hasIcon ? 'at-li-has-icon' : ''
			) }
			{ ...defaultProps }
		>
			{ children }
		</li>
	);
};

const NavLinkLoop = ( props ) => {
	const { navs, linkProps = {}, ...defaultProps } = props;

	if ( ! navs ) {
		return null;
	}

	return navs.map( ( nav, key ) => (
		// The li className passed in defaultProps replaces 'at-nav-li' (same output as before).
		<DpLi key={ key } className="at-nav-li" { ...defaultProps }>
			<DpLink type="nav-lnk" { ...nav } { ...linkProps } />
		</DpLi>
	) );
};

export const DpNav = ( props ) => {
	const {
		className = '',
		variant = '',
		navs,
		ulProps = {},
		liProps = {},
		linkProps = {},
		...defaultProps
	} = props;

	return (
		<nav
			className={ classnames(
				'at-nav',
				className,
				variant ? 'at-nav-' + variant : ''
			) }
			{ ...defaultProps }
		>
			<DpList
				{ ...ulProps }
				className={ classnames(
					'at-nav-ul',
					ulProps.className || null,
					variant !== 'vertical' ? 'at-flx at-gap at-p' : ''
				) }
			>
				<NavLinkLoop
					{ ...liProps }
					className={ classnames(
						liProps.className || null,
						variant !== 'vertical' ? 'at-m at-p' : ''
					) }
					navs={ navs }
					linkProps={ linkProps }
				/>
			</DpList>
		</nav>
	);
};

/* ---------- Notice ---------- */
export const DpNotice = ( props ) => {
	const {
		children,
		className = '',
		variant = '',
		place = '',
		isDismissible = true,
		autoDismiss = 5000,
		noticeNumber = 1,
		onRemove = () => {},
		onAutoRemove = () => {},
		...defaultProps
	} = props;

	useEffect( () => {
		if ( autoDismiss ) {
			const timer = setTimeout( () => onAutoRemove(), autoDismiss );
			return () => clearTimeout( timer );
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ autoDismiss ] );

	return (
		<Notice
			className={ classnames(
				'at-notice',
				'at-m',
				'at-p',
				'at-box-sdw',
				className,
				variant ? 'at-notice-' + variant : '',
				place ? 'at-place-' + variant : '',
				noticeNumber ? 'at-notice-num-' + noticeNumber : ''
			) }
			isDismissible={ isDismissible }
			onRemove={ onRemove }
			{ ...defaultProps }
		>
			{ children }
		</Notice>
	);
};

/* ---------- Body portal (div appended to <body> while mounted) ---------- */
export const DpBodyPortal = ( { children } ) => {
	const [ node, setNode ] = useState( null );

	useEffect( () => {
		const el = document.createElement( 'div' );
		document.body.appendChild( el );
		setNode( el );
		return () => {
			document.body.removeChild( el );
		};
	}, [] );

	return node ? createPortal( children, node ) : null;
};

/* ---------- Floating wrap (notices, bottom-right) ---------- */
const floatPosition = ( position ) => {
	switch ( position ) {
		case 'bottom-left':
			return 'bl';
		case 'top-right':
			return 'tr';
		case 'top-left':
			return 'tl';
		default:
			return 'br';
	}
};

export const DpWrapFloating = ( props ) => {
	const {
		className = '',
		position = 'bottom-right',
		...defaultProps
	} = props;

	return (
		<DpBodyPortal>
			<DpWrap
				className={ classnames(
					className,
					'at-wrp-flt',
					'at-pos',
					'at-z-idx',
					position ? 'at-wrp-flt-' + floatPosition( position ) : ''
				) }
				{ ...defaultProps }
			/>
		</DpBodyPortal>
	);
};

/* ---------- Sidebar ---------- */
const sidebarDirection = ( direction ) => {
	switch ( direction ) {
		case 'right':
			return 'r';
		case 'left':
			return 'l';
		case 'top':
			return 't';
		case 'bottom':
			return 'b';
	}
};

const sidebarVariant = ( variant ) => {
	switch ( variant ) {
		case 'float':
		case 'floating':
			return 'flt';
	}
	return variant;
};

export const DpSidebar = ( props ) => {
	const {
		direction = 'right',
		className = '',
		variant = '',
		children = '',
		...defaultProps
	} = props;

	return (
		<DpWrap
			tag="aside"
			className={ classnames(
				'at-sdbar',
				className,
				variant ? 'at-sdbar-' + sidebarVariant( variant ) : '',
				direction ? 'at-sdbar-' + sidebarDirection( direction ) : ''
			) }
			{ ...defaultProps }
		>
			{ children }
		</DpWrap>
	);
};

/* ---------- Sidebar + content layout (Settings, Tools) ---------- */
export const DpSidebarContent = ( props ) => {
	const {
		wrapProps = null,
		rowProps = {},
		renderSidebar = null,
		renderContent = null,
		sidebarProps = {},
		contentProps = {},
	} = props;

	const { sidebarCol = '', ...sidebarDefaultProps } = sidebarProps;
	const { contentCol = '', ...contentDefaultProps } = contentProps;

	const row = (
		<DpWrap
			{ ...rowProps }
			className={ classnames( 'at-row', rowProps.className || '' ) }
		>
			<DpSidebar
				{ ...sidebarDefaultProps }
				className={ classnames(
					sidebarCol || 'at-col-3',
					sidebarDefaultProps.className || ''
				) }
			>
				{ renderSidebar }
			</DpSidebar>
			<DpWrap
				tag="section"
				{ ...contentDefaultProps }
				className={ classnames(
					contentCol || 'at-col-9',
					contentDefaultProps.className || ''
				) }
			>
				{ renderContent }
			</DpWrap>
		</DpWrap>
	);

	if ( ! wrapProps ) {
		return row;
	}

	const {
		allowContainer = false, // eslint-disable-line no-unused-vars
		className = '',
		variant = '',
		...wrapDefaultProps
	} = wrapProps;
	return (
		<DpWrap
			className={ classnames(
				'at-cont-sdbar-wrp',
				className,
				variant ? 'at-cont-sdbar-wrp-' + variant : ''
			) }
			{ ...wrapDefaultProps }
		>
			{ row }
		</DpWrap>
	);
};
