/**
 * Draggable position slider for counter bar horizontal placement.
 */
import { __, sprintf } from '@wordpress/i18n';
import { BaseControl } from '@wordpress/components';
import { useCallback, useRef } from '@wordpress/element';

function clamp( value, min, max ) {
	return Math.min( max, Math.max( min, value ) );
}

export default function PositionSliderControl( {
	field,
	value,
	onChange,
	tabValues,
	hideLabel = false,
} ) {
	const trackRef = useRef( null );
	const min = field.min ?? 1;
	const max = field.max ?? 100;
	const current = clamp( Number( value ?? field.default ?? 50 ), min, max );
	const widthField = field.width_field || 'bar_width';
	const barWidth = clamp(
		Number( tabValues?.[ widthField ] ?? 100 ),
		1,
		100
	);

	const setFromClientX = useCallback(
		( clientX ) => {
			const track = trackRef.current;
			if ( ! track ) {
				return;
			}
			const rect = track.getBoundingClientRect();
			if ( rect.width <= 0 ) {
				return;
			}
			const ratio = clamp( ( clientX - rect.left ) / rect.width, 0, 1 );
			const next = Math.round( min + ratio * ( max - min ) );
			onChange( next );
		},
		[ min, max, onChange ]
	);

	const onPointerDown = ( event ) => {
		event.preventDefault();
		setFromClientX( event.clientX );

		const onMove = ( moveEvent ) => setFromClientX( moveEvent.clientX );
		const onUp = () => {
			window.removeEventListener( 'pointermove', onMove );
			window.removeEventListener( 'pointerup', onUp );
		};

		window.addEventListener( 'pointermove', onMove );
		window.addEventListener( 'pointerup', onUp );
	};

	const positionPct = ( ( current - min ) / ( max - min ) ) * 100;

	return (
		<BaseControl
			label={ hideLabel ? undefined : field.label }
			help={ hideLabel ? undefined : field.description }
		>
			<div className="wpext-dealpulse-position-slider">
				<div
					ref={ trackRef }
					className="wpext-dealpulse-position-slider__track"
					onPointerDown={ onPointerDown }
					role="slider"
					aria-valuemin={ min }
					aria-valuemax={ max }
					aria-valuenow={ current }
					tabIndex={ 0 }
				>
					<div
						className="wpext-dealpulse-position-slider__preview-bar"
						style={ {
							left: `${ positionPct }%`,
							width: `${ barWidth }%`,
						} }
					>
						<span className="wpext-dealpulse-position-slider__preview-fill" />
					</div>
				</div>
				<span className="wpext-dealpulse-position-slider__value">
					{ sprintf(
						/* translators: 1: position percent, 2: width percent */
						__( '%1$d%% · width %2$d%%', 'dealpulse' ),
						current,
						barWidth
					) }
				</span>
			</div>
		</BaseControl>
	);
}

export function RangeSliderControl( {
	field,
	value,
	onChange,
	hideLabel = false,
} ) {
	const min = field.min ?? 1;
	const max = field.max ?? 100;
	const current = clamp( Number( value ?? field.default ?? max ), min, max );

	return (
		<BaseControl
			label={ hideLabel ? undefined : field.label }
			help={ hideLabel ? undefined : field.description }
		>
			<div className="wpext-dealpulse-range-slider">
				<input
					type="range"
					min={ min }
					max={ max }
					value={ current }
					onChange={ ( e ) => onChange( Number( e.target.value ) ) }
				/>
				<span className="wpext-dealpulse-range-slider__value">
					{ sprintf(
						/* translators: %d: width percentage */
						__( '%d%%', 'dealpulse' ),
						current
					) }
				</span>
			</div>
		</BaseControl>
	);
}
