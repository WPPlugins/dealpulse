/**
 * Filters / rules builder (AND within blocks, OR between blocks).
 */
import { __ } from '@wordpress/i18n';
import { Button, SelectControl, TextControl } from '@wordpress/components';
import { trash } from '@wordpress/icons';
import {
	createGroupId,
	createRuleId,
	normalizeGroups,
	getRuleSummary,
	defaultRuleGroups,
} from '../../utils/rules-helpers';
import ProductSelect from './product-select';
import TaxonomySelect from './taxonomy-select';
import MultiSelectChips from './language-select';

const NO_OPERATOR_RULE_TYPES = [ 'general_always', 'general_all_products' ];

function flattenRuleOptions( groups ) {
	const flat = [];
	( groups || [] ).forEach( ( group ) => {
		( group.options || [] ).forEach( ( opt ) => {
			flat.push( {
				value: opt.value,
				label: opt.label,
			} );
		} );
	} );
	return flat;
}

function RuleValueFields( {
	rule,
	groupId,
	ruleId,
	fields,
	definitions,
	onChange,
} ) {
	if ( ! fields.length ) {
		const summary =
			getRuleSummary( rule.rule_type, rule, definitions ) ||
			definitions?.[ rule.rule_type ]?.summary ||
			'';

		if ( summary ) {
			return (
				<p className="wpext-dealpulse-rules-builder__value-summary">
					{ summary }
				</p>
			);
		}

		return (
			<span className="wpext-dealpulse-rules-builder__value-empty">
				{ __( '—', 'dealpulse' ) }
			</span>
		);
	}

	return fields.map( ( field ) => {
		if ( field.type === 'product_select' ) {
			return (
				<ProductSelect
					key={ field.key }
					value={ rule[ field.key ] || '' }
					onChange={ ( value ) =>
						onChange( groupId, ruleId, { [ field.key ]: value } )
					}
				/>
			);
		}
		if ( field.type === 'search' ) {
			return (
				<TaxonomySelect
					key={ field.key }
					taxonomy={ field.taxonomy || '' }
					value={ rule[ field.key ] || '' }
					onChange={ ( value ) =>
						onChange( groupId, ruleId, { [ field.key ]: value } )
					}
				/>
			);
		}
		if ( field.type === 'options_select' ) {
			return (
				<MultiSelectChips
					key={ field.key }
					options={ field.options || {} }
					value={ rule[ field.key ] || '' }
					onChange={ ( value ) =>
						onChange( groupId, ruleId, { [ field.key ]: value } )
					}
				/>
			);
		}
		if ( field.type === 'select' ) {
			return (
				<SelectControl
					key={ field.key }
					value={ rule[ field.key ] || '' }
					options={ [
						{
							label: __( 'Select…', 'dealpulse' ),
							value: '',
						},
						...( field.options || [] ),
					] }
					onChange={ ( value ) =>
						onChange( groupId, ruleId, { [ field.key ]: value } )
					}
					__nextHasNoMarginBottom
				/>
			);
		}
		if ( field.type === 'number' ) {
			return (
				<TextControl
					key={ field.key }
					type="number"
					value={ rule[ field.key ] || '' }
					placeholder={ field.placeholder || '' }
					onChange={ ( value ) =>
						onChange( groupId, ruleId, { [ field.key ]: value } )
					}
					__nextHasNoMarginBottom
				/>
			);
		}
		return (
			<TextControl
				key={ field.key }
				value={ rule[ field.key ] || '' }
				placeholder={ field.placeholder || '' }
				onChange={ ( value ) =>
					onChange( groupId, ruleId, { [ field.key ]: value } )
				}
				__nextHasNoMarginBottom
			/>
		);
	} );
}

