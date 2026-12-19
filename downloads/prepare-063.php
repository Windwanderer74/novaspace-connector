<?php
// SPDX-FileCopyrightText: 2026 NOVAFORGE
// SPDX-FileCopyrightText: Arne Dammann <https://novaspace.info/>
// SPDX-License-Identifier: AGPL-3.0-or-later
declare(strict_types=1);
namespace NovaSpace\Prepare063;

use OCP\Server;
use OCP\IAppConfig;
use OCP\IConfig;
use OCP\IDBConnection;
use OCP\IURLGenerator;
use OCP\Lock\ILockingProvider;
use OCP\Security\ICrypto;
use OCP\App\IAppManager;

if (PHP_SAPI !== 'cli') {
    exit(1);
}

final class GatewayProfile {
	public const REGISTRY = '/ocs/v2.php/apps/novaspace_platform/api/v1/registry';

	/** CLI has no browser host. Nextcloud's absolute URL uses overwrite.cli.url there. */
	public static function cloud(\OCP\IURLGenerator $urls): string {
		return rtrim(PHP_SAPI === 'cli' ? $urls->getAbsoluteURL('') : $urls->getBaseUrl(), '/');
	}

	public static function parse(string $json, string $cloud): array {
		if (strlen($json) > 16384 || strlen($cloud) > 255 ||
			!preg_match('~^https?://(?:[a-z0-9.-]+|\[::1\])(?::[0-9]{1,5})?(?:/[a-zA-Z0-9_.\~-]+)*$~D', $cloud) ||
			!filter_var($cloud, FILTER_VALIDATE_URL) ||
			(str_starts_with($cloud, 'http:') && !in_array(parse_url($cloud, PHP_URL_HOST), ['127.0.0.1', '[::1]'], true)) ||
			preg_match('~/(?:\.|\.\.)(?:/|$)~', $cloud)) {
			throw new \InvalidArgumentException('cloud');
		}
		$data = json_decode($json, true, 4, JSON_THROW_ON_ERROR);
		if (!is_array($data) || count($data) !== 5 ||
			($data['issuer'] ?? null) !== $cloud || ($data['audienceBase'] ?? null) !== $cloud . self::REGISTRY ||
			($data['label'] ?? null) !== 'NovaSpace MCP' || !is_string($data['publicKey'] ?? null) ||
			!is_string($data['kid'] ?? null)) {
			throw new \InvalidArgumentException('profile');
		}
		// All five values are strings. json_decode alone silently accepts duplicate
		// names, including unicode escapes. Count actual member separators.
		$fieldCount = 0;
		$quoted = false;
		for ($i = 0, $n = strlen($json); $i < $n; ++$i) {
			if ($quoted && $json[$i] === '\\') {
				++$i;
			} elseif ($json[$i] === '"') {
				$quoted = !$quoted;
			} elseif (!$quoted && $json[$i] === ':') {
				++$fieldCount;
			}
		}
		if ($fieldCount !== 5) {
			throw new \InvalidArgumentException('duplicate_field');
		}
		$pem = $data['publicKey'];
		if (!preg_match('~\A-----BEGIN PUBLIC KEY-----\n[A-Za-z0-9+/=\n]+-----END PUBLIC KEY-----\n\z~', $pem) ||
			!hash_equals(hash('sha256', $pem), $data['kid'])) {
			throw new \InvalidArgumentException('fingerprint');
		}
		$key = openssl_pkey_get_public($pem);
		$details = $key === false ? false : openssl_pkey_get_details($key);
		if (!$details || $details['type'] !== OPENSSL_KEYTYPE_RSA || $details['bits'] < 2048 ||
			$details['key'] !== $pem) {
			throw new \InvalidArgumentException('key');
		}
		return ['kid' => $data['kid'], 'issuer' => $cloud, 'audienceBase' => $cloud . self::REGISTRY,
			'publicKey' => $pem, 'label' => 'NovaSpace MCP'];
	}
}


function insist(bool $ok, string $reason): void {
    if (!$ok) {
        throw new \RuntimeException('NS48_' . $reason);
    }
}

function inspectSource(string $path): string {
    $file = $path . '/appinfo/trusted-gateway.json';
    clearstatcache(true, $file);
    $s = @lstat($file);
    insist($s !== false && realpath($file) === $file && is_file($file) && $s['nlink'] === 1
        && $s['size'] > 0 && $s['size'] <= 16384, 'FILE');
    $raw = file_get_contents($file, false, null, 0, 16385);
    insist(is_string($raw) && strlen($raw) === $s['size'], 'READ');
    return $raw;
}

