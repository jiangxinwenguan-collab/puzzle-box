#!/usr/bin/env node
/* 搬家期間用：把舊位置（合輯分支的 app/26w*、app/29zy*）的新修改，三方合併到 mist/src/。
 *   node mist/tools/pull-old.js origin/claude/某分支
 * 會做：在暫存工作樹把那條分支併到上次的同步點 → 把有變的檔案逐一合併過來 → 建置、提交、記下新的同步點。
 * 有衝突時，檔案裡會留下衝突標記，不會提交；清好後跑 node mist/tools/pull-old.js --done。
 * 三條舊工作線都搬過來之後，這支和 pull-old.json 就可以刪掉。 */
const cp=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),R=path.join(__dirname,'../..'),J=path.join(__dirname,'pull-old.json');
const git=(a,o={})=>cp.execFileSync('git',a,{cwd:R,encoding:'utf8',maxBuffer:1<<28,stdio:['ignore','pipe','pipe'],...o}),show=(r,f,d=R)=>{try{return git(['show',r+':'+f],{cwd:d})}catch(e){return null}};
const layer=f=>/^26w4o-/.test(f)?'view':/^29zy/.test(f)?'actor':/^26w1(a\d?|b|e\d?|f)?-/.test(f)?'world':/^26w4[bcdfnp]?-/.test(f)?'rules':/^26w(4|5a?-|5e-)/.test(f)?'play':/^26w(0|7)/.test(f)?'ui':'view';
/* 程式一行很長，先在分號切開再合併，不然同一行兩邊都改就會撞 */
const T=fs.mkdtempSync(path.join(os.tmpdir(),'mist-')),cut=s=>(s||'').replace(/;/g,';\n\x01'),join=s=>s.replace(/;\n\x01/g,';').replace(/\x01/g,'');
function merge3(ours,base,theirs){const p=['o','b','t'].map(x=>path.join(T,x));[ours,base,theirs].forEach((s,i)=>fs.writeFileSync(p[i],cut(s)));const r=cp.spawnSync('git',['merge-file','-p',...p],{encoding:'utf8',maxBuffer:1<<28});if(r.status<0||r.status>127)throw new Error(r.stderr);return[join(r.stdout),r.status]}
const S=JSON.parse(fs.readFileSync(J)),own=f=>/^app\/(26w|29zy)/.test(f)&&f!=='app/26w8-mist.js';
function finish(M,ref){cp.execFileSync('node',[path.join(__dirname,'build.js')],{stdio:'inherit'});cp.execFileSync('node',[path.join(__dirname,'test/rules.js')],{stdio:'inherit'});fs.writeFileSync(J,JSON.stringify({at:M},null,1)+'\n');git(['add','mist']);git(['commit','-m','旅團：併入 '+ref+' 的新修改']);
  /* 只記下歷史，不動檔案：之後才找得到共同的起點 */git(['merge','-s','ours','--no-edit','-m','旅團：記下 '+ref+' 已併到這裡',M]);console.log('完成，記得推上去')}
const ref=process.argv[2];if(!ref){console.log('用法：node mist/tools/pull-old.js origin/claude/分支');process.exit(1)}
if(ref==='--done'){if(!S.next)throw new Error('沒有進行中的合併');finish(S.next,S.ref);process.exit()}
if(git(['status','--porcelain','-uno']).trim())throw new Error('工作樹有還沒提交的修改，先提交');
const wt=path.join(T,'wt'),bad=[];git(['worktree','add','-q','--detach',wt,S.at]);
try{const w=(a)=>git(a,{cwd:wt});let hit=false;try{w(['merge','--no-commit','--no-ff',ref])}catch(e){hit=true}
  for(const f of w(['diff','--name-only','--diff-filter=U']).split('\n').filter(Boolean)){if(!own(f)){w(['checkout','-f','HEAD','--',f]);continue}
    const [s,n]=merge3(show(':2',f,wt),show(':1',f,wt),show(':3',f,wt));fs.writeFileSync(path.join(wt,f),s);w(['add',f]);if(n)bad.push('分支之間：'+f+'（'+n+' 處）')}
  w(['add','-A']);if(!fs.existsSync(git(['rev-parse','--git-path','MERGE_HEAD'],{cwd:wt}).trim())&&!w(['diff','--cached','--name-only']).trim()){console.log('沒有新的修改');process.exit()}
  w(['commit','-q','--no-verify','-m','舊位置同步點：'+ref]);const M=w(['rev-parse','HEAD']).trim();
  const src={};for(const d of fs.readdirSync(R+'/mist/src'))for(const f of fs.readdirSync(R+'/mist/src/'+d))src[f]='mist/src/'+d+'/'+f;
  for(const f of git(['diff','--name-only',S.at,M,'--','app']).split('\n').filter(own)){const b=path.basename(f),t=show(M,f);
    if(t===null){console.log('舊位置刪掉了',b,'→ 請自己確認要不要刪',src[b]);continue}
    if(!src[b]){const p='mist/src/'+layer(b)+'/'+b;fs.writeFileSync(R+'/'+p,t);console.log('新檔',p);continue}
    const [s,n]=merge3(fs.readFileSync(R+'/'+src[b],'utf8'),show(S.at,f),t);fs.writeFileSync(R+'/'+src[b],s);console.log('合併',src[b],n?'衝突 '+n+' 處':'');if(n)bad.push(src[b])}
  if(cp.spawnSync('git',['grep','-lE','puzzlebox[.](mist|sync[.]mist)','--','mist/src/rules','mist/src/ui','mist/src/play','mist/src/view'],{cwd:R}).status===0)console.log('注意：新程式裡有合輯的存檔鍵，請改成 mist.*');
  if(bad.length||cp.spawnSync('git',['grep','-lE','^(<{7}|>{7})( |$)','--','mist/src'],{cwd:R}).status===0){fs.writeFileSync(J,JSON.stringify({...S,next:M,ref},null,1)+'\n');console.log('有衝突，清好後跑 --done：\n'+bad.join('\n'));process.exitCode=1}else finish(M,ref)
}finally{git(['worktree','remove','--force',wt])}