function RuleConditionRow( {
	groupId,
	ruleId,
	rule,
	ruleOptions,
	definitions,
	onChange,
	onRemove,
	canRemove,
} ) {
	const def = definitions?.[ rule.rule_type ] || {};
	const operators = def.operators || [];
	const showOperators =
		! NO_OPERATOR_RULE_TYPES.includes( rule.rule_type ) &&
		operators.length > 0;
	const fields = def.fields || [];

	return (
		<div
			className="wpext-dealpulse-rules-builder__condition"
			data-ruleid={ ruleId }
		>
			<div className="wpext-dealpulse-rules-builder__condition-col wpext-dealpulse-rules-builder__condition-col--for">
				<span className="wpext-dealpulse-rules-builder__condition-label">
					{ __( 'For', 'dealpulse' ) }
				</span>
				<SelectControl
					value={ rule.rule_type }
					options={ [
						{ label: __( 'Select…', 'dealpulse' ), value: '' },
						...ruleOptions,
					] }
					onChange={ ( rule_type ) => {
						const nextDef = definitions?.[ rule_type ] || {};
						const patch = {
							rule_type,
							condition: '',
						};
						if ( ( nextDef.operators || [] ).length > 0 ) {
							patch.operator =
								nextDef.operators[ 0 ]?.value || '==';
						} else {
							patch.operator = '';
						}
						onChange( groupId, ruleId, patch );
					} }
					__nextHasNoMarginBottom
				/>
			</div>

			{ showOperators ? (
				<div className="wpext-dealpulse-rules-builder__condition-col wpext-dealpulse-rules-builder__condition-col--operator">
					<SelectControl
						value={ rule.operator || '==' }
						options={ operators.map( ( op ) => ( {
							label: op.label,
							value: op.value,
						} ) ) }
						onChange={ ( operator ) =>
							onChange( groupId, ruleId, { operator } )
						}
						__nextHasNoMarginBottom
					/>
				</div>
			) : null }

			<div className="wpext-dealpulse-rules-builder__condition-col wpext-dealpulse-rules-builder__condition-col--value">
				<span className="wpext-dealpulse-rules-builder__condition-label">
					{ __( 'Value', 'dealpulse' ) }
				</span>
				<div className="wpext-dealpulse-rules-builder__value-fields">
					<RuleValueFields
						rule={ rule }
						groupId={ groupId }
						ruleId={ ruleId }
						fields={ fields }
						definitions={ definitions }
						onChange={ onChange }
					/>
				</div>
			</div>

			{ canRemove ? (
				<div className="wpext-dealpulse-rules-builder__condition-remove">
					<Button
						icon={ trash }
						label={ __( 'Remove condition', 'dealpulse' ) }
						onClick={ () => onRemove( groupId, ruleId ) }
						showTooltip
					/>
				</div>
			) : null }
		</div>
	);
}

function AndDivider() {
	return (
		<div
			className="wpext-dealpulse-rules-builder__logic-divider wpext-dealpulse-rules-builder__logic-divider--and"
			aria-hidden="true"
		>
			<span>{ __( 'AND', 'dealpulse' ) }</span>
		</div>
	);
}

function OrDivider() {
	return (
		<div
			className="wpext-dealpulse-rules-builder__logic-divider wpext-dealpulse-rules-builder__logic-divider--or"
			aria-hidden="true"
		>
			<span>{ __( 'OR', 'dealpulse' ) }</span>
		</div>
	);
}

