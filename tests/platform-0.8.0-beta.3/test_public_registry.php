<?php
// SPDX-License-Identifier: AGPL-3.0-or-later
declare(strict_types=1);
// No Nextcloud bootstrap, external connections or real users. Actual candidate classes
// against isolated SQLite memory and minimal OCP interface fixtures.
namespace OCP {
    interface IDBConnection {} interface IConfig {} interface IAppConfig {} interface IURLGenerator {}
    interface IUserSession {} interface ISession {}
}
namespace OCP\Authentication\Token {
    interface IProvider {} interface IToken { const PERMANENT_TOKEN=1; const TEMPORARY_TOKEN=0; }
}
namespace OCP\Security { interface ICrypto {} }
namespace OCP\Migration { interface IOutput {} class SimpleMigrationStep {} }
namespace OCP\DB { interface ISchemaWrapper {} class Types { const INTEGER='integer';const TEXT='text'; } }
namespace OCP\DB\QueryBuilder { interface IQueryBuilder { const PARAM_INT=1; } }
namespace Doctrine\DBAL\Types { class Type { public static function getType($name) { return $name; } } }
namespace {
    use OCA\NovaspacePlatform\Service\{ActionOriginService,ActionJournal,ConnectionStore,ConnectionService,ConnectionPolicy,GatewayProfile,GatewayProfiles,GatewayVerifier,LocalConnectionIdentity};
    use OCP\Authentication\Token\IToken;
    use NovaSpace\Platform\NativeAccessProof;
    $root=$argv[1]??'';
    if (!in_array('sqlite',PDO::getAvailableDrivers(),true)) throw new RuntimeException('fixture needs PDO SQLite; no test was run');
    spl_autoload_register(static function($c) use($root) {
        $prefix='OCA\\NovaspacePlatform\\';
        if(str_starts_with($c,$prefix)) { $p=$root.'/lib/'.str_replace('\\','/',substr($c,strlen($prefix))).'.php'; if(is_file($p)) require_once $p; }
    });
    require_once "$root/lib/Native/NativeAccessResolver.php";