function prepare(string $arg): void {
    $app = 'novaspace_platform';
    $key = 'gateway_handover_063_v1';
    $config = Server::get(IAppConfig::class);
    $system = Server::get(IConfig::class);
    $apps = Server::get(IAppManager::class);
    $db = Server::get(IDBConnection::class);
    $cloud = GatewayProfile::cloud(Server::get(IURLGenerator::class));
    $instance = $system->getSystemValueString('instanceid', '');
    insist($instance !== '' && $system->getAppValue($app, 'installed_version', '') === '0.6.3'
        && $apps->getAppVersion($app, false) === '0.6.3', 'SOURCE_VERSION');
    $path = realpath($apps->getAppPath($app, true));
    insist(is_string($path) && is_dir($path), 'PATH');
    foreach ([
        'LICENSE' => '41c454984ccb03e15b90fecd4ac64405dddb1b61e8aaba7e6aadb6e54a34456e',
        'appinfo/connector-functions.json' => 'e0184d37ce999e996d11533d557daf390c521c56f62d7a288a15d109961eebfb',
        'appinfo/info.xml' => '68de8efec467cf6754d4d3580f98b87518a8b98ce057af8874de19869f6f1f11',
        'appinfo/routes.php' => '35e5c40384e2b75bdfe23cff3d845c3d6118fbd07381b98477e0faf10eea11fb',
        'css/connections-scroll.css' => '7f4159b41143e8c4a0d559bf041be2e965ca9cd6fcc2317ec0a5647722f78684',
        'css/connections.css' => '8fb98effed35385ef560591fdceb7b2d2094bf63363920b98fd753a0b0353e99',
        'css/rag-file-status.css' => '9fa369d3e0f8b18dee2e82d07c32d62ab5d0d7e58efd917d5cd8ae78fa493659',
        'css/rag-statuskreise-69954150a3cc163f.css' => '69954150a3cc163f9fee9b18ce240215976722247ef913cd8971b5e8967849b4',
        'css/rag-statuskreise-abb3ea0de8f71ed9.css' => 'abb3ea0de8f71ed940ab22883f67c92b4663e4ece73bf6fee3fd94cc5795ed10',
        'css/rag-statuskreise-b1ef815e81edfad1.css' => 'b1ef815e81edfad1f6686074b76b247e779e19758cf70a18587eed03430cba14',
        'img/app.svg' => 'f2151cfd213a4615383e6658468418de731b494faa1d736f9946b3a0f52e6024',
        'js/connections-autosave.js' => '168e7a9168585234d82540ef9568cf582d04ced0e2ff007489baca1326970ce8',
        'js/connections.js' => 'b0fc0b78325afa05dad6a7ee1ed9790966cbf4eb58be1f26732d4cf638c0c51f',
        'js/rag-file-status-64521d1f3e19e842.js' => 'c57dd50f967005ba16b44e81638cf9c69c405ec4b4c0161a180f61b19286be13',
        'js/rag-file-status.js' => 'f24e4e8069dfbf7f461d9ac001914c08088d19c3f3806be4fea1913791dc4eb1',
        'js/rag-statuskreise-07e4fde3deaf5e28.js' => 'aa20be3bf127d1add0d21349be7de7ccf737e9e257faec83fde3303c59548b6b',
        'js/rag-statuskreise-5c86473c5afc2dff.js' => '5c86473c5afc2dffc1b6fc56e65d1ad33a0f73fec56820f059c0dac3b37922eb',
        'js/rag-statuskreise-97cfb194b3dc83ea.js' => '97cfb194b3dc83ea861ca02b2264861afc26029ed6bd723c64f9fe5d57fb4ff1',
        'js/rag-statuskreise-9ad59c0aafbd0336.js' => '9ad59c0aafbd0336b527b2ca7e0eba452d49e07382e1976acadeca4016ee660f',
        'lib/AppInfo/Application.php' => '7148ba07b39ca81d06b37555aee3ff8f76d2c33ccb2021ee3410fee593d1b675',
        'lib/BackgroundJob/RagFolderImportJob.php' => '8318668b1b7933c2ecbc87451dbca5f746b55976a29d65f54cdb60ce0d1ec28f',
        'lib/BackgroundJob/RagFolderRecoveryJob.php' => '7410347c869dbb015ca7bc9d88e9b4d2a9312de9248ea3fab5de891a1e0e6a0e',
        'lib/BackgroundJob/RagGroupAccountJob.php' => 'f3b4a0bcb28dba1ae16e7b54f10aad3e2ed1b0bb2f60a8dbed764133a9da82b0',
        'lib/BackgroundJob/RagGroupDiscoveryJob.php' => '2e54521bef31590f580c12d64d652b8237578d4cb6dad25f25e59c5a3c8f8114',
        'lib/BackgroundJob/RagOcrCatchupJob.php' => 'bbf8480127f22125db8ff0aa290453aa65b105c974c755712045864cdcaf36da',
        'lib/Controller/ConnectionsController.php' => 'd92c97b98a47d774e72245e00cb766f6154e0077f811b47b46834aea562794ac',
        'lib/Controller/ContextController.php' => 'b9ce0e982185837e1a2b214c65ad7e1f54fc98461970e05f0fe3858bd97fada1',
        'lib/Controller/InventoryApiController.php' => 'd97c1c1da294681c9e0a7333d2c3b81a194d9a5bb53b5533c62a81c4b7a9d3b7',
        'lib/Controller/InventoryController.php' => '2d2235ec418eb4f2eacff6df408ef9f3ce75e76b8de4cce63fc03116716a3a99',
        'lib/Controller/RagController.php' => '0302c566a21c36c231c5c419f79156938340a8f85cc4fe1204ee8dab702f66d9',
        'lib/Controller/RegistryController.php' => '402a8d107fab0f43b0686c6b3cb59ee32ecee2dacb42746da37f69e3bfe0352b',
        'lib/Listener/RagFileStatusListener.php' => '42fe7ce74e21672be7c66c6be7cf968ad4627d727bc046be3ea1cdfa649e156e',
        'lib/Migration/Version000200Date20261018030000.php' => 'b0104c4ec616ae34b42c764ff826646cd7bf313c8003a5f25aa80cfa9f4339e8',
        'lib/Migration/Version000300Date20261018060000.php' => '9e9528dc7f315dd633aba7b8a97c41bbcbeef88306e3a46f5184878093bd8f85',
        'lib/Migration/Version000400Date20261018180000.php' => '3eb3d9484130e9cc1e4e957ccc2f4baa174804d81120ce8a502c4f96fdea9e01',
        'lib/Migration/Version000500Date20261031190000.php' => 'eeb03909b2d65ea421d223f67338645875d31b9bf97b58739bacda097c614d66',
        'lib/Migration/Version000600Date20261201000000.php' => '1639e350b3e165b404c9a3fa01cb7cc16d2ab0d8f5e5660ab9c21f2b943904cd',
        'lib/Native/NativeAccessResolver.php' => '21d0876cd999ecf6fb618363e9f05f246b36876db38a7b9b11a2cbe278c16e93',
        'lib/Notification/RagIssueNotifier.php' => '3152df7332538b4d790ef3e70faeb7b8085452c2c8a78421e162de35f538c6ea',
        'lib/Service/CloudFolderGateway.php' => '1cc248f68512bf309194573860f79ec8fca30060ecceb2b43fd6e1fb36f492d6',
        'lib/Service/ConnectionFunctions.php' => 'c4e46cc5687692eec7057e1b098b37df30ded6ae88bdc7ece54ec1d6853eadc2',
        'lib/Service/ConnectionLabels.php' => '1ddc1540fb31bf5f52481d3079520f234b25a717787bbb79081f5b4b3ee0e6b4',
        'lib/Service/ConnectionPolicy.php' => 'ccc39dd6ec85e19d9bdf03a9088d6602850945717611d6a729a336353f34f85a',
        'lib/Service/ConnectionService.php' => '0b4f6d7250f8350b3ab2bff5cbacc7905c6eb4998d82eed14544845dd345812e',
        'lib/Service/ConnectionStore.php' => '24fb6b8e38f7811e22ee79cdd76eee8045f9b6e8640fc7c7f295b2ad94ef1468',
        'lib/Service/GatewayVerifier.php' => '008f1ff05a807b620e5482b0798889336a5cce672921f753adad3828f132c3c8',
        'lib/Service/InventoryDelegation.php' => '5a5133faab396ffebb6e2d4ece1f8d407a036d420931815808bb685b9f4c7444',
        'lib/Service/InventoryRepository.php' => 'bf3ca6e66784869dce7e06c9687cc83fd1718b7fee35800f71430130f9f10429',
        'lib/Service/RagAccess.php' => 'a7ff30d214e87366ad019046620976cc901caece205f93240d8de35d6f875319',
        'lib/Service/RagBackend.php' => '77251285b75f1a27e93f031fe12f52b79c59273345d46372060897950e45936b',
        'lib/Service/RagFolderPilot.php' => 'b711816a5943dd7369cb851512952b7113fde71a2aae654639277b5bba97093f',
        'lib/Service/RagIssueNotifications.php' => 'f9b8be4bcaa9b954cdd3f29c8276aa5c0fbfc35a9e18109001c59decc26e441d',
        'lib/Service/RagService.php' => 'fc493781ebaf2aa77f25fac50b6be98c3080d2e2ab38564d8773df598d64c1fe',
        'lib/Service/RagSource.php' => 'e167554c7fb7f482012bdbcfaf59e0326c11147f333551a119e73229af8d7084',
        'templates/connections.php' => 'ab2e7c217ac3df1d88a5ab22f0a8dd3ade7c9a1ee14ffbbfeae7fbe623f6214f',
        'templates/inventory.php' => '14dcff17a02e249a2e9026b11197202513554a213fc2cbd4a216d128a15b111a',
    ] as $relative => $hash) {
        $file = $path . '/' . $relative;
        insist(realpath($file) === $file && is_file($file) && hash_file('sha256', $file) === $hash, 'SOURCE_CHANGED');
    }
    $raw = inspectSource($path);
    if (hash('sha256', $raw) === 'a6564ef013effcaf7ce784edbb7c1051c3180615dbcca0dd164a8334ebed32ba') {
        $r = $db->getQueryBuilder()->select('issuer')->from('ns_pf_connections')->setMaxResults(1)->executeQuery();
        try {
            insist($r->fetchOne() === false && !$config->hasKey($app, $key, null), 'MISSING_PROFILE');
        } finally {
            $r->closeCursor();
        }
        insist($arg === '--check', 'EMPTY_SOURCE');
        echo "NS48_EMPTY no configured key\n";
        return;
    }
    $profile = GatewayProfile::parse($raw, $cloud);
    $q = $db->getQueryBuilder()->select('issuer')->from('ns_pf_connections')->executeQuery();
    try {
        while (($issuer = $q->fetchOne()) !== false) {
            insist($issuer === $cloud, 'ISSUER');
        }
    } finally {
        $q->closeCursor();
    }
    $crypto = Server::get(ICrypto::class);
    $payload = json_encode(['kind'=>'novaspace_platform:0.6.3:trusted-gateway:v1', 'instance'=>$instance, 'source'=>$raw, 'pin'=>$profile['kid']],
        JSON_THROW_ON_ERROR | JSON_UNESCAPED_SLASHES);
    $exists = $config->hasKey($app, $key, null);
    if ($exists) {
        insist(hash_equals($payload, $crypto->decrypt($config->getValueString($app, $key, '', true))), 'STAGE_CONFLICT');
    }
    if ($arg === '--check') {
        echo $exists ? 'NS48_PREPARED ' : 'NS48_CHECK ';
        echo $cloud, ' ', $profile['kid'], "\n";
        return;
    }
    insist(hash_equals('--prepare=' . $profile['kid'], $arg), 'PIN');
    insist(hash_equals($raw, inspectSource($path)), 'CHANGED');
    if (!$exists) {
        $sealed = $crypto->encrypt($payload);
        insist(strlen($sealed) <= 65535 && $config->setValueString($app, $key, $sealed, true), 'STAGE_WRITE');
    }
    insist(hash_equals($payload, $crypto->decrypt($config->getValueString($app, $key, '', true)))
        && hash_equals($raw, inspectSource($path)), 'READBACK');
    echo $exists ? "NS48_ALREADY_PREPARED\n" : "NS48_PREPARED\n";
}

try {
    insist($argc === 2 && ($argv[1] === '--check' || preg_match('/^--prepare=[0-9a-f]{64}$/D', $argv[1]) === 1),
        'USE_CHECK_OR_PREPARE');
    insist(is_file('lib/base.php') && is_file('occ') && is_file('config/config.php'), 'NEXTCLOUD_ROOT');
    define('OC_CONSOLE', true);
    require getcwd() . '/lib/base.php';
    $locks = Server::get(ILockingProvider::class);
    $locks->acquireLock('novaspace_platform/gateway_handover_063', ILockingProvider::LOCK_EXCLUSIVE);
    try {
        prepare($argv[1]);
    } finally {
        $locks->releaseLock('novaspace_platform/gateway_handover_063', ILockingProvider::LOCK_EXCLUSIVE);
    }
} catch (\Throwable $e) {
    $reason = $e->getMessage();
    fwrite(STDERR, 'NS48_STOP ' . (preg_match('/^NS48_[A-Z_]+$/D', $reason) ? $reason : 'PROFILE_OR_CONFIG') . "\n");
    exit(1);
}
