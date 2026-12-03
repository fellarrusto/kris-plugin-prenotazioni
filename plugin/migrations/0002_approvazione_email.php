<?php
defined('KRIS_ROOT') || exit;

// I link per approvare dall'email: su ogni richiesta, l'impronta del gettone di ogni destinatario.
return ['up' => function (array $d): array {
    $fields = &$d['schema']['types']['plg_prenotazioni_bookings']['fields'];
    if (!in_array('review', array_column($fields ?? [], 'name'), true)) $fields[] = ['name' => 'review', 'type' => 'text', 'localized' => false];
    return $d;
}];
