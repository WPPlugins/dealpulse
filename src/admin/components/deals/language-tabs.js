/**
 * Language pill tabs — each locale is a separate deal variant.
 */
import classNames from 'classnames';

export default function LanguageTabs( {
	entries = [],
	activeLocale = '',
	localeVariants = {},
	onChange = () => {},
	className = '',
} ) {
	if ( ! entries.length ) {
		return null;
	}

	return (
		<div
			className={ classNames( 'wpext-dealpulse-lang-tabs', className ) }
			role="tablist"
			aria-label="Deal languages"
		>
			{ entries.map( ( [ code, label ] ) => {
				const variant = localeVariants[ code ] || {};
				const isActive = variant.status === 'active';

				return (
					<button
						key={ code }
						type="button"
						role="tab"
						aria-selected={ activeLocale === code }
						className={ classNames(
							'wpext-dealpulse-lang-tabs__pill',
							activeLocale === code && 'is-active',
							isActive && 'is-running'
						) }
						onClick={ () => onChange( code ) }
					>
						<span
							className={ classNames(
								'wpext-dealpulse-lang-tabs__dot',
								isActive ? 'is-on' : 'is-off'
							) }
							aria-hidden="true"
						/>
						{ label }
					</button>
				);
			} ) }
		</div>
	);
}
