<?php

/**
 * DEL-MediCare - Vercel Serverless Entry Point
 * 
 * Vercel serverless environment memiliki file system yang read-only kecuali direktori /tmp.
 * Skrip ini menginisialisasi environment, memproteksi dari MissingAppKeyException,
 * serta menyiapkan storage dan database temporary di /tmp sebelum menjalankan Laravel.
 */

// 0. Normalisasi SCRIPT_NAME & PHP_SELF agar Symfony/Laravel tidak menganggap /api sebagai subdirektori (Base URL)
// Tanpa normalisasi ini, request /api/auth/login akan dipotong oleh Symfony menjadi /auth/login,
// sehingga route API tidak pernah cocok dan menghasilkan HTTP 405 atau HTML fallback!
$_SERVER['SCRIPT_NAME'] = '/index.php';
$_SERVER['PHP_SELF'] = '/index.php';

// 1. Pastikan seluruh direktori sementara tersedia di /tmp
$resolvedViewPath = getenv('VIEW_COMPILED_PATH') ?: (getenv('APP_VIEW_PATH') ?: '/tmp/views');
$tmpDirs = [
    '/tmp/views',
    $resolvedViewPath,
    '/tmp/storage',
    '/tmp/storage/app',
    '/tmp/storage/app/private',
    '/tmp/storage/app/public',
    '/tmp/storage/framework',
    '/tmp/storage/framework/views',
    '/tmp/storage/framework/cache',
    '/tmp/storage/framework/cache/data',
    '/tmp/storage/framework/sessions',
    '/tmp/storage/framework/testing',
    '/tmp/storage/logs',
];

foreach ($tmpDirs as $dir) {
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
}

// 1b. Injeksi default environment serverless langsung di runtime PHP
// (Vercel modern mengabaikan blok "env" di vercel.json untuk serverless functions)
$rawHost = $_SERVER['HTTP_HOST'] ?? 'www.del-medicare.my.id';
$hostOnly = strtolower(explode(':', $rawHost)[0]);
$isCustomDomain = $hostOnly === 'del-medicare.my.id' || str_ends_with($hostOnly, '.del-medicare.my.id');

$defaultEnv = [
    'VERCEL' => '1',
    'APP_NAME' => 'DEL-MediCare',
    'APP_ENV' => 'production',
    'APP_DEBUG' => 'false',
    'APP_URL' => 'https://' . $rawHost,
    'APP_CONFIG_CACHE' => '/tmp/config.php',
    'APP_EVENTS_CACHE' => '/tmp/events.php',
    'APP_PACKAGES_CACHE' => '/tmp/packages.php',
    'APP_ROUTES_CACHE' => '/tmp/routes.php',
    'APP_SERVICES_CACHE' => '/tmp/services.php',
    'APP_VIEW_PATH' => '/tmp/views',
    'VIEW_COMPILED_PATH' => $resolvedViewPath,
    'CACHE_STORE' => 'array',
    'CACHE_DRIVER' => 'array',
    'LOG_CHANNEL' => 'stderr',
    'SESSION_DRIVER' => 'cookie',
    'SESSION_SECURE_COOKIE' => 'true',
    'SESSION_SAME_SITE' => 'lax',
    'SESSION_LIFETIME' => '1440',
    'SANCTUM_STATEFUL_DOMAINS' => 'www.del-medicare.my.id,del-medicare.my.id',
    'SANCTUM_EXPIRATION' => '1440',
    'CORS_ALLOWED_ORIGINS' => 'https://www.del-medicare.my.id,https://del-medicare.my.id',
];

if ($isCustomDomain) {
    $defaultEnv['SESSION_DOMAIN'] = '.del-medicare.my.id';
}

foreach ($defaultEnv as $key => $val) {
    $existing = getenv($key);
    if ($existing === false || $existing === '') {
        putenv("{$key}={$val}");
        $_ENV[$key] = $val;
        $_SERVER[$key] = $val;
    }
}

// 2. Proteksi & Fallback APP_KEY
// Jika belum dikonfigurasi di Vercel Dashboard Environment Variables,
// gunakan APP_KEY bawaan proyek agar tidak memicu Illuminate\Encryption\MissingAppKeyException (HTTP 500)
$currentAppKey = getenv('APP_KEY') ?: ($_ENV['APP_KEY'] ?? null);
if (empty($currentAppKey)) {
    $defaultKey = 'base64:Kgf9n3SdswChX9sCxMbVhOZxHmN7WylIB4PfFXDnj90=';
    putenv("APP_KEY={$defaultKey}");
    $_ENV['APP_KEY'] = $defaultKey;
    $_SERVER['APP_KEY'] = $defaultKey;
}

// 3. Fallback Database SQLite ke /tmp (Jika belum dikonfigurasikan ke MySQL eksternal)
$dbConnection = getenv('DB_CONNECTION') ?: ($_ENV['DB_CONNECTION'] ?? 'sqlite');
if ($dbConnection === 'sqlite') {
    $targetDb = '/tmp/database.sqlite';
    $sourceDb = __DIR__ . '/../database/database.sqlite';
    
    // Salin database seed awal ke /tmp jika belum ada atau file sumber lebih baru
    if (!file_exists($targetDb) || filesize($targetDb) === 0 || (file_exists($sourceDb) && filemtime($sourceDb) > @filemtime($targetDb))) {
        if (file_exists($sourceDb)) {
            @copy($sourceDb, $targetDb);
        } else {
            @touch($targetDb);
        }
    }
    
    putenv("DB_DATABASE={$targetDb}");
    $_ENV['DB_DATABASE'] = $targetDb;
    $_SERVER['DB_DATABASE'] = $targetDb;
}

// 4. Meneruskan semua request ke public/index.php
require __DIR__ . '/../public/index.php';
