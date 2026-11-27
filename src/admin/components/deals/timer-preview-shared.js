/**
 * Shared timer preview helpers (product timer + sticky bar).
 */
const STACKED_TIMER_SKINS = [ 'vertical', 'circle' ];
const FALLBACK_SKIN = 'default';

export function clamp( value, min, max ) {
	return Math.min( max, Math.max( min, value ) );
}

const LEGACY_SKIN_MAP = {
	round_fill: 'fill',
	square_fill: 'fill',
	round_ghost: 'outline',
	square_ghost: 'outline',
	highlight: 'default',
	flip: 'default',
};

export function normalizeTimerSkin( skin ) {
	const normalized = String( skin || '' ).trim() || FALLBACK_SKIN;
	return LEGACY_SKIN_MAP[ normalized ] || normalized;
}

/**
 * Match PHP WPEXT_Dealpulse_Deal_Fields_Helper::resolve_timer_skin().
 *
 * @param {string} skin Raw skin value.
 * @return {string}
 */
export function resolveTimerSkin( skin ) {
	return normalizeTimerSkin( skin );
}

function normalizeHex( hex ) {
	const raw = String( hex || '' ).replace( '#', '' );
	if ( raw.length === 3 ) {
		return raw
			.split( '' )
			.map( ( ch ) => ch + ch )
			.join( '' );
	}
	return raw.length === 6 ? raw : '';
}

function relativeLuminance( hex ) {
	const normalized = normalizeHex( hex );
	if ( ! normalized ) {
		return 0.5;
	}

	const channels = [ 0, 2, 4 ].map( ( offset ) => {
		const value =
			parseInt( normalized.slice( offset, offset + 2 ), 16 ) / 255;
		return value <= 0.03928
			? value / 12.92
			: ( ( value + 0.055 ) / 1.055 ) ** 2.4;
	} );

	return (
		0.2126 * channels[ 0 ] + 0.7152 * channels[ 1 ] + 0.0722 * channels[ 2 ]
	);
}

function pickContrastColor( hex ) {
	return relativeLuminance( hex ) > 0.58 ? '#1d2327' : '#ffffff';
}

function contrastRatio( bg, color ) {
	const l1 = relativeLuminance( bg );
	const l2 = relativeLuminance( color );
	const lighter = Math.max( l1, l2 );
	const darker = Math.min( l1, l2 );
	return ( lighter + 0.05 ) / ( darker + 0.05 );
}

function pickReadableTextColor( bg, preferred ) {
	return contrastRatio( bg, preferred ) >= 3
		? preferred
		: pickContrastColor( bg );
}

function stripHtml( html ) {
	const div = document.createElement( 'div' );
	div.innerHTML = String( html || '' );
	return div.textContent || div.innerText || '';
}

export function parseTimerPreviewDisplayText( raw, fallback ) {
	const text = String( raw || '' ).trim() || fallback || '';
	const token = '{{countdown_timer}}';

	if ( text.includes( token ) ) {
		const [ before, after = '' ] = text.split( token );
		return {
			mode: 'split',
			before: stripHtml( before ).trim(),
			after: stripHtml( after ).trim(),
		};
	}

	return {
		mode: 'full',
		text: stripHtml( text ).trim(),
	};
}

export function getCircleUnitProgress( key, rawValue ) {
	const value = parseInt( String( rawValue ?? '0' ), 10 );
	if ( Number.isNaN( value ) || value < 0 ) {
		return 0;
	}

	const maxByKey = {
		days: 30,
		hours: 24,
		minutes: 60,
		seconds: 60,
	};
	const max = maxByKey[ key ] || 60;

	return clamp( ( value / max ) * 100, 0, 100 );
}

