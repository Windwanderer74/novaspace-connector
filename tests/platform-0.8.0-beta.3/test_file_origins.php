<?php
// SPDX-License-Identifier: AGPL-3.0-or-later
declare(strict_types=1);
// Isolated fixture: no Nextcloud bootstrap, database, HTTP or real user access.
namespace OCP {
    interface IDBConnection {} interface IConfig {} interface ISession {} interface IUserSession {}
    interface IUserManager {} interface IURLGenerator {}
}
namespace OCP\Authentication\Token {
    interface IProvider {}
    interface IToken { const PERMANENT_TOKEN=1; const TEMPORARY_TOKEN=0; }
}
namespace OCP\EventDispatcher {
    class Event {}
    interface IEventListener { public function handle(Event $event): void; }
}
namespace OCP\Files {
    interface Node { public function getId(); public function getPath(); }
    interface File extends Node {} interface Folder extends Node {}
}
namespace OCP\Files\Events\Node {
    class AbstractNodeEvent extends \OCP\EventDispatcher\Event {
        public function __construct(private \OCP\Files\Node $node) {}
        public function getNode(): \OCP\Files\Node { return $this->node; }
    }
    class AbstractNodesEvent extends \OCP\EventDispatcher\Event {
        public function __construct(private \OCP\Files\Node $source, private \OCP\Files\Node $target) {}
        public function getSource(): \OCP\Files\Node { return $this->source; }
        public function getTarget(): \OCP\Files\Node { return $this->target; }
    }
    class NodeWrittenEvent extends AbstractNodeEvent {}
    class BeforeNodeDeletedEvent extends AbstractNodeEvent {}
    class NodeDeletedEvent extends AbstractNodeEvent {}
    class NodeCreatedEvent extends AbstractNodeEvent {}
    class NodeRenamedEvent extends AbstractNodesEvent {}
    class NodeCopiedEvent extends AbstractNodesEvent {}
}
namespace OCA\Files_Trashbin\Events {
    class NodeRestoredEvent extends \OCP\Files\Events\Node\AbstractNodesEvent {}
}
namespace OCP\Activity {
    interface IManager {} interface IEvent {} interface IProvider {}
}
namespace OCP\Activity\Exceptions { class UnknownActivityException extends \Exception {} }
namespace OCP\App { interface IAppManager {} }
namespace Psr\Log { interface LoggerInterface {} }
namespace OCA\NovaspacePlatform\Service {
    // Registry fixture, actual ActionOrigin and ActionOriginService used below.
    final class ConnectionStore {
        public array $rows=[];
        public function activeOrigins(string $uid, int $token): array { return $this->rows[$uid.':'.$token] ?? []; }
        public static function id(): string { static $n=0; return sprintf('aaaaaaaa-aaaa-4aaa-8aaa-%012d', ++$n); }
    }
}
namespace {
    use OCA\NovaspacePlatform\Service\ActionJournal;
    use OCA\NovaspacePlatform\Service\ActionOriginService;
    use OCA\NovaspacePlatform\Service\ConnectionStore;
    use OCA\NovaspacePlatform\Activity\OriginPublisher;
    use OCA\NovaspacePlatform\Activity\OriginProvider;
    use OCA\NovaspacePlatform\Listener\OriginFileWrittenListener;
    use OCP\Files\Events\Node\{NodeWrittenEvent,BeforeNodeDeletedEvent,NodeDeletedEvent,NodeCreatedEvent,NodeRenamedEvent,NodeCopiedEvent};
    use OCA\Files_Trashbin\Events\NodeRestoredEvent;
    use OCP\Authentication\Token\IToken;
    $root=$argv[1] ?? '';
    foreach (['Service/ActionOrigin.php','Service/ActionOriginService.php','Service/ActionJournal.php',
        'Activity/OriginPublisher.php','Activity/OriginProvider.php','Listener/OriginFileWrittenListener.php'] as $name) require "$root/lib/$name";
    final class User {
        public function __construct(private string $id) {}
        public function getUID(): string { return $this->id; }
        public function isEnabled(): bool { return true; }
    }
    final class Session implements \OCP\ISession {
        public ?string $credential='lc';
        public function get($key) { return $key==='app_password' ? $this->credential : null; }
        public function getId() { return 'web'; }
    }
    final class Users implements \OCP\IUserSession, \OCP\IUserManager {
        public string $uid='MemberA';
        public bool $impersonating=false;
        public function getUser() { return new User($this->uid); }
        public function getImpersonatingUserID() { return $this->impersonating ? 'other' : null; }
        public function get($uid) { return new User($uid); }
    }
    final class Token implements IToken {
        public function __construct(private string $uid, private int $id, private int $type) {}
        public function getUID() { return $this->uid; }
        public function getId() { return $this->id; }
        public function getType() { return $this->type; }
    }
    final class Tokens implements \OCP\Authentication\Token\IProvider {
        public function getToken($credential) {
            return match ($credential) {
                'lc'=>new Token('MemberA',11,IToken::PERMANENT_TOKEN),
                'cc'=>new Token('GatewayService',22,IToken::PERMANENT_TOKEN),
                'unregistered'=>new Token('MemberA',33,IToken::PERMANENT_TOKEN),
                'web'=>new Token('MemberA',44,IToken::TEMPORARY_TOKEN),
                default=>throw new \RuntimeException('no token'),
            };
        }
    }
    final class DB implements \OCP\IDBConnection {
        public array $rows=[];
        public function executeStatement($sql,$params) {
            if (!str_contains($sql,'INSERT INTO oc_ns_pf_origin_events')) throw new \RuntimeException('bad statement');
            $this->rows[]=$params;
        }
    }
    final class Config implements \OCP\IConfig { public function getSystemValue($key,$default) { return $default; } }
    final class Apps implements \OCP\App\IAppManager {
        public bool $enabled=true;
        public function isEnabledForUser($app,$owner) { return $app==='activity' && $this->enabled; }
    }
    final class Logger implements \Psr\Log\LoggerInterface { public array $warnings=[]; public function warning($msg,$ctx) { $this->warnings[]=$msg; } }
    final class ActivityEvent implements \OCP\Activity\IEvent {
        public array $v=[];
        public function __call($method,$args) {
            if (str_starts_with($method,'set')) { $this->v[substr($method,3)]=$args; return $this; }
            return $this->v[substr($method,3)][0] ?? null;
        }
        public function getSubjectParameters() { return $this->v['Subject'][1]; }
    }
    final class Manager implements \OCP\Activity\IManager {
        public array $events=[];
        public bool $fail=false;
        public function generateEvent() { return new ActivityEvent(); }
        public function publish($event) { if ($this->fail) throw new \RuntimeException('simulated activity failure'); $this->events[]=$event; }
    }
    final class Urls implements \OCP\IURLGenerator {
        public function getAbsoluteURL($s) { return 'https://example.invalid'.$s; }
        public function imagePath($app,$name) { return "/apps/$app/img/$name"; }
    }
    class TestNode implements \OCP\Files\Node {
        public function __construct(private string $path, private ?int $id) {}
        public function getPath() { return $this->path; }
        public function getId() { return $this->id ?? throw new \RuntimeException('deleted'); }
    }
    final class TestFile extends TestNode implements \OCP\Files\File {}
    final class TestFolder extends TestNode implements \OCP\Files\Folder {}
    $n=0;
    function check(bool $ok,string $label): void { global $n; if (!$ok) throw new \RuntimeException('FAIL '.$label); ++$n; echo "PASS $label\n"; }
    function lastRow(): array { global $db; return $db->rows[array_key_last($db->rows)]; }
    function lastEvent(): ActivityEvent { global $manager; return $manager->events[array_key_last($manager->events)]; }

