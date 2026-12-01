<?php
// Solo sviluppo: php -d auto_prepend_file=tools/dev-prepend.php -S … manda le email del plugin
// in file .eml nella cartella mail/ accanto al sito, invece di chiamare mail().
$dir = ($_SERVER['DOCUMENT_ROOT'] ?? getcwd()) . '/../mail';
if (!is_dir($dir)) @mkdir($dir, 0777, true);
define('KRIS_PRENOTAZIONI_MAILDIR', $dir);
