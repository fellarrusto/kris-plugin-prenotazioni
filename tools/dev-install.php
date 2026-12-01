<?php
declare(strict_types=1);

/**
 * Solo per lo sviluppo: installa (o aggiorna) e accende questo plugin in un sito Kris
 * locale, firmandolo con una chiave usa e getta. Un sito vero accetta solo i pacchetti
 * firmati con le chiavi ufficiali: lì si installa dal catalogo (Impostazioni › Plugin).
 *
 *   php -d extension=sodium -d extension=zip tools/dev-install.php --site <cartella del sito> --kris <repository kris-cms>
 *
 * Usa una copia del sito, non quella di un cliente: l'installazione scrive schema e dati.
 */

$opts = getopt('', ['site:', 'kris:']);
$site = rtrim(str_replace('\\', '/', (string) ($opts['site'] ?? '')), '/');
$kris = rtrim(str_replace('\\', '/', (string) ($opts['kris'] ?? '')), '/');
if (!is_file("{$site}/kris/bootstrap.php") || !is_file("{$kris}/tools/lib/release.php")) {
    fwrite(STDERR, "Uso: php tools/dev-install.php --site <sito> --kris <kris-cms>\n");
    exit(1);
}

require "{$site}/kris/bootstrap.php";
require "{$kris}/tools/lib/release.php";

use Kris\Plugin\Installer;
use Kris\Update\Signature;

$keys = Signature::generateKeyPair();
$zip = sys_get_temp_dir() . '/kris-plugin-prenotazioni-dev.zip';
@unlink($zip);
kris_build_plugin_package(__DIR__ . '/../plugin', $zip, $keys['secret']);
$version = trim((string) file_get_contents("{$site}/kris/VERSION"));
$installer = new Installer(['dev' => $keys['public']], null, null, version_compare($version, '2.2.0', '<') ? '2.2.0' : $version);
$installer->installZip($zip, 'prenotazioni', 'dev');
$installer->setActive('prenotazioni', true);
@unlink($zip);
echo "Prenotazioni installato e acceso in {$site}\n";