    final class Result {
        public function __construct(private PDOStatement $s) {}
        public function fetchAssociative() { return $this->s->fetch(PDO::FETCH_ASSOC); }
        public function fetchAllAssociative() { return $this->s->fetchAll(PDO::FETCH_ASSOC); }
        public function fetchOne() { return $this->s->fetchColumn(); }
        public function closeCursor() { $this->s->closeCursor(); }
    }
    final class DB implements \OCP\IDBConnection {
        public PDO $pdo;
        function __construct(){ $this->pdo=new PDO('sqlite::memory:',null,null,[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]); }
        function executeQuery($sql,$p=[]) { $s=$this->pdo->prepare($sql);$s->execute($p);return new Result($s); }
        function executeStatement($sql,$p=[]) { $s=$this->pdo->prepare($sql);$s->execute($p);return $s->rowCount(); }
        function beginTransaction(){return $this->pdo->beginTransaction();}
        function inTransaction(){return $this->pdo->inTransaction();}
        function commit(){return $this->pdo->commit();}
        function rollBack(){return $this->pdo->rollBack();}
        function getQueryBuilder(){return new QB($this);}
    }
    final class QB {
        private string $column='';private string $table='';private array $params=[];private string $where='';private array $insert=[];private int $limit=0;
        function __construct(private DB $db){}
        function select($c){$this->column=$c;return $this;}
        function from($t){$this->table='oc_'.$t;return $this;}
        function setMaxResults($n){$this->limit=$n;return $this;}
        function expr(){return $this;}
        function neq($a,$b){return "$a <> $b";}
        function where($w){$this->where=$w;return $this;}
        function createNamedParameter($v,$t=null){$this->params[]=$v;return '?';}
        function executeQuery(){return $this->db->executeQuery('SELECT '.$this->column.' FROM '.$this->table.($this->where?' WHERE '.$this->where:'').($this->limit?' LIMIT '.$this->limit:''),$this->params);}
        function insert($t){return $this->from($t);}
        function values($v){$this->insert=$v;return $this;}
        function executeStatement(){return $this->db->executeStatement('INSERT INTO '.$this->table.' ('.implode(',',array_keys($this->insert)).') VALUES ('.implode(',',array_values($this->insert)).')',$this->params);}
    }
    final class Col {
        function __construct(public string $type,public array $opts){}
        function getType(){return $this->type;}
        function getLength(){return $this->opts['length']??null;}
        function setType($t){$this->type=$t;}
        function setLength($n){$this->opts['length']=$n;}
    }
    final class Tbl {
        public array $cols=[],$primary=[],$uniques=[];
        function addColumn($n,$t,$o){$this->cols[$n]=new Col($t,$o);}
        function setPrimaryKey($k){$this->primary=$k;}
        function addUniqueIndex($k,$n){$this->uniques[]=$k;}
        function addIndex($k,$n){}
        function getColumn($n){return $this->cols[$n];}
        function sql($n){$cols=[];foreach($this->cols as $name=>$c){$cols[]=$name.' '.(in_array($c->type,['integer','bigint'],true)?'INTEGER':'TEXT').(($c->opts['notnull']??false)?' NOT NULL':'');}if($this->primary)$cols[]='PRIMARY KEY ('.implode(',',$this->primary).')';foreach($this->uniques as $k)$cols[]='UNIQUE ('.implode(',',$k).')';return 'CREATE TABLE oc_'.$n.' ('.implode(',',$cols).')';}
    }
    final class Schema implements \OCP\DB\ISchemaWrapper {
        public array $tables=[];
        function hasTable($n){return isset($this->tables[$n]);}
        function createTable($n){return $this->tables[$n]=new Tbl();}
        function getTable($n){return $this->tables[$n];}
    }
    final class Out implements \OCP\Migration\IOutput {}
    final class Config implements \OCP\IConfig,\OCP\IAppConfig {
        function getSystemValue($k,$d){return $d;}
        function getAppValue($a,$k,$d){return $d;}
        function hasKey($a,$k,$s=null){return false;}
    }
    final class Urls implements \OCP\IURLGenerator {
        function getAbsoluteURL($s){return 'https://cloud.example.invalid'.$s;}
        function getBaseUrl(){return 'https://cloud.example.invalid';}
        function linkToRouteAbsolute($route,$args){return $args['ticket'];}
    }
    final class User { function __construct(private string $id){} function getUID(){return $this->id;} function isEnabled(){return true;} }
    final class Users implements \OCP\IUserSession {
        public string $uid='MemberA';function getUser(){return new User($this->uid);}function getImpersonatingUserID(){return null;}
    }
    final class Session implements \OCP\ISession {
        public ?string $credential='member-device';function get($key){return $key==='app_password'?$this->credential:null;}function getId(){return 'web';}
    }
    final class Token implements IToken {
        function __construct(private string $uid,private int $id,private int $type){}
        function getUID(){return $this->uid;}function getId(){return $this->id;}function getType(){return $this->type;}
    }
    final class Tokens implements \OCP\Authentication\Token\IProvider {
        function __construct(private Users $users){}
        function getToken($s){return match($s){
            'member-device'=>new Token('MemberA',11,IToken::PERMANENT_TOKEN),
            'member-device2'=>new Token('MemberA',12,IToken::PERMANENT_TOKEN),
            'gateway-device'=>new Token('GatewayService',22,IToken::PERMANENT_TOKEN),
            'web'=>new Token($this->users->uid,100,IToken::TEMPORARY_TOKEN),
            default=>throw new RuntimeException('unknown token')};}
    }
    final class Crypto implements \OCP\Security\ICrypto {
        private array $tickets=[];function encrypt($s){$k=bin2hex(random_bytes(24));$this->tickets[$k]=$s;return $k;}function decrypt($t){return $this->tickets[$t]??throw new RuntimeException('bad ticket');}
    }

