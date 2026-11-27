/**
 * Relative schedule labels for deal list status badges.
 */
import { __, sprintf } from '@wordpress/i18n';
import { getStoreNowMs, storeDatetimeToMs } from './store-clock';

function pad( n ) {
	return String( n ).padStart( 2, '0' );
}

/**
 * Countdown like 30:12 — trim leading zero hour segments (00:30:12 → 30:12).
 *
 * @param {number} totalSeconds
 * @return {string}
 */
export function formatCompactCountdown( totalSeconds ) {
	const safe = Math.max( 0, Math.floor( totalSeconds ) );
	const days = Math.floor( safe / 86400 );
	const hours = Math.floor( ( safe % 86400 ) / 3600 );
	const minutes = Math.floor( ( safe % 3600 ) / 60 );
	const seconds = safe % 60;

	if ( days > 0 ) {
		return `${ days }d ${ pad( hours ) }:${ pad( minutes ) }:${ pad(
			seconds
		) }`;
	}
	if ( hours > 0 ) {
		return `${ pad( hours ) }:${ pad( minutes ) }:${ pad( seconds ) }`;
	}
	return `${ pad( minutes ) }:${ pad( seconds ) }`;
}

function formatDurationParts( totalSeconds ) {
	const safe = Math.max( 0, Math.floor( totalSeconds ) );
	const days = Math.floor( safe / 86400 );
	const hours = Math.floor( ( safe % 86400 ) / 3600 );
	const minutes = Math.floor( ( safe % 3600 ) / 60 );

	if ( days > 0 && ( hours > 0 || minutes > 0 ) ) {
		const dayLabel =
			days === 1
				? __( '1 day', 'dealpulse' )
				: sprintf(
						/* translators: %d: number of days */
						__( '%d days', 'dealpulse' ),
						days
				  );
		const minutePart =
			minutes > 0
				? minutes === 1
					? __( '1 min', 'dealpulse' )
					: sprintf(
							/* translators: %d: minutes */
							__( '%d mins', 'dealpulse' ),
							minutes
					  )
				: hours === 1
				? __( '1 hour', 'dealpulse' )
				: sprintf(
						/* translators: %d: hours */
						__( '%d hours', 'dealpulse' ),
						hours
				  );
		return sprintf(
			/* translators: 1: day phrase, 2: hour or minute phrase */
			__( '%1$s and %2$s', 'dealpulse' ),
			dayLabel,
			minutePart
		);
	}

	if ( days > 0 ) {
		return days === 1
			? __( '1 day', 'dealpulse' )
			: sprintf(
					/* translators: %d: number of days */
					__( '%d days', 'dealpulse' ),
					days
			  );
	}
	if ( hours > 0 ) {
		return hours === 1
			? __( '1 hour', 'dealpulse' )
			: sprintf(
					/* translators: %d: hours */
					__( '%d hours', 'dealpulse' ),
					hours
			  );
	}
	if ( minutes > 0 ) {
		return minutes === 1
			? __( '1 min', 'dealpulse' )
			: sprintf(
					/* translators: %d: minutes */
					__( '%d mins', 'dealpulse' ),
					minutes
			  );
	}
	return __( 'less than 1 min', 'dealpulse' );
}

function resolveScheduleMs( row, field ) {
	const tsKey = field === 'start_at' ? 'runtime_start_ts' : 'runtime_end_ts';
	const ts = parseInt( row?.[ tsKey ], 10 );
	if ( ts > 0 ) {
		return ts * 1000;
	}

	const runtimeKey =
		field === 'start_at' ? 'runtime_start_at' : 'runtime_end_at';
	if ( row?.[ runtimeKey ] ) {
		return storeDatetimeToMs( row[ runtimeKey ] );
	}

	if ( row?.[ field ] ) {
		return storeDatetimeToMs( row[ field ] );
	}
	const sched = row?.settings?.schedule || {};
	const date = field === 'start_at' ? sched.start_date : sched.end_date;
	const time = field === 'start_at' ? sched.start_time : sched.end_time;
	if ( ! date ) {
		return null;
	}
	return storeDatetimeToMs(
		time ? `${ date } ${ time }` : `${ date } 00:00:00`
	);
}

