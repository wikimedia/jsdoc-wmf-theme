'use strict';

const { defineConfig, globalIgnores } = require( 'eslint/config' );
const wikimedia = require( 'eslint-config-wikimedia/flat' );

module.exports = defineConfig( [
	globalIgnores( [
		// Libs
		'static/scripts/lib/'
	] ),

	// Node.js code: publish.js, Gruntfile.js, src/, plugins/, tools/, tests/
	{
		ignores: [ 'static/scripts/**' ],
		extends: [ wikimedia( 'common', 'node', 'language/es2023' ) ]
	},

	// QUnit tests
	{
		files: [ 'tests/**' ],
		extends: [ wikimedia( 'qunit' ) ]
	},

	// Client-side scripts
	{
		files: [ 'static/scripts/**' ],
		extends: [ wikimedia( 'client', 'jquery' ) ],
		rules: {
			'no-implicit-globals': 'off',
			'prefer-arrow-callback': 'error'
		}
	}
] );