    $n=0;
    function check($ok,$label){global $n;if(!$ok)throw new RuntimeException('FAIL '.$label);++$n;echo "PASS $label\n";}
    function denied(callable $fn,string $label,?string $code=null){try{$fn();}catch(Throwable $e){if($code===null||$e->getMessage()===$code){check(true,$label);return;}throw new RuntimeException('FAIL '.$label.' ('.$e->getMessage().')');}check(false,$label);}
    function b64($s){return rtrim(strtr(base64_encode($s),'+/','-_'),'=');}
    function assertion($key,$profile,$purpose,$clientHash){
        $head=['alg'=>'RS256','kid'=>$profile['kid'],'typ'=>'novaspace-client+jwt'];
        $t=time();$claims=['aud'=>$profile['audienceBase'].'/'.$purpose,'client'=>$clientHash,'exp'=>$t+45,'iat'=>$t,'iss'=>$profile['issuer'],'nonce'=>ConnectionStore::id(),'purpose'=>$purpose,'scope'=>['nextcloud:read'],'sub'=>hash('sha256','fixture-subject')];
        $s=b64(json_encode($head,JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR)).'.'.b64(json_encode($claims,JSON_UNESCAPED_SLASHES|JSON_THROW_ON_ERROR));
        if(!openssl_sign($s,$sig,$key,OPENSSL_ALGO_SHA256))throw new RuntimeException('sign fixture failed');
        return $s.'.'.b64($sig);
    }
    $db=new DB();$schema=new Schema();$config=new Config();$urls=new Urls();$out=new Out();
    $migrations=glob("$root/lib/Migration/Version*.php");sort($migrations);
    $last=array_pop($migrations);
    foreach($migrations as $file){$cls='OCA\\NovaspacePlatform\\Migration\\'.basename($file,'.php');(new $cls())->changeSchema($out,fn()=>$schema,[]);}
    foreach($schema->tables as $name=>$t){$db->executeStatement($t->sql($name));}
    check($schema->hasTable('ns_pf_gateway')&&$schema->hasTable('ns_pf_removed_bindings')&&!$schema->hasTable('ns_pf_origin_events'),'public prior migrations retained');
    $cls='OCA\\NovaspacePlatform\\Migration\\'.basename($last,'.php');
    (new $cls())->changeSchema($out,fn()=>$schema,[]);
    $db->executeStatement($schema->tables['ns_pf_origin_events']->sql('ns_pf_origin_events'));
    check($schema->hasTable('ns_pf_origin_events'),'080 migration creates its own journal table');
    $profiles=new GatewayProfiles($db,$urls,$config);
    check($profiles->current()['source']==='empty','stock public gateway is unconfigured');
    $store=new ConnectionStore($db,$config);$users=new Users();$session=new Session();$tokens=new Tokens($users);$crypto=new Crypto();
    $service=fn()=>new ConnectionService($users,$session,$tokens,$crypto,$urls,$store,new GatewayVerifier($profiles));
    check($service()->localStatus()['connection']['registered']===false,'unpaired local status');
    $ticket=$service()->localSetup()['setupUrl'];
    check($store->owned('MemberA')===[],'setup link does not grant access');
    denied(fn()=>$service()->approve($ticket,'Fixture LC'),'app password cannot approve','web_session_required');
    $session->credential=null;$users->uid='MemberB';
    denied(fn()=>$service()->preview($ticket),'foreign web account cannot preview','client_belongs_to_another_user');
    denied(fn()=>$service()->approve($ticket,'Fixture LC'),'foreign web account cannot approve','connection_channel_or_owner_invalid');
    $users->uid='MemberA';
    $preview=$service()->preview($ticket);
    check($preview['channel']==='local_connector'&&$preview['nativeUid']==='MemberA','local preview verified');
    $result=$service()->approve($ticket,'Fixture LC');
    $id=$result['connection']['connectionId'];
    $policy=$store->policy($id);
    check($result['committed']&&$policy['enabled']===false&&count(array_filter($policy['apps'],fn($v)=>$v!=='off'))===0,'new LC all app permissions off');
    check(count($policy['functions']['allowedTools'])===6,'public legacy inventory allowlist retained behind off switch');
    check($service()->approve($ticket,'Fixture LC')['replayed'],'approval idempotent');
    check($profiles->current()['source']==='empty','local binding does not obstruct first gateway setup');
    $session->credential='member-device';
    check($service()->localStatus()['connection']['connection']['connectionId']===$id,'LC registered status resolved using credential');
    check((new ActionOriginService($store))->resolve(new NativeAccessProof('MemberA',11,'app_password'))['channel']==='local_connector','actual LC registry origin');
    $key=openssl_pkey_new(['private_key_type'=>OPENSSL_KEYTYPE_RSA,'private_key_bits'=>2048]);
    $public=openssl_pkey_get_details($key)['key'];$cloud=$urls->getBaseUrl();
    $profile=['kid'=>hash('sha256',$public),'issuer'=>$cloud,'audienceBase'=>$cloud.GatewayProfile::REGISTRY,'publicKey'=>$public,'label'=>'NovaSpace MCP'];
    $profiles->install($profile);
    check($profiles->current()['source']==='database'&&$profiles->current()['profile']===$profile,'public signed gateway import preserved');
    $session->credential='gateway-device';$users->uid='GatewayService';$clientHash=hash('sha256','gw-fixture');$gwTicket=$service()->setup(assertion($key,$profile,'setup',$clientHash))['setupUrl'];
    $session->credential=null;$users->uid='MemberA';
    $gw=$service()->approve($gwTicket,'Fixture GW')['connection'];
    $gwId=$gw['connectionId'];
    check($gw['channel']==='cloud_connector'&&$gw['nativeUid']==='GatewayService','existing signed gateway approval still works');
    $session->credential='gateway-device';$users->uid='GatewayService';
    $gwStatus=$service()->status(assertion($key,$profile,'status',$clientHash))['connection'];
    check($gwStatus['active']&&$gwStatus['connection']['connectionId']===$gwId,'signed gateway status preserved');
    $origins=new ActionOriginService($store);$proof=new NativeAccessProof('GatewayService',22,'app_password');
    $o=$origins->resolve($proof);
    check($o['ownerUid']==='MemberA'&&$o['actorUid']==='GatewayService'&&$o['channel']==='cloud_connector','server binds gateway actor and owner');
    $journal=new ActionJournal($db,$config,$origins);
    $journal->recordFileAction($proof,'file_deleted',101);
    check(count($journal->recent('MemberA'))===1&&$journal->recent('MemberB')===[],'journal owner isolation');
    $session->credential=null;$users->uid='MemberA';
    $app=$policy['apps'];$app['files']='write';
    $save=$store->saveAccess('MemberA',$id,1,ConnectionStore::id(),true,$app);
    check($save['accessPolicy']['enabled']&&$save['accessPolicy']['apps']['files']==='write'&&!$store->policy($gwId)['enabled'],'individual LC access leaves GW untouched');
    $rev=$service()->revoke($id,$save['revision'],ConnectionStore::id())['connection'];
    check($origins->resolve(new NativeAccessProof('MemberA',11,'app_password'))['channel']==='unknown','revoked LC no longer attributed');
    $service()->removeRevoked($id,$rev['revision'],'1');
    $session->credential='member-device';
    denied(fn()=>$service()->localSetup(),'permanently removed LC cannot re-register','connection_permanently_removed');
    check($origins->resolve($proof)['connectionId']===$gwId,'GW remains after LC removal');
    $db->executeStatement('DELETE FROM oc_ns_pf_gateway');
    denied(fn()=>$profiles->current(),'missing gateway key with registered GW fails closed','restore_previous_gateway');
    echo "NS080_PUBLIC_REGISTRY_OK | $n\n";
}
