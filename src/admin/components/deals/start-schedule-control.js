/**
 * Relative start time: presets + custom offset + preview (store timezone).
 */
import { __ } from '@wordpress/i18n';
import { useEffect, useMemo } from '@wordpress/element';
import { BaseControl, SelectControl, TextControl } from '@wordpress/components';

export const START_OFFSET_PRESETS = [
	{ value: '1', label: __( '1 minute after', 'dealpulse' ) },
	{ value: '3', label: __( '3 minutes after', 'dealpulse' ) },
	{ value: '5', label: __( '5 minutes after', 'dealpulse' ) },
	{ value: '15', label: __( '15 minutes after', 'dealpulse' ) },
	{ value: '30', label: __( '30 minutes after', 'dealpulse' ) },
	{ value: '60', label: __( '1 hour after', 'dealpulse' ) },
	{ value: '80', label: __( '1 hour 20 minutes after', 'dealpulse' ) },
	{ value: 'custom', label: __( 'Custom…', 'dealpulse' ) },
];

function getStoreNowMs() {
	const storeNowTs = window.wpextDealpulseLocalize?.store_now_ts;
	return storeNowTs ? parseInt( storeNowTs, 10 ) * 1000 : Date.now();
}

export function totalMinutesFromSchedule( schedule = {} ) {
	const preset = schedule.start_offset_preset ?? '1';
	if ( preset !== 'custom' ) {
		return Math.max( 1, parseInt( preset, 10 ) || 1 );
	}
	const hours = parseInt( schedule.start_offset_hours, 10 ) || 0;
	const mins = parseInt( schedule.start_offset_minutes, 10 ) || 0;
	return Math.max( 1, hours * 60 + mins );
}

export function computeStartDatetime( totalMinutes ) {
	const d = new Date( getStoreNowMs() + totalMinutes * 60 * 1000 );
	const pad = ( n ) => String( n ).padStart( 2, '0' );
	return {
		start_date: `${ d.getFullYear() }-${ pad( d.getMonth() + 1 ) }-${ pad(
			d.getDate()
		) }`,
		start_time: `${ pad( d.getHours() ) }:${ pad( d.getMinutes() ) }:${ pad(
			d.getSeconds()
		) }`,
	};
}

export function formatStartPreview( dateStr, timeStr ) {
	if ( ! dateStr ) {
		return '';
	}
	const d = new Date( dateStr + ( timeStr ? 'T' + timeStr : 'T00:00:00' ) );
	if ( isNaN( d.getTime() ) ) {
		return dateStr;
	}
	return (
		d.toLocaleDateString( 'en-US', {
			year: 'numeric',
			month: 'long',
			day: 'numeric',
		} ) +
		' ' +
		d.toLocaleTimeString( 'en-US', {
			hour: 'numeric',
			minute: '2-digit',
			hour12: true,
		} )
	);
}

export function buildRelativeStartPatch(
	scheduleValues = {},
	nextPreset,
	hours,
	minutes
) {
	const nextSchedule = {
		...scheduleValues,
		start_offset_preset: nextPreset,
		start_offset_hours: hours ?? scheduleValues.start_offset_hours ?? 0,
		start_offset_minutes:
			minutes ?? scheduleValues.start_offset_minutes ?? 0,
	};
	const computed = computeStartDatetime(
		totalMinutesFromSchedule( nextSchedule )
	);
	const patch = {
		start_offset_preset: nextPreset,
		start_date: computed.start_date,
		start_time: computed.start_time,
	};

	if ( nextPreset === 'custom' ) {
		patch.start_offset_hours = hours ?? 0;
		patch.start_offset_minutes = minutes ?? 0;
	}

	return patch;
}

export default function StartScheduleControl( {
	scheduleValues = {},
	onBatchFieldChange,
} ) {
	const preset = scheduleValues.start_offset_preset ?? '1';
	const isCustom = preset === 'custom';

	const preview = useMemo( () => {
		const computed = computeStartDatetime(
			totalMinutesFromSchedule( scheduleValues )
		);
		return formatStartPreview( computed.start_date, computed.start_time );
	}, [
		preset,
		scheduleValues.start_offset_hours,
		scheduleValues.start_offset_minutes,
	] );

	const applyOffset = ( nextPreset, hours, minutes ) => {
		onBatchFieldChange?.(
			buildRelativeStartPatch(
				scheduleValues,
				nextPreset,
				hours,
				minutes
			)
		);
	};

	useEffect( () => {
		applyOffset(
			scheduleValues.start_offset_preset || '1',
			scheduleValues.start_offset_hours ?? 0,
			scheduleValues.start_offset_minutes ?? 0
		);
		// Sync datetimes when switching to relative start mode.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [] );

	return (
		<div className="wpext-dealpulse-start-schedule">
			<BaseControl
				label={ __( 'Start after', 'dealpulse' ) }
				help={ __(
					'Deal start is calculated from the current store time when you save.',
					'dealpulse'
				) }
			>
				<SelectControl
					value={ preset }
					options={ START_OFFSET_PRESETS }
					onChange={ ( v ) => {
						if ( v === 'custom' ) {
							applyOffset(
								'custom',
								scheduleValues.start_offset_hours ?? 0,
								scheduleValues.start_offset_minutes ?? 5
							);
							return;
						}
						applyOffset( v, 0, 0 );
					} }
					__next40pxDefaultSize
					__nextHasNoMarginBottom
				/>
			</BaseControl>

			{ isCustom ? (
				<div className="wpext-dealpulse-start-schedule__custom">
					<TextControl
						type="number"
						label={ __( 'Hours', 'dealpulse' ) }
						min={ 0 }
						value={ String(
							scheduleValues.start_offset_hours ?? 0
						) }
						onChange={ ( v ) =>
							applyOffset(
								'custom',
								v === '' ? 0 : parseInt( v, 10 ) || 0,
								scheduleValues.start_offset_minutes ?? 0
							)
						}
						__next40pxDefaultSize
						__nextHasNoMarginBottom
					/>
					<TextControl
						type="number"
						label={ __( 'Minutes', 'dealpulse' ) }
						min={ 0 }
						max={ 59 }
						value={ String(
							scheduleValues.start_offset_minutes ?? 0
						) }
						onChange={ ( v ) =>
							applyOffset(
								'custom',
								scheduleValues.start_offset_hours ?? 0,
								v === '' ? 0 : parseInt( v, 10 ) || 0
							)
						}
						__next40pxDefaultSize
						__nextHasNoMarginBottom
					/>
				</div>
			) : null }

			{ preview ? (
				<p className="wpext-dealpulse-start-schedule__preview description">
					<strong>{ __( 'Starts on:', 'dealpulse' ) }</strong>{ ' ' }
					{ preview }
				</p>
			) : null }
		</div>
	);
}