export default function RulesBuilder( { value, onChange, ruleTypes } ) {
	const groups = normalizeGroups( value );
	const groupKeys = Object.keys( groups );
	const ruleOptions = flattenRuleOptions( ruleTypes?.groups );
	const definitions = ruleTypes?.definitions || {};

	const updateGroups = ( next ) => {
		onChange( next );
	};

	const handleRuleChange = ( groupId, ruleId, patch ) => {
		const next = { ...groups };
		next[ groupId ] = {
			...next[ groupId ],
			[ ruleId ]: {
				...next[ groupId ][ ruleId ],
				...patch,
			},
		};
		updateGroups( next );
	};

	const addAndRule = ( groupId ) => {
		const ruleId = createRuleId();
		const next = { ...groups };
		next[ groupId ] = {
			...next[ groupId ],
			[ ruleId ]: {
				rule_type: 'general_always',
				operator: '',
				condition: '',
			},
		};
		updateGroups( next );
	};

	const removeRule = ( groupId, ruleId ) => {
		const next = { ...groups };
		const group = { ...( next[ groupId ] || {} ) };
		delete group[ ruleId ];

		if ( Object.keys( group ).length === 0 ) {
			delete next[ groupId ];
		} else {
			next[ groupId ] = group;
		}

		if ( Object.keys( next ).length === 0 ) {
			updateGroups( defaultRuleGroups() );
			return;
		}

		updateGroups( next );
	};

	const addOrGroup = () => {
		const idx = groupKeys.length;
		const groupId = createGroupId( idx );
		const ruleId = createRuleId();
		updateGroups( {
			...groups,
			[ groupId ]: {
				[ ruleId ]: {
					rule_type: 'general_always',
					operator: '',
					condition: '',
				},
			},
		} );
	};

	const clearAll = () => {
		updateGroups( defaultRuleGroups() );
	};

	const totalGroups = groupKeys.length;

	return (
		<div className="wpext-dealpulse-rules-builder">
			<div className="wpext-dealpulse-rules-builder__card">
				<div className="wpext-dealpulse-rules-builder__card-head">
					<h4 className="wpext-dealpulse-rules-builder__card-title">
						{ __( 'Filters', 'dealpulse' ) }
					</h4>
					<p className="wpext-dealpulse-rules-builder__card-desc description">
						{ __(
							'Apply this deal when these conditions are matched.',
							'dealpulse'
						) }
					</p>
				</div>

				<div
					className="wpext-dealpulse-rules-builder__groups"
					id="wpext-dealpulse-rules-groups"
				>
					{ groupKeys.map( ( groupId, groupIndex ) => {
						const groupRules = groups[ groupId ] || {};
						const ruleIds = Object.keys( groupRules );
						const canRemoveAny =
							totalGroups > 1 || ruleIds.length > 1;

						return (
							<div
								key={ groupId }
								className="wpext-dealpulse-rules-builder__group-wrap"
							>
								{ groupIndex > 0 ? <OrDivider /> : null }
								<div
									className="wpext-dealpulse-rules-builder__block"
									data-groupid={ groupId }
								>
									{ ruleIds.map( ( ruleId, ruleIndex ) => (
										<div
											key={ ruleId }
											className="wpext-dealpulse-rules-builder__condition-wrap"
										>
											{ ruleIndex > 0 ? (
												<AndDivider />
											) : null }
											<RuleConditionRow
												groupId={ groupId }
												ruleId={ ruleId }
												rule={ groupRules[ ruleId ] }
												ruleOptions={ ruleOptions }
												definitions={ definitions }
												onChange={ handleRuleChange }
												onRemove={ removeRule }
												canRemove={ canRemoveAny }
											/>
										</div>
									) ) }

									<Button
										variant="secondary"
										className="wpext-dealpulse-rules-builder__add-btn wpext-dealpulse-rules-builder__add-btn--and"
										onClick={ () => addAndRule( groupId ) }
									>
										{ __( 'AND Condition', 'dealpulse' ) }
									</Button>
								</div>
							</div>
						);
					} ) }

					<Button
						variant="secondary"
						className="wpext-dealpulse-rules-builder__add-btn wpext-dealpulse-rules-builder__add-btn--or"
						onClick={ addOrGroup }
					>
						{ __( 'OR Condition', 'dealpulse' ) }
					</Button>
				</div>

				<div className="wpext-dealpulse-rules-builder__footer">
					<Button variant="secondary" onClick={ clearAll }>
						{ __( 'Clear Filters', 'dealpulse' ) }
					</Button>
				</div>
			</div>
		</div>
	);
}