    $store=new ConnectionStore();
    $store->rows=[
      'MemberA:11'=>[['native_uid'=>'MemberA','owner_uid'=>'MemberA','channel'=>'local_connector','conn_id'=>'1234abcd-1234-4234-8234-123456789012']],
      'GatewayService:22'=>[['native_uid'=>'GatewayService','owner_uid'=>'MemberA','channel'=>'cloud_connector','conn_id'=>'abcd1234-1234-4234-8234-123456789012']],
    ];
    $db=new DB(); $session=new Session(); $users=new Users(); $tokens=new Tokens(); $apps=new Apps(); $manager=new Manager(); $logger=new Logger();
    $journal=new ActionJournal($db,new Config(),new ActionOriginService($store));
    $pub=new OriginPublisher($manager,$apps,$users,$logger);
    $make=fn()=>new OriginFileWrittenListener($users,$session,$tokens,$journal,$pub,$logger);
    $listener=$make(); $provider=new OriginProvider(new Urls());
    $f=new TestFile('/MemberA/files/check.txt',101);
    $listener->handle(new NodeWrittenEvent($f));
    $listener->handle(new NodeCreatedEvent($f));
    $listener->handle(new NodeWrittenEvent($f));
    check(count($db->rows)===1 && count($manager->events)===1 && lastEvent()->getSubject()==='file_write_origin','legacy write and file create dedup');
    $old=lastEvent();
    $provider->parse('en',$old);
    check($old->getParsedSubject()==='MemberA · LC · File written (ID 101) · connection 1234abcd' && $old->getIcon()!=='','historical English subject and icon preserved');
    $listener->handle(new BeforeNodeDeletedEvent($f));
    check(count($db->rows)===1,'before delete alone is not success');
    $listener=$make(); // Different listener object, shared journal in same request.
    $listener->handle(new NodeDeletedEvent(new TestFile('/MemberA/files/check.txt',null)));
    check(count($db->rows)===2 && lastRow()[8]==='file_deleted' && lastRow()[9]===101 && lastRow()[4]==='local_connector','LC delete when ID missing after operation');
    $provider->parse('de',lastEvent());
    check(lastEvent()->getParsedSubject()==='MemberA · LC · Datei gelöscht (ID 101) · Verbindung 1234abcd','LC delete German rendering');
    $listener->handle(new NodeDeletedEvent($f));
    check(count($db->rows)===2,'repeated delete post hook dedup across fallback verb');
    // Failed or cancelled operations may create a pre-event, not a journal row.
    $listener->handle(new BeforeNodeDeletedEvent(new TestFile('/MemberA/files/blocked.txt',20040)));
    $listener->handle(new NodeDeletedEvent(new TestFile('/MemberA/files/other.txt',null)));
    check(count($db->rows)===2,'unmatched path has no origin');
    $listener->handle(new NodeDeletedEvent(new TestFile('/MemberA/files/blocked.txt',20041)));
    check(count($db->rows)===2,'conflicting ID is rejected');
    $folder=new TestFolder('/MemberA/files/folder',20050);
    $listener->handle(new NodeCreatedEvent($folder));
    check(lastRow()[8]==='folder_created','folder create');
    $listener->handle(new BeforeNodeDeletedEvent($folder));
    $listener->handle(new NodeDeletedEvent(new TestFile('/MemberA/files/folder',null)));
    check(lastRow()[8]==='folder_deleted' && lastRow()[9]===20050,'folder delete preserves prior type');
    $session->credential='cc'; $users->uid='GatewayService';
    $cc=new TestFile('/GatewayService/files/cloud.txt',102);
    $listener->handle(new BeforeNodeDeletedEvent($cc));
    $listener->handle(new NodeDeletedEvent(new TestFile('/GatewayService/files/cloud.txt',null)));
    check(lastRow()[4]==='cloud_connector' && lastRow()[1]==='GatewayService' && lastRow()[2]==='MemberA','GW native actor and logical owner separate');
    $provider->parse('en',lastEvent());
    check(lastEvent()->getParsedSubject()==='MemberA · GW · File deleted (ID 102) · connection abcd1234','GW delete English rendering');
    $src=new TestFile('/GatewayService/files/src.txt',20100);
    $dest=new TestFile('/GatewayService/files/renamed.txt',20100);
    $listener->handle(new NodeRenamedEvent($src,$dest));
    check(lastRow()[8]==='file_moved','move adopts target object ID');
    $listener->handle(new NodeCopiedEvent($dest,new TestFile('/GatewayService/files/copy.txt',20101)));
    check(lastRow()[8]==='file_copied' && lastRow()[9]===20101,'copy adopts new target object ID');
    $trash=new TestFile('/GatewayService/files_trashbin/files/x.d1',20102);
    $restored=new TestFile('/GatewayService/files/x',20102);
    $count=count($db->rows);
    $listener->handle(new NodeRenamedEvent($trash,$restored));
    check(count($db->rows)===$count,'internal trash move not reported as file move');
    $listener->handle(new NodeRestoredEvent($trash,$restored));
    check(lastRow()[8]==='file_restored','native successful restoration');
    $count=count($db->rows);
    $listener->handle(new BeforeNodeDeletedEvent($trash));
    $listener->handle(new NodeDeletedEvent($trash));
    check(count($db->rows)===$count,'trash-internal removal not misreported');
    $session->credential='unregistered'; $users->uid='MemberA';
    $events=count($manager->events);
    $listener->handle(new NodeDeletedEvent(new TestFile('/MemberA/files/unknown.txt',20200)));
    check(lastRow()[4]==='unknown' && count($manager->events)===$events,'unknown credential retained without KI attribution');
    $session->credential=null;
    $listener->handle(new NodeDeletedEvent(new TestFile('/MemberA/files/browser.txt',20201)));
    check(lastRow()[4]==='web_session' && count($manager->events)===$events,'web session remains unclassified human or KI');
    $session->credential='lc'; $users->impersonating=true;
    $count=count($db->rows);
    $listener->handle(new NodeDeletedEvent(new TestFile('/MemberA/files/unverified.txt',20202)));
    check(count($db->rows)===$count,'unverified/impersonated identity skipped');
    $users->impersonating=false; $apps->enabled=false;
    $listener->handle(new NodeDeletedEvent(new TestFile('/MemberA/files/noactivity.txt',20203)));
    check(lastRow()[4]==='local_connector' && count($manager->events)===$events,'independent journal without Activity');
    $apps->enabled=true; $manager->fail=true;
    $listener->handle(new NodeWrittenEvent(new TestFile('/MemberA/files/activityfailed.txt',20204)));
    check(lastRow()[9]===20204 && count($manager->events)===$events && count($logger->warnings)===1,'Activity failure cannot undo journal or file action');
    $raw=json_encode($db->rows, JSON_THROW_ON_ERROR);
    check(!str_contains($raw,'/MemberA/files/')&&!str_contains($raw,'/GatewayService/files/'),'no persisted paths');
    $bad=new ActivityEvent();$bad->setApp('novaspace_platform')->setType('novaspace_origin')->setSubject('arbitrary_origin',['local_connector','1234abcd',1]);
    try { $provider->parse('de',$bad); check(false,'invalid subject'); }
    catch (\OCP\Activity\Exceptions\UnknownActivityException) { check(true,'invalid subject rejected'); }
    echo "NS080_BETA3_FIXTURES_OK | $n\n";
}
