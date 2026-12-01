<?php
defined('KRIS_ROOT') || exit;

// I tipi del plugin. I valori li scrive solo il plugin (src/), quindi i campi qui servono
// a descriverli: chi apre l'archivio capisce cosa c'è dentro.
return ['up' => function (array $d): array {
    $text = fn(string $name) => ['name' => $name, 'type' => 'text', 'localized' => false];
    $d['schema']['types']['plg_prenotazioni_config'] ??= [
        'single' => true,
        'fields' => [$text('rules'), $text('settings'), $text('terms'), $text('emails'), $text('reasons'), $text('maintenance')],
    ];
    $d['schema']['types']['plg_prenotazioni_closures'] ??= [
        'fields' => [$text('from'), $text('to'), $text('note'), $text('message')],
    ];
    $d['schema']['types']['plg_prenotazioni_exceptions'] ??= [
        'fields' => [$text('date'), $text('off'), $text('closed'), $text('message')],
    ];
    $d['schema']['types']['plg_prenotazioni_bookings'] ??= [
        'fields' => array_map($text, ['date', 'time', 'people', 'first_name', 'last_name', 'phone', 'email', 'notes', 'internal_notes',
            'lang', 'source', 'status', 'code', 'token_hash', 'terms_version', 'reason', 'created_at', 'history', 'emails', 'anonymized']),
    ];
    return $d;
}];
