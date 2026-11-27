/**
 * Fixed right-side live preview for timer + counter bar (deal editor).
 */
import { __ } from '@wordpress/i18n';
import { applyFilters } from '@wordpress/hooks';
import { useCallback, useEffect, useRef, useState } from '@wordpress/element';
import { createPortal } from '@wordpress/element';
import { Button } from '@wordpress/components';
import { close } from '@wordpress/icons';
import CounterBarPreview from './counter-bar-preview';
import CounterTimerPreview from './counter-timer-preview';

const CORE_DOCK_SECTIONS = {
	timer: {
		title: __( 'Countdown timer preview', 'dealpulse' ),
		Component: CounterTimerPreview,
	},
	counter_bar: {
		title: __( 'Counter bar preview', 'dealpulse' ),
		Component: CounterBarPreview,
	},
};

/**
 * Preview panels by element section ID. Add-ons add their own with the
 * `wpextDealpulse.elementPreviews` filter: { [sectionId]: { title, Component } }.
 *
 * @return {Object} Preview definitions.
 */
export function getDockSections() {
	return applyFilters( 'wpextDealpulse.elementPreviews', {
		...CORE_DOCK_SECTIONS,
	} );
}

const WIDTH_STORAGE_KEY = 'wpext_dealpulse_elements_preview_width';
const DEFAULT_WIDTH = 420;
const MIN_WIDTH = 320;
const MAX_WIDTH = 720;

function clampWidth( value ) {
	return Math.min( MAX_WIDTH, Math.max( MIN_WIDTH, value ) );
}

function readStoredWidth() {
	if ( typeof window === 'undefined' ) {
		return DEFAULT_WIDTH;
	}
	const stored = parseInt(
		window.sessionStorage.getItem( WIDTH_STORAGE_KEY ),
		10
	);
	return Number.isFinite( stored ) ? clampWidth( stored ) : DEFAULT_WIDTH;
}

function applyPreviewWidth( width ) {
	const canvas = document.querySelector( '.wpext-dealpulse-deal-fs__canvas' );
	if ( canvas ) {
		canvas.style.setProperty(
			'--wpext-dealpulse-elements-preview-width',
			`${ width }px`
		);
	}
}

export default function ElementsLivePreviewDock( {
	sectionId,
	tabValues = {},
	onClose,
} ) {
	const config = getDockSections()[ sectionId ];
	const [ width, setWidth ] = useState( readStoredWidth );
	const draggingRef = useRef( false );

	const persistWidth = useCallback( ( nextWidth ) => {
		const clamped = clampWidth( nextWidth );
		setWidth( clamped );
		applyPreviewWidth( clamped );
		if ( typeof window !== 'undefined' ) {
			window.sessionStorage.setItem(
				WIDTH_STORAGE_KEY,
				String( clamped )
			);
		}
	}, [] );

	useEffect( () => {
		if ( ! config ) {
			return undefined;
		}

		const canvas = document.querySelector(
			'.wpext-dealpulse-deal-fs__canvas'
		);
		canvas?.classList.add(
			'wpext-dealpulse-deal-fs__canvas--elements-preview'
		);
		applyPreviewWidth( width );

		return () => {
			canvas?.classList.remove(
				'wpext-dealpulse-deal-fs__canvas--elements-preview'
			);
			canvas?.style.removeProperty(
				'--wpext-dealpulse-elements-preview-width'
			);
		};
	}, [ config, sectionId, width ] );

	useEffect( () => {
		const onPointerMove = ( event ) => {
			if ( ! draggingRef.current ) {
				return;
			}
			const next = window.innerWidth - event.clientX;
			persistWidth( next );
		};

		const onPointerUp = () => {
			draggingRef.current = false;
			document.body.classList.remove(
				'wpext-dealpulse-elements-live-dock--resizing'
			);
		};

		window.addEventListener( 'pointermove', onPointerMove );
		window.addEventListener( 'pointerup', onPointerUp );

		return () => {
			window.removeEventListener( 'pointermove', onPointerMove );
			window.removeEventListener( 'pointerup', onPointerUp );
			document.body.classList.remove(
				'wpext-dealpulse-elements-live-dock--resizing'
			);
		};
	}, [ persistWidth ] );

	const startResize = ( event ) => {
		event.preventDefault();
		draggingRef.current = true;
		document.body.classList.add(
			'wpext-dealpulse-elements-live-dock--resizing'
		);
	};

	if ( ! config || typeof document === 'undefined' ) {
		return null;
	}

	const PreviewComponent = config.Component;

	return createPortal(
		<aside
			className="wpext-dealpulse-elements-live-dock"
			style={ {
				'--wpext-dealpulse-elements-preview-width': `${ width }px`,
			} }
			aria-label={ config.title }
		>
			<button
				type="button"
				className="wpext-dealpulse-elements-live-dock__resize"
				aria-label={ __( 'Drag to resize preview', 'dealpulse' ) }
				onPointerDown={ startResize }
			/>
			<div className="wpext-dealpulse-elements-live-dock__header">
				<div className="wpext-dealpulse-elements-live-dock__header-main">
					<p className="wpext-dealpulse-elements-live-dock__title">
						{ __( 'Live preview', 'dealpulse' ) }
					</p>
					<p className="wpext-dealpulse-elements-live-dock__width description">
						{ __( 'Drag left edge to resize', 'dealpulse' ) }
					</p>
				</div>
				<Button
					icon={ close }
					label={ __( 'Hide preview', 'dealpulse' ) }
					onClick={ onClose }
					className="wpext-dealpulse-elements-live-dock__close"
				/>
			</div>
			<div className="wpext-dealpulse-elements-live-dock__body">
				<PreviewComponent tabValues={ tabValues } variant="dock" />
			</div>
		</aside>,
		document.body
	);
}
