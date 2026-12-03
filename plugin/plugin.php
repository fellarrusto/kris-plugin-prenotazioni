<?php
defined('KRIS_ROOT') || exit;

use Kris\Plugin\Context;
use Kris\Plugins\Prenotazioni\Admin;
use Kris\Plugins\Prenotazioni\Mailer;
use Kris\Plugins\Prenotazioni\PublicApi;
use Kris\Plugins\Prenotazioni\Store;

/**
 * Prenotazioni: modulo sul sito (blocchi modulo e gestione, endpoint JSON), email
 * con i modelli dell'admin, pannello a schermo intero nell'editor (azioni editor:*).
 */
return function (Context $kris): void {
    foreach (['Texts', 'Store', 'Calendar', 'Mailer', 'PublicApi', 'Admin'] as $class) {
        require_once __DIR__ . '/src/' . $class . '.php';
    }
    $store = new Store($kris);
    $mailer = new Mailer($kris, $store);
    $site = new PublicApi($kris, $store, $mailer);

    $kris->on('endpoint:config', $site->config(...));
    $kris->on('endpoint:giorni', $site->days(...));
    $kris->on('endpoint:slot', $site->slots(...));
    $kris->on('endpoint:prenota', $site->book(...));
    $kris->on('endpoint:dettaglio', $site->detail(...));
    $kris->on('endpoint:annulla', $site->cancel(...));
    $kris->on('endpoint:richiesta', $site->review(...));
    $kris->on('endpoint:decidi', $site->decide(...));

    // Il markup dei blocchi lo può sostituire il tema: template/plugin-prenotazioni-modulo.html
    $kris->on('block:modulo', function (array $page, array $attrs) use ($kris, $store, $site): string {
        $store->rememberForm($page);
        return $kris->render('modulo', $site->blockValues($page, $attrs), ['condizioni' => 'richtext']);
    });
    $kris->on('block:gestione', fn(array $page, array $attrs) => $kris->render('gestione', $site->blockValues($page, $attrs), ['condizioni' => 'richtext']));

    foreach ((new Admin($kris, $store, $mailer))->actions() as $name => $fn) {
        $kris->on('editor:' . $name, $fn);
    }
};
