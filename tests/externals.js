'use strict';

const proxyquire = require( 'proxyquire' ).noPreserveCache().noCallThru();

QUnit.module( 'Externals plugin', () => {
	const defaultMaps = {
		linkMap: { 'jQuery.Promise': 'https://jquery.com' },
		prefixMap: { 'OO.ui.': 'https://doc.wikimedia.org/ooui/{type}' }
	};

	const mocks = {
		'../src/defaultMaps': defaultMaps,
		'jsdoc/util/templateHelper': {},
		'jsdoc/tag/type': {}
	};

	QUnit.test.each( 'conf', {
		'extend wmfConf with defaultMaps when wmfConf already has some entries': {
			conf: {
				templates: {
					wmf: {
						linkMap: { 'jQuery.Deferred': 'https://jquery.com' },
						prefixMap: { 'OO.': 'https://doc.wikimedia.org/oo/{type}' }
					}
				}
			},
			expected: {
				linkMap: {
					'jQuery.Promise': 'https://jquery.com',
					'jQuery.Deferred': 'https://jquery.com'
				},
				prefixMap: {
					'OO.ui.': 'https://doc.wikimedia.org/ooui/{type}',
					'OO.': 'https://doc.wikimedia.org/oo/{type}'
				}
			}
		},
		'initialize wmfConf with defaultMaps when wmfConf is empty': {
			conf: {
				templates: {
					wmf: {}
				}
			},
			expected: {
				linkMap: {
					'jQuery.Promise': 'https://jquery.com'
				},
				prefixMap: {
					'OO.ui.': 'https://doc.wikimedia.org/ooui/{type}'
				}
			}
		},
		'initialize templates and wmfConf when they do not exist': {
			conf: {},
			expected: {
				linkMap: {
					'jQuery.Promise': 'https://jquery.com'
				},
				prefixMap: {
					'OO.ui.': 'https://doc.wikimedia.org/ooui/{type}'
				}
			}
		}
	}, ( assert, { conf, expected } ) => {
		// Override the mock for jsdoc/env with the current test case's conf
		proxyquire( '../plugins/externals.js', {
			'jsdoc/env': { conf: conf },
			...mocks
		} );

		const { linkMap, prefixMap } = conf.templates.wmf;

		assert.deepEqual( linkMap, expected.linkMap );
		assert.deepEqual( prefixMap, expected.prefixMap );
	} );

	QUnit.test( 'parseComplete removes links for locally documented types', ( assert ) => {
		const longnameToUrl = {
			'OO.ui.Widget': 'https://doc.wikimedia.org/ooui/OO.ui.Widget',
			'OO.ui.LocalWidget': 'https://doc.wikimedia.org/ooui/OO.ui.LocalWidget',
			'OO.ui.LocalWidget#getValue': 'https://doc.wikimedia.org/ooui/OO.ui.LocalWidget#getValue',
			'OO.ui.UndocumentedWidget': 'https://doc.wikimedia.org/ooui/OO.ui.UndocumentedWidget',
			'OO.ui.localFunction': 'https://doc.wikimedia.org/ooui/OO.ui.localFunction'
		};
		const { handlers } = proxyquire( '../plugins/externals.js', {
			'jsdoc/env': { conf: {} },
			...mocks,
			'jsdoc/util/templateHelper': { longnameToUrl }
		} );

		handlers.parseComplete( { doclets: [
			{ kind: 'class', longname: 'OO.ui.LocalWidget' },
			{ kind: 'function', longname: 'OO.ui.LocalWidget#getValue' },
			{ kind: 'class', longname: 'OO.ui.UndocumentedWidget', undocumented: true },
			{ kind: 'function', longname: 'OO.ui.localFunction' }
		] } );

		assert.deepEqual( longnameToUrl, {
			'OO.ui.Widget': 'https://doc.wikimedia.org/ooui/OO.ui.Widget',
			'OO.ui.UndocumentedWidget': 'https://doc.wikimedia.org/ooui/OO.ui.UndocumentedWidget',
			'OO.ui.localFunction': 'https://doc.wikimedia.org/ooui/OO.ui.localFunction'
		} );
	} );
} );
