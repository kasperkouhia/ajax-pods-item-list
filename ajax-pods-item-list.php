<?php
/**
 * Plugin Name:       Ajax Pods Item List
 * Description:       Adds a block for listing Pods items using AJAX.
 * Version:           0.5.0
 * Requires at least: 6.7
 * Requires PHP:      7.4
 * Author:            Kasper Kouhia
 * Text Domain:       ajax-pods-item-list
 * Requires Plugins: pods
 */
if ( ! defined( 'ABSPATH' ) ) exit;

// Callback for fetching post-type Pods' definitions
function ajax_pods_item_list_get_pods() {
	if ( ! function_exists( 'pods_api' ) ) return new WP_Error( 'missing_function', 'Required function pods_api() not found.', [ 'status' => 500 ] );

	$pods = pods_api()->load_pods();

	if ( empty( $pods ) ) return new WP_Error( 'no_pods', 'Pods not found.', [ 'status' => 400 ] );

	$post_type_pods = array_filter( $pods, fn($pod) => isset( $pod['type'] ) && $pod['type'] === 'post_type' );
	$response = array_map( fn($pod) => [
		'name' => $pod['name'],
		'label' => $pod['label'] ?? $pod['name'],
		'singular_label' => $pod['singular_label'] ?? $pod['label'] ?? $pod['name']
	], $post_type_pods );

	// Using array_values() here to turn the response into an indexed array
	// Otherwise an associative array (object) would be returned
	return rest_ensure_response( array_values( $response ) );
}

// Callback for fetching Pods Templates
function ajax_pods_item_list_get_templates() {
	$query = new WP_Query( [
		'post_type' => '_pods_template',
		'post_status' => 'publish',
		'posts_per_page' => -1,
		'orderby' => 'date',
		'order' => 'DESC',
		'fields' => 'ids'
	] );

	$posts = $query->posts;

	if ( empty( $posts ) ) return new WP_Error( 'no_templates', 'Pods Templates not found.', [ 'status' => 404 ] );

	$response = array_map( fn($id) => [
		'id' => $id,
		'name' => get_the_title( $id ),
		'slug' => get_post_field( 'post_name', $id )
	], $posts );

	return rest_ensure_response( $response );
}

// Callback for fetching templated Pods items
function ajax_pods_item_list_get_templated_items( WP_REST_Request $request ) {
	if ( ! function_exists( 'pods' ) ) return new WP_Error( 'missing_function', 'Required function pods() not found.', [ 'status' => 500 ] );

	global $wpdb;

	$pod_name = sanitize_text_field( $request->get_param( 'pod' ) );
	$template_name = sanitize_text_field( $request->get_param( 'template' ) );
	$custom_template = wp_unslash( $request->get_param( 'custom-template' ) );
	$limit = max( 1, intval( $request->get_param( 'per-page' ) ?: 1 ) );
	$page = max( 1, intval( $request->get_param( 'page' ) ?: 1 ) );
	$search = sanitize_text_field( $request->get_param( 'search' ) );

	if ( empty( $pod_name ) ) return new WP_Error( 'missing_param', 'Pod name is required.', [ 'status' => 400 ] );

	if ( empty( $template_name ) && empty( $custom_template ) ) return new WP_Error( 'missing_template', 'A template name or custom template is required.', [ 'status' => 400 ] );

	$pod = pods( $pod_name );

	if ( ! $pod ) return new WP_Error( 'invalid_pod', 'Pod not found.', [ 'status' => 404 ] );

	// Arguments used in find() to get Pods items
	$arguments = [
		'limit' => $limit,
		'page' => $page,
		'orderby' => 't.post_date DESC'
	];

	// Add an additional where argument if a search string is included in the request
	if ( ! empty( $search ) ) {
		$like = '%' . $wpdb->esc_like( $search ) . '%';
		$arguments['where'] = $wpdb->prepare( "t.post_title LIKE %s", $like );
	}

	$items = $pod->find( $arguments );

	$total = $items->total_found();

	$templated_items = [];

	while( $items->fetch() ) {
		// ID reset required for proper template() output
		$items->id = $items->id();

		// Custom template takes priority over a saved template
		if ( ! empty($custom_template) ) {
			$template_output = $items->template( null, $custom_template );
		} else {
			$template_output = $items->template( $template_name );
		}

		$templated_items[] = [
			'id' => $items->id(),
			'title' => $items->display( 'post_title' ),
			'link' => get_permalink( $items->id() ),
			'display' => $template_output
		];
	}

	return rest_ensure_response( [
		'items' => $templated_items,
		'totalItems' => $total,
		'page' => $page,
		'totalPages' => ceil( $total / $limit )
	] );
}

// Used for registering/initializing the plugin's REST API routes
function ajax_pods_item_list_rest_api_init() {
	$route_namespace = 'ajax-pods-item-list/v1';

	register_rest_route( $route_namespace, '/pods', [
		'methods' => 'GET',
		'callback' => 'ajax_pods_item_list_get_pods',
		'permission_callback' => '__return_true'
	] );

	register_rest_route( $route_namespace, '/templates', [
		'methods' => 'GET',
		'callback' => 'ajax_pods_item_list_get_templates',
		'permission_callback' => '__return_true'
	] );

	register_rest_route( $route_namespace, '/templated-items', [
		'methods' => 'GET',
		'callback' => 'ajax_pods_item_list_get_templated_items',
		'permission_callback' => '__return_true'
	] );
}

add_action( 'rest_api_init', 'ajax_pods_item_list_rest_api_init' );

// Used for registering/initializing the plugin's block(s)
function ajax_pods_item_list_block_init() {
	if ( function_exists( 'wp_register_block_types_from_metadata_collection' ) ) {
		wp_register_block_types_from_metadata_collection( __DIR__ . '/build', __DIR__ . '/build/blocks-manifest.php' );
		return;
	}

	if ( function_exists( 'wp_register_block_metadata_collection' ) ) {
		wp_register_block_metadata_collection( __DIR__ . '/build', __DIR__ . '/build/blocks-manifest.php' );
	}

	$manifest_data = require __DIR__ . '/build/blocks-manifest.php';
	foreach ( array_keys( $manifest_data ) as $block_type ) {
		register_block_type( __DIR__ . "/build/{$block_type}" );
	}
}

add_action( 'init', 'ajax_pods_item_list_block_init' );
?>
