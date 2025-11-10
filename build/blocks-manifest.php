<?php
// This file is generated. Do not modify it manually.
return array(
	'ajax-pods-item-list' => array(
		'$schema' => 'https://schemas.wp.org/trunk/block.json',
		'apiVersion' => 3,
		'name' => 'ajax-pods-item-list/ajax-pods-item-list',
		'version' => '0.5.0',
		'title' => 'Ajax Pods Item List',
		'category' => 'widgets',
		'icon' => 'search',
		'description' => 'List Pods items using AJAX.',
		'textdomain' => 'ajax-pods-item-list',
		'supports' => array(
			'html' => false
		),
		'attributes' => array(
			'postType' => array(
				'type' => 'string',
				'default' => ''
			),
			'template' => array(
				'type' => 'string',
				'default' => ''
			),
			'customTemplate' => array(
				'type' => 'string',
				'default' => ''
			),
			'postsPerPage' => array(
				'type' => 'number',
				'default' => 10
			)
		),
		'editorScript' => 'file:./index.js',
		'style' => 'file:./index.css',
		'viewScript' => 'file:./view.js'
	)
);
