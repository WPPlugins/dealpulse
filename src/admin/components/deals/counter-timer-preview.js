/**
 * Live countdown timer preview (skins, colors, sizes).
 */
import { __ } from '@wordpress/i18n';
import { BaseControl } from '@wordpress/components';
import { clamp, TimerPreviewUnits } from './timer-preview-shared';

const STICKY_TIMER_FIELD_MAP = {
	timer_skin: 'skin',
	timer_bg_color: 'timer_bg_color',
	timer_label_color: 'timer_text_color',
	timer_value_color: 'timer_value_color',
	timer_caption_color: 'timer_caption_color',
	timer_unit_width: 'timer_unit_width',
	timer_unit_height: 'timer_unit_height',
	timer_unit_padding: 'timer_unit_padding',
	timer_unit_border_radius: 'timer_unit_border_radius',
	timer_unit_gap: 'timer_unit_gap',
	timer_font_size: 'timer_font_size',
	timer_label_font_size: 'timer_label_font_size',
	timer_border_style: 'timer_border_style',
	timer_border_width: 'timer_border_width',
	timer_border_color: 'timer_border_color',
	timer_mobile_scale: 'timer_mobile_reduction',
	timer_seconds_pulse: 'seconds_pulse',
	timer_label_days: 'label_days',
	timer_label_hrs: 'label_hrs',
	timer_label_mins: 'label_mins',
	timer_label_secs: 'label_secs',
};

function readTimerField( tabValues, key, fieldPrefix ) {
	if ( ! fieldPrefix ) {
		return tabValues[ key ];
	}

	const suffix = STICKY_TIMER_FIELD_MAP[ key ] || key;
	return tabValues[ `${ fieldPrefix }_${ suffix }` ];
}

function skinColorHint( skin ) {
	if ( skin === 'fill' ) {
		return __(
			'Fill uses the accent color for unit backgrounds. Adjust width, height, and radius below.',
			'dealpulse'
		);
	}
	if ( skin === 'outline' ) {
		return __(
			'Outline uses a transparent unit with an accent border. Adjust width, height, and radius below.',
			'dealpulse'
		);
	}
	if ( skin === 'vertical' ) {
		return __(
			'Vertical stacks each time unit in a column with the label on the right.',
			'dealpulse'
		);
	}
	if ( skin === 'circle' ) {
		return __(
			'Circle uses round units with a progress ring on days, hours, minutes, and seconds.',
			'dealpulse'
		);
	}
	return __(
		'Default uses your unit background, width, height, radius, and text colors.',
		'dealpulse'
	);
}

export default function CounterTimerPreview( {
	tabValues = {},
	variant = 'inline',
	fieldPrefix = '',
} ) {
	const skin =
		readTimerField( tabValues, 'timer_skin', fieldPrefix ) || 'default';
	const bg =
		readTimerField( tabValues, 'timer_bg_color', fieldPrefix ) || '#f6f7f7';
	const labelColor =
		readTimerField( tabValues, 'timer_label_color', fieldPrefix ) ||
		'#1d2327';
	const fontSize = clamp(
		Number(
			readTimerField( tabValues, 'timer_font_size', fieldPrefix ) ?? 26
		),
		12,
		72
	);
	const labelSize = clamp(
		Number(
			readTimerField( tabValues, 'timer_label_font_size', fieldPrefix ) ??
				13
		),
		10,
		24
	);
	const borderStyle =
		readTimerField( tabValues, 'timer_border_style', fieldPrefix ) ||
		'none';
	const borderWidth = clamp(
		Number(
			readTimerField( tabValues, 'timer_border_width', fieldPrefix ) ?? 0
		),
		0,
		20
	);
	const borderColor =
		readTimerField( tabValues, 'timer_border_color', fieldPrefix ) ||
		'#dcdcde';
	const valueColor =
		readTimerField( tabValues, 'timer_value_color', fieldPrefix ) || '';
	const captionColor =
		readTimerField( tabValues, 'timer_caption_color', fieldPrefix ) || '';
	const unitWidth = clamp(
		Number(
			readTimerField( tabValues, 'timer_unit_width', fieldPrefix ) ?? 72
		),
		40,
		200
	);
	const unitHeight = clamp(
		Number(
			readTimerField( tabValues, 'timer_unit_height', fieldPrefix ) ?? 72
		),
		40,
		200
	);
	const unitPadding = clamp(
		Number(
			readTimerField( tabValues, 'timer_unit_padding', fieldPrefix ) ?? 10
		),
		0,
		40
	);
	const unitBorderRadius = clamp(
		Number(
			readTimerField(
				tabValues,
				'timer_unit_border_radius',
				fieldPrefix
			) ?? 8
		),
		0,
		99
	);
	const unitGap = clamp(
		Number(
			readTimerField( tabValues, 'timer_unit_gap', fieldPrefix ) ?? 10
		),
		0,
		40
	);
	const mobileScale = clamp(
		Number(
			readTimerField( tabValues, 'timer_mobile_scale', fieldPrefix ) ?? 90
		),
		50,
		100
	);
	const displayText = fieldPrefix
		? ''
		: tabValues.timer_display_text ||
		  __( 'Prices go up when the timer hits zero.', 'dealpulse' );

	const units = [
		{
			key: 'days',
			value: '02',
			label:
				readTimerField( tabValues, 'timer_label_days', fieldPrefix ) ||
				__( 'days', 'dealpulse' ),
		},
		{
			key: 'hours',
			value: '14',
			label:
				readTimerField( tabValues, 'timer_label_hrs', fieldPrefix ) ||
				__( 'hours', 'dealpulse' ),
		},
		{
			key: 'minutes',
			value: '36',
			label:
				readTimerField( tabValues, 'timer_label_mins', fieldPrefix ) ||
				__( 'minutes', 'dealpulse' ),
		},
		{
			key: 'seconds',
			value: '58',
			label:
				readTimerField( tabValues, 'timer_label_secs', fieldPrefix ) ||
				__( 'seconds', 'dealpulse' ),
		},
	];
	const secondsPulse =
		readTimerField( tabValues, 'timer_seconds_pulse', fieldPrefix ) ===
		'show';

	const preview = (
		<div className="wpext-dealpulse-timer-preview">
			<TimerPreviewUnits
				skin={ skin }
				bg={ bg }
				labelColor={ labelColor }
				fontSize={ fontSize }
				labelSize={ labelSize }
				borderStyle={ borderStyle }
				borderWidth={ borderWidth }
				borderColor={ borderColor }
				valueColor={ valueColor }
				captionColor={ captionColor }
				unitWidth={ unitWidth }
				unitHeight={ unitHeight }
				unitPadding={ unitPadding }
				unitBorderRadius={ unitBorderRadius }
				unitGap={ unitGap }
				mobileScale={ mobileScale }
				displayText={ displayText }
				labels={ units }
				secondsPulse={ secondsPulse }
			/>
		</div>
	);

	if ( variant === 'dock' ) {
		return (
			<div className="wpext-dealpulse-elements-preview-dock wpext-dealpulse-elements-preview-dock--timer">
				<p className="wpext-dealpulse-elements-preview-dock__hint description">
					{ skinColorHint( skin ) }
				</p>
				{ preview }
			</div>
		);
	}

	return (
		<BaseControl
			label={ __( 'Preview', 'dealpulse' ) }
			help={ __(
				'Live preview of countdown timer skin, colors, and sizes.',
				'dealpulse'
			) }
			className="wpext-dealpulse-timer-preview-control"
		>
			{ preview }
		</BaseControl>
	);
}
