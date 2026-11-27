/**
 * Live counter bar preview (edges, skins, width, colors).
 */
import { __ } from '@wordpress/i18n';
import { BaseControl } from '@wordpress/components';

function clamp( value, min, max ) {
	return Math.min( max, Math.max( min, value ) );
}

function skinClassSlug( skin ) {
	if ( skin === 'stripe_animate' ) {
		return 'stripe-animate';
	}
	return skin || 'fill';
}

function fillSkinClass( skin ) {
	if ( skin === 'stripe_animate' ) {
		return 'wpext-dealpulse-bar__fill--striped-animate';
	}
	if ( skin === 'stripe' ) {
		return 'wpext-dealpulse-bar__fill--striped';
	}
	return '';
}

function edgeRadius( edges ) {
	if ( edges === 'sharp' ) {
		return '0';
	}
	if ( edges === 'smooth' ) {
		return '4px';
	}
	return '999px';
}

function stripPreviewHtml( html ) {
	const div = document.createElement( 'div' );
	div.innerHTML = String( html || '' );
	return div.textContent || div.innerText || '';
}

function previewBarLabel( raw ) {
	const text = String( raw || '' ).trim();
	if ( ! text ) {
		return __( 'Hurry up! Just 40 items left in stock', 'dealpulse' );
	}
	return stripPreviewHtml(
		text
			.replace( /\{\{counter_bar\}\}/gi, '' )
			.replace( /\{\{remaining_units\}\}/gi, '40' )
			.replace( /\{\{[a-z0-9_]+\}\}/gi, '' )
	).trim();
}

export default function CounterBarPreview( {
	tabValues = {},
	variant = 'inline',
} ) {
	const edges = tabValues.bar_edges || 'rounded';
	const skin = tabValues.bar_skin || 'fill';
	const width = clamp( Number( tabValues.bar_width ?? 100 ), 1, 100 );
	const offset = clamp(
		Number( tabValues.bar_position_offset ?? 50 ),
		1,
		100
	);
	const bg = tabValues.bar_bg_color || '#eeeeee';
	const active = tabValues.bar_active_color || '#2271b1';
	const height = clamp( Number( tabValues.bar_height ?? 12 ), 4, 48 );
	const fillPct = 62;
	const skinSlug = skinClassSlug( skin );
	const fillClass = fillSkinClass( skin );
	const barLabel = previewBarLabel( tabValues.bar_display_text );
	const barHeadline = String( tabValues.bar_headline || '' ).trim();
	const barBorderStyle = tabValues.bar_border_style || 'none';
	const barBorderWidth = clamp(
		Number( tabValues.bar_border_width ?? 0 ),
		0,
		20
	);
	const barBorderColor = tabValues.bar_border_color || '#dcdcde';
	const hasWrapBorder = barBorderStyle !== 'none' && barBorderWidth > 0;

	const barStyle = {
		'--wpext-dealpulse-bar-bg': bg,
		'--wpext-dealpulse-bar-active': active,
		'--wpext-dealpulse-bar-height': `${ height }px`,
		'--wpext-dealpulse-bar-radius': edgeRadius( edges ),
		'--wpext-dealpulse-bar-border': hasWrapBorder ? barBorderStyle : 'none',
		'--wpext-dealpulse-bar-border-width': hasWrapBorder
			? `${ barBorderWidth }px`
			: '0',
		'--wpext-dealpulse-bar-border-color': barBorderColor,
	};

	const innerStyle =
		width >= 100
			? { width: '100%' }
			: {
					width: `${ width }%`,
					marginLeft: `${ offset }%`,
					transform: 'translateX(-50%)',
			  };

	const preview = (
		<div className="wpext-dealpulse-bar-preview">
			<div
				className={ `wpext-dealpulse-bar wpext-dealpulse-bar--${ edges } wpext-dealpulse-bar--skin-${ skinSlug }` }
				data-edges={ edges }
				data-skin={ skin }
				style={ barStyle }
			>
				{ barHeadline ? (
					<div
						className="wpext-dealpulse-bar__headline"
						style={ {
							fontSize: `${ clamp(
								Number(
									tabValues.bar_headline_font_size ?? 16
								),
								10,
								48
							) }px`,
						} }
					>
						{ barHeadline }
					</div>
				) : null }
				<div
					className={ `wpext-dealpulse-bar__inner${
						hasWrapBorder
							? ' wpext-dealpulse-bar__inner--has-wrap-border'
							: ''
					}` }
					style={ innerStyle }
				>
					<div className="wpext-dealpulse-bar__label">
						{ barLabel }
					</div>
					<div className="wpext-dealpulse-bar__track">
						<div
							className={ `wpext-dealpulse-bar__fill${
								fillClass ? ` ${ fillClass }` : ''
							}` }
							style={ { width: `${ fillPct }%` } }
						/>
					</div>
				</div>
			</div>
		</div>
	);

	if ( variant === 'dock' ) {
		return (
			<div className="wpext-dealpulse-elements-preview-dock wpext-dealpulse-elements-preview-dock--bar">
				<p className="wpext-dealpulse-elements-preview-dock__hint description">
					{ __(
						'Preview reflects edges, skin, width, position, and colors.',
						'dealpulse'
					) }
				</p>
				{ preview }
			</div>
		);
	}

	return (
		<BaseControl
			label={ __( 'Preview', 'dealpulse' ) }
			help={ __(
				'Live preview of counter bar edges, skin, width, and colors.',
				'dealpulse'
			) }
			className="wpext-dealpulse-bar-preview-control"
		>
			{ preview }
		</BaseControl>
	);
}
