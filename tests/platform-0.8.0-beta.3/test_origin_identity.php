<?php
// SPDX-License-Identifier: AGPL-3.0-or-later
declare(strict_types=1);
use OCA\NovaspacePlatform\Service\ActionOrigin;
use OCA\NovaspacePlatform\Service\LocalConnectionIdentity;
require $argv[1].'/lib/Service/ActionOrigin.php';
require $argv[1].'/lib/Service/LocalConnectionIdentity.php';
$n=0;
function check(bool $ok, string $test): void { global $n; if (!$ok) throw new RuntimeException('FAIL '.$test); $n++; echo 'PASS '.$test.PHP_EOL; }
$lc=['conn_id'=>'12345678-1234-4234-8234-123456789012','native_uid'=>'MemberA','owner_uid'=>'MemberA','channel'=>'local_connector'];
$tc=['conn_id'=>'12345678-1234-4234-8234-123456789013','native_uid'=>'MemberA','owner_uid'=>'MemberA','channel'=>'cloud_connector'];
$a=LocalConnectionIdentity::build('MemberA',11); $b=LocalConnectionIdentity::build('MemberA',12);
check($a===LocalConnectionIdentity::build('MemberA',11),'local credential mapping stable');
check($a['clientHash']!==$b['clientHash'],'separate device credentials');
check($a['subjectHash']!==LocalConnectionIdentity::build('MemberB',11)['subjectHash'],'member isolation');
check($a['clientHash']!==LocalConnectionIdentity::build('MemberB',11)['clientHash'],'native token and UID bound');
try { LocalConnectionIdentity::build('MemberA',0); check(false,'invalid token'); } catch (InvalidArgumentException) { check(true,'invalid token rejected'); }
$r=ActionOrigin::classify('MemberA','app_password',[$lc]);
check($r['channel']==='local_connector' && $r['connectionId']===$lc['conn_id'],'LC attribution');
check(!array_key_exists('tokenId',$r) && !array_key_exists('nativeTokenId',$r),'no credential identifier exposed');
$r=ActionOrigin::classify('MemberA','app_password',[$tc]); check($r['channel']==='cloud_connector' && $r['connectionId']===$tc['conn_id'],'TC attribution');
$r=ActionOrigin::classify('MemberA','web_session',[$tc]); check($r['channel']==='web_session' && $r['connectionId']===null,'browser session is not claimed as KI or human');
$r=ActionOrigin::classify('MemberA','app_password',[]); check($r['channel']==='unknown' && $r['evidence']==='unregistered_credential','unregistered credential stays unknown');
$r=ActionOrigin::classify('MemberA','app_password',[$lc,$tc]); check($r['channel']==='unknown' && $r['evidence']==='ambiguous_credential','shared credential stays ambiguous');
$r=ActionOrigin::classify('MemberA','app_password',[],false); check($r['evidence']==='registry_unavailable','registry failure does not infer a source');
$r=ActionOrigin::classify('MemberB','app_password',[$lc]); check($r['channel']==='unknown','foreign native UID rejected');
$other=$lc; $other['owner_uid']='MemberB'; check(ActionOrigin::classify('MemberA','app_password',[$other])['channel']==='unknown','LC must belong to native member');
$legacy=$tc; $legacy['owner_uid']='MemberB'; $r=ActionOrigin::classify('MemberA','app_password',[$legacy]); check($r['ownerUid']==='MemberB' && $r['actorUid']==='MemberA','legacy cloud owner and native actor separated');
$bad=$tc; $bad['channel']='browser_ai'; check(ActionOrigin::classify('MemberA','app_password',[$bad])['channel']==='unknown','unsupported channel rejected');
$bad=$tc; $bad['conn_id']='not-uuid'; check(ActionOrigin::classify('MemberA','app_password',[$bad])['channel']==='unknown','malformed connection ID rejected');
echo 'NS080_ORIGIN_FIXTURES_OK | '.$n.PHP_EOL;