export function getDealRuntimeMeta( row, nowMs = getStoreNowMs() ) {
	const status = String( row?.display_status || row?.status || 'inactive' );
	const startMs = resolveScheduleMs( row, 'start_at' );
	const endMs = resolveScheduleMs( row, 'end_at' );

	return {
		status,
		startMs,
		endMs,
		nowMs,
	};
}

/**
 * @param {Object} row     Deal row.
 * @param {number} [nowMs]
 * @return {string}
 */
export function getDealStatusLabel( row, nowMs = getStoreNowMs() ) {
	const { status } = getDealRuntimeMeta( row, nowMs );

	const labels = {
		inactive: __( 'Inactive', 'dealpulse' ),
		scheduled: __( 'Scheduled', 'dealpulse' ),
		running: __( 'Running', 'dealpulse' ),
		finished: __( 'Finished', 'dealpulse' ),
		active: __( 'Active', 'dealpulse' ),
	};

	return labels[ status ] || labels.inactive;
}

/**
 * @param {Object} row     Deal row.
 * @param {number} [nowMs]
 * @return {{ label: string, countdown: boolean }}
 */
export function getDealTimerLabel( row, nowMs = getStoreNowMs() ) {
	const { status, startMs, endMs } = getDealRuntimeMeta( row, nowMs );
	const empty = { label: '—', countdown: false };
	const isLive = status === 'running' || status === 'active';

	if ( isLive && endMs ) {
		const diffSec = Math.max( 0, Math.floor( ( endMs - nowMs ) / 1000 ) );
		if ( diffSec === 0 && endMs <= nowMs ) {
			return {
				label: sprintf(
					/* translators: %s: relative time since expiry */
					__( 'Expired %s ago', 'dealpulse' ),
					formatDurationParts( 0 )
				),
				countdown: false,
				expired: true,
			};
		}
		return {
			label: formatCompactCountdown( diffSec ),
			countdown: true,
		};
	}

	if ( status === 'scheduled' && startMs ) {
		const diffSec = Math.max( 0, Math.floor( ( startMs - nowMs ) / 1000 ) );
		return {
			label: formatCompactCountdown( diffSec ),
			countdown: true,
		};
	}

	if ( status === 'finished' && endMs ) {
		const diffSec = Math.max( 0, Math.floor( ( nowMs - endMs ) / 1000 ) );
		return {
			label: sprintf(
				/* translators: %s: relative time since expiry */
				__( 'Expired %s ago', 'dealpulse' ),
				formatDurationParts( diffSec )
			),
			countdown: false,
			expired: true,
		};
	}

	return empty;
}

/**
 * @param {Object} row     Deal row.
 * @param {number} [nowMs]
 * @return {{ label: string, countdown: boolean }}
 */
export function getDealRuntimeLabel( row, nowMs = getStoreNowMs() ) {
	const { status, startMs, endMs } = getDealRuntimeMeta( row, nowMs );

	if ( status === 'inactive' ) {
		return { label: __( 'Inactive', 'dealpulse' ), countdown: false };
	}

	if ( status === 'scheduled' && startMs ) {
		const diffSec = Math.max( 0, Math.floor( ( startMs - nowMs ) / 1000 ) );
		return {
			label: sprintf(
				/* translators: %s: relative time until start */
				__( 'Will start in %s', 'dealpulse' ),
				formatDurationParts( diffSec )
			),
			countdown: false,
		};
	}

	if ( status === 'finished' && endMs ) {
		const diffSec = Math.max( 0, Math.floor( ( nowMs - endMs ) / 1000 ) );
		return {
			label: sprintf(
				/* translators: %s: relative time since expiry */
				__( 'Expired %s ago', 'dealpulse' ),
				formatDurationParts( diffSec )
			),
			countdown: false,
		};
	}

	if ( status === 'running' && endMs ) {
		const diffSec = Math.max( 0, Math.floor( ( endMs - nowMs ) / 1000 ) );
		return {
			label: formatCompactCountdown( diffSec ),
			countdown: true,
		};
	}

	if ( status === 'running' ) {
		return { label: __( 'Running', 'dealpulse' ), countdown: false };
	}

	const fallback = {
		scheduled: __( 'Scheduled', 'dealpulse' ),
		finished: __( 'Finished', 'dealpulse' ),
		active: __( 'Active', 'dealpulse' ),
	};
	return {
		label: fallback[ status ] || __( 'Inactive', 'dealpulse' ),
		countdown: false,
	};
}
