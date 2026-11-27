/**
 * DealPulse build config.
 *
 * One build, one `dist/` folder:
 *   dist/main-<version>.js  main.css  main-rtl.css  main.asset.php   (admin app)
 *   dist/public.js          public.css public-rtl.css public.asset.php (storefront)
 *
 * <version> is read from the plugin header in dealpulse.php, so the file name
 * always matches WPEXT_DEALPULSE_VERSION used by PHP to enqueue it.
 * No code-splitting: the file list is always the same, nothing else is emitted.
 */
const fs = require( 'fs' );
const path = require( 'path' );

// wp-scripts looks for src/index.js by default and stops with
// "No entry file discovered" when it is missing. Point its discovery at the
// admin folder so it never fails; the real entries are set explicitly below.
process.env.WP_SRC_DIRECTORY = process.env.WP_SRC_DIRECTORY || 'src/admin';

const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );

const base = Array.isArray( defaultConfig )
	? defaultConfig[ 0 ]
	: defaultConfig;

// Single source of truth for the version: the plugin header.
const header = fs.readFileSync(
	path.resolve( __dirname, 'dealpulse.php' ),
	'utf8'
);
const match = header.match( /^\s*\*\s*Version:\s*([0-9A-Za-z.\-]+)/m );
if ( ! match ) {
	throw new Error( 'Could not read "Version:" from dealpulse.php' );
}
const version = match[ 1 ];

// Resolve src/<dir>/index.(js|jsx|ts|tsx).
const entryFile = ( dir ) => {
	for ( const ext of [ 'js', 'jsx', 'ts', 'tsx' ] ) {
		const file = path.resolve( __dirname, 'src', dir, `index.${ ext }` );
		if ( fs.existsSync( file ) ) {
			return file;
		}
	}
	throw new Error( `No index file found in src/${ dir }` );
};

// The dependency plugin names the asset file after the JS file, which would give
// "main-<version>.asset.php". PHP loads dist/main.asset.php, so force that name.
const plugins = ( base.plugins || [] ).map( ( plugin ) => {
	if (
		plugin &&
		'DependencyExtractionWebpackPlugin' === plugin.constructor.name
	) {
		plugin.options = {
			...plugin.options,
			outputFilename: '[name].asset.php',
		};
	}
	return plugin;
} );

module.exports = {
	...base,
	plugins,
	entry: {
		main: entryFile( 'admin' ),
		public: entryFile( 'public' ),
	},
	output: {
		...base.output,
		path: path.resolve( __dirname, 'dist' ),
		filename: ( pathData ) =>
			'main' === pathData.chunk.name
				? `main-${ version }.js`
				: '[name].js',
	},
	optimization: {
		...base.optimization,
		splitChunks: false, // no vendor / shared chunks
		runtimeChunk: false,
	},
	performance: { hints: false },
};
