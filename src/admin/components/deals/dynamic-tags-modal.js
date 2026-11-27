/**
 * Dynamic Tags modal */
import { useEffect, useMemo, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { Button, Modal, SearchControl } from '@wordpress/components';
import { copy } from '@wordpress/icons';

function getDynamicTagsConfig() {
	if ( typeof wpextDealpulseLocalize === 'undefined' ) {
		return { groups: [], contexts: [] };
	}
	return wpextDealpulseLocalize.dynamic_tags || { groups: [], contexts: [] };
}

function filterGroups( groups, context, search ) {
	const term = ( search || '' ).trim().toLowerCase();

	return ( groups || [] )
		.map( ( group ) => {
			const tags = ( group.tags || [] ).filter( ( tagItem ) => {
				if (
					context &&
					context !== 'all' &&
					Array.isArray( tagItem.contexts ) &&
					tagItem.contexts.length
				) {
					if ( ! tagItem.contexts.includes( context ) ) {
						return false;
					}
				}
				if ( ! term ) {
					return true;
				}
				const hay = `${ tagItem.tag || '' } ${ tagItem.label || '' } ${
					tagItem.token || ''
				}`.toLowerCase();
				return hay.includes( term );
			} );
			return { ...group, tags };
		} )
		.filter( ( group ) => group.tags.length > 0 );
}

function copyToken( token ) {
	if ( navigator.clipboard?.writeText ) {
		navigator.clipboard.writeText( token );
		return;
	}
	const el = document.createElement( 'textarea' );
	el.value = token;
	document.body.appendChild( el );
	el.select();
	document.execCommand( 'copy' );
	document.body.removeChild( el );
}

export default function DynamicTagsModal( {
	isOpen,
	onClose,
	context = 'deal',
	onSelect,
} ) {
	const [ search, setSearch ] = useState( '' );
	const [ activeGroup, setActiveGroup ] = useState( '' );
	const [ copied, setCopied ] = useState( '' );

	const { groups: allGroups } = getDynamicTagsConfig();

	const filtered = useMemo(
		() => filterGroups( allGroups, context, search ),
		[ allGroups, context, search ]
	);

	useEffect( () => {
		if ( ! isOpen ) {
			setSearch( '' );
			setCopied( '' );
			return;
		}
		if (
			filtered.length &&
			! filtered.find( ( g ) => g.key === activeGroup )
		) {
			setActiveGroup( filtered[ 0 ].key );
		}
	}, [ isOpen, filtered, activeGroup ] );

	const activeTags = useMemo( () => {
		const group = filtered.find( ( g ) => g.key === activeGroup );
		return group?.tags || [];
	}, [ filtered, activeGroup ] );

	const handleUse = ( tagItem ) => {
		const token = tagItem.token || `{{${ tagItem.tag }}}`;
		onSelect?.( token );
		onClose?.();
	};

	const handleCopy = ( tagItem, e ) => {
		e.stopPropagation();
		const token = tagItem.token || `{{${ tagItem.tag }}}`;
		copyToken( token );
		setCopied( tagItem.tag );
		setTimeout( () => setCopied( '' ), 2000 );
	};

	if ( ! isOpen ) {
		return null;
	}

	return (
		<Modal
			title={ __( 'Dynamic Tags', 'dealpulse' ) }
			onRequestClose={ onClose }
			className="wpext-dealpulse-dynamic-tags-modal"
			size="large"
		>
			<div className="wpext-dealpulse-dynamic-tags-modal__toolbar">
				<SearchControl
					value={ search }
					onChange={ setSearch }
					placeholder={ __( 'Search by name', 'dealpulse' ) }
					__nextHasNoMarginBottom
				/>
			</div>
			<div className="wpext-dealpulse-dynamic-tags-modal__body">
				<nav
					className="wpext-dealpulse-dynamic-tags-modal__sidebar"
					aria-label={ __( 'Tag groups', 'dealpulse' ) }
				>
					{ filtered.map( ( group ) => (
						<button
							key={ group.key }
							type="button"
							className={ `wpext-dealpulse-dynamic-tags-modal__nav-item${
								activeGroup === group.key ? ' is-active' : ''
							}` }
							onClick={ () => setActiveGroup( group.key ) }
						>
							{ group.label }
						</button>
					) ) }
				</nav>
				<div className="wpext-dealpulse-dynamic-tags-modal__content">
					{ filtered.length === 0 ? (
						<p className="description">
							{ __(
								'No dynamic tags match your search.',
								'dealpulse'
							) }
						</p>
					) : (
						<table className="wpext-dealpulse-dynamic-tags-modal__table">
							<thead>
								<tr>
									<th>{ __( 'Label', 'dealpulse' ) }</th>
									<th>{ __( 'Tag', 'dealpulse' ) }</th>
									<th className="wpext-dealpulse-dynamic-tags-modal__copy-col" />
								</tr>
							</thead>
							<tbody>
								{ activeTags.map( ( tagItem ) => {
									const token =
										tagItem.token || `{{${ tagItem.tag }}}`;
									return (
										<tr key={ tagItem.tag }>
											<td className="wpext-dealpulse-dynamic-tags-modal__label">
												<button
													type="button"
													className="wpext-dealpulse-dynamic-tags-modal__row-btn"
													onClick={ () =>
														handleUse( tagItem )
													}
												>
													{ tagItem.label }
												</button>
											</td>
											<td className="wpext-dealpulse-dynamic-tags-modal__token">
												<code>{ token }</code>
											</td>
											<td className="wpext-dealpulse-dynamic-tags-modal__copy-col">
												<Button
													type="button"
													icon={ copy }
													label={
														copied === tagItem.tag
															? __(
																	'Copied',
																	'dealpulse'
															  )
															: __(
																	'Copy tag',
																	'dealpulse'
															  )
													}
													onClick={ ( e ) =>
														handleCopy( tagItem, e )
													}
													size="small"
													variant="tertiary"
												/>
											</td>
										</tr>
									);
								} ) }
							</tbody>
						</table>
					) }
				</div>
			</div>
			<p className="description wpext-dealpulse-dynamic-tags-modal__footer">
				{ __(
					'Click a label to insert, or use the copy icon. Tags are replaced on the storefront with live data.',
					'dealpulse'
				) }
			</p>
		</Modal>
	);
}