export function buildTimerPreviewVars(
	skin,
	bg,
	labelColor,
	fontSize,
	labelSize,
	borderStyle,
	borderWidth,
	borderColor,
	unitOptions = {}
) {
	const fillSkins = [ 'fill' ];
	const ghostSkins = [ 'outline' ];
	let unitBg = bg;
	let valueColor = labelColor;
	let labelMuted = labelColor;
	const valueOverride = String( unitOptions.valueColor || '' ).trim();
	const captionOverride = String( unitOptions.captionColor || '' ).trim();
	const unitWidth = clamp( Number( unitOptions.unitWidth ?? 72 ), 40, 200 );
	const unitHeight = clamp( Number( unitOptions.unitHeight ?? 72 ), 40, 200 );
	const unitPadding = clamp( Number( unitOptions.unitPadding ?? 10 ), 0, 40 );
	const unitRadius = clamp(
		Number( unitOptions.unitBorderRadius ?? 8 ),
		0,
		99
	);
	const unitGap = clamp( Number( unitOptions.unitGap ?? 10 ), 0, 40 );
	const mobileScale = clamp(
		Number( unitOptions.mobileScale ?? 90 ),
		50,
		100
	);
	const radiusValue = unitRadius >= 99 ? '999px' : `${ unitRadius }px`;

	if ( fillSkins.includes( skin ) ) {
		unitBg = labelColor;
		valueColor = pickContrastColor( labelColor );
		labelMuted =
			valueColor === '#ffffff'
				? 'rgba(255,255,255,0.82)'
				: 'rgba(29,35,39,0.72)';
	} else if ( ghostSkins.includes( skin ) ) {
		unitBg = 'transparent';
		valueColor = labelColor;
		labelMuted = labelColor;
	} else if ( STACKED_TIMER_SKINS.includes( skin ) ) {
		unitBg = bg;
		valueColor = pickReadableTextColor( bg, labelColor );
		labelMuted = valueColor;
	} else {
		unitBg = bg;
		valueColor = pickReadableTextColor( bg, labelColor );
		labelMuted = valueColor;
	}

	if ( valueOverride ) {
		valueColor = valueOverride;
	}

	if ( captionOverride ) {
		labelMuted = captionOverride;
	}

	const hasWrapBorder = borderStyle !== 'none' && borderWidth > 0;
	const circleRingWidth =
		skin === 'circle' && borderWidth > 0
			? Math.max( 3, Math.min( 20, borderWidth ) )
			: 5;

	return {
		'--wpext-dealpulse-timer-unit-bg': unitBg,
		'--wpext-dealpulse-timer-value-color': valueColor,
		'--wpext-dealpulse-timer-label-color': labelMuted,
		'--wpext-dealpulse-timer-bg': bg,
		'--wpext-dealpulse-timer-label': labelColor,
		'--wpext-dealpulse-timer-size-base': `${ fontSize }px`,
		'--wpext-dealpulse-timer-label-size-base': `${ labelSize }px`,
		'--wpext-dealpulse-timer-wrap-border-style': hasWrapBorder
			? borderStyle
			: 'none',
		'--wpext-dealpulse-timer-wrap-border-width': hasWrapBorder
			? `${ borderWidth }px`
			: '0',
		'--wpext-dealpulse-timer-wrap-border-color': borderColor,
		'--wpext-dealpulse-timer-unit-width-base': `${ unitWidth }px`,
		'--wpext-dealpulse-timer-unit-height-base': `${ unitHeight }px`,
		'--wpext-dealpulse-timer-unit-padding-base': `${ unitPadding }px`,
		'--wpext-dealpulse-timer-unit-radius-base': radiusValue,
		'--wpext-dealpulse-timer-unit-gap-base': `${ unitGap }px`,
		'--wpext-dealpulse-timer-mobile-scale': `${ mobileScale }`,
		'--wpext-dealpulse-timer-circle-ring-width-base': `${ circleRingWidth }px`,
	};
}

function renderPreviewUnit( unit, index, skin ) {
	const unitKeys = [ 'days', 'hours', 'minutes', 'seconds' ];
	const unitKey = unit.key || unitKeys[ index ] || `unit-${ index }`;
	const unitStyle =
		skin === 'circle'
			? {
					'--wpext-dealpulse-timer-unit-progress': String(
						getCircleUnitProgress( unitKey, unit.value )
					),
			  }
			: undefined;

	return (
		<span
			key={ unitKey }
			className="wpext-dealpulse-timer__unit"
			data-unit={ unitKey }
			style={ unitStyle }
		>
			<span className="wpext-dealpulse-timer__value">{ unit.value }</span>
			<span className="wpext-dealpulse-timer__label">{ unit.label }</span>
		</span>
	);
}

export function TimerPreviewUnits( {
	skin: rawSkin,
	bg,
	labelColor,
	fontSize,
	labelSize,
	borderStyle,
	borderWidth,
	borderColor,
	valueColor,
	captionColor,
	unitWidth,
	unitHeight,
	unitPadding,
	unitBorderRadius,
	unitGap,
	mobileScale,
	displayText,
	labels,
	secondsPulse = false,
	wrapClassName = '',
} ) {
	const skin = resolveTimerSkin( rawSkin );
	const wrapStyle = buildTimerPreviewVars(
		skin,
		bg,
		labelColor,
		fontSize,
		labelSize,
		borderStyle,
		borderWidth,
		borderColor,
		{
			valueColor,
			captionColor,
			unitWidth,
			unitHeight,
			unitPadding,
			unitBorderRadius,
			unitGap,
			mobileScale,
		}
	);
	const hasWrapBorder = borderStyle !== 'none' && borderWidth > 0;
	const displayParts = parseTimerPreviewDisplayText( displayText );

	const timerUnits = (
		<div
			className={ `wpext-dealpulse-timer wpext-dealpulse-timer--${ skin }` }
		>
			<div
				className="wpext-dealpulse-timer__clock"
				data-skin={ skin }
				data-seconds-pulse={ secondsPulse ? '1' : '0' }
			>
				<div
					className="wpext-dealpulse-timer__units"
					aria-live="polite"
				>
					{ labels.map( ( unit, index ) =>
						renderPreviewUnit( unit, index, skin )
					) }
				</div>
			</div>
		</div>
	);

	const wrapClasses = [
		'wpext-dealpulse-timer-wrap',
		`wpext-dealpulse-timer-wrap--${ skin }`,
		hasWrapBorder ? 'wpext-dealpulse-timer-wrap--has-wrap-border' : '',
		secondsPulse ? 'wpext-dealpulse-timer-wrap--pulse-seconds' : '',
		wrapClassName,
	]
		.filter( Boolean )
		.join( ' ' );

	const wrapInlineStyle = wrapStyle;

	return (
		<div className={ wrapClasses } style={ wrapInlineStyle }>
			{ displayParts.mode === 'split' ? (
				<>
					{ displayParts.before ? (
						<div className="wpext-dealpulse-timer__text wpext-dealpulse-timer__text--before">
							{ displayParts.before }
						</div>
					) : null }
					{ timerUnits }
					{ displayParts.after ? (
						<div className="wpext-dealpulse-timer__text wpext-dealpulse-timer__text--after">
							{ displayParts.after }
						</div>
					) : null }
				</>
			) : (
				<>
					{ displayParts.text ? (
						<div className="wpext-dealpulse-timer__text">
							{ displayParts.text }
						</div>
					) : null }
					{ timerUnits }
				</>
			) }
		</div>
	);
}
