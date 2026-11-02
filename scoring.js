(function(root){
  const keys=['self_awareness','self_management','social_awareness','relationship_skills','responsible_decision'];
  const labels=['自我覺察','自我管理','社會覺察','人際關係','負責任的決定'];
  const english=['Self-Awareness','Self-Management','Social Awareness','Relationship Skills','Responsible Decision-Making'];
  function blank(){return {format:3,midterm:null,formative:null,sel:Object.fromEntries(keys.map(k=>[k,null])),retake:{enabled:false,score:null,use_for_total:false},comment:''};}
  function calculate(g,scheme='exam'){
    const values=keys.map(k=>g.sel?.[k]);
    const selTotal=values.every(v=>Number.isInteger(v)&&v>=1&&v<=4)?values.reduce((a,b)=>a+b,0):null;
    const valid=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=100;
    const retakePolicy=g.format>=3?'average-v1':'legacy-select';
    const exam=g.retake?.enabled?(g.format>=3?(valid(g.midterm)&&valid(g.retake.score)?(g.midterm+g.retake.score)/2:null):(g.retake.use_for_total?g.retake.score:g.midterm)):g.midterm;
    const overall=selTotal===null||!valid(g.formative)||(scheme==='exam'&&!valid(exam))?null:Math.round(((scheme==='exam'?exam*.5+g.formative*.3:g.formative*.8)+selTotal)*10)/10;
    return {selTotal,overall,examUsed:exam,retakePolicy};
  }
  function normalize(v,scheme='exam'){
    if(v.format!==3)throw Error('請重新整理至 v0.9 再儲存；原有成績與草稿請先核對');
    const score=x=>x===null||x===''?null:typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=100?x:(()=>{throw Error('成績須為 0～100 或留空');})();
    const out=blank();out.midterm=scheme==='exam'?score(v.midterm):null;out.formative=score(v.formative);
    for(const k of keys){const n=v.sel?.[k];if(n!==null&&n!==''&&n!==undefined&&(!Number.isInteger(n)||n<1||n>4))throw Error('日常表現須為 1～4 或留空');out.sel[k]=n===''||n===undefined?null:n;}
    const retake=v.retake||{};out.retake={enabled:scheme==='exam'&&retake.enabled===true,score:scheme==='exam'?score(retake.score??null):null,use_for_total:false};
    if(!out.retake.enabled&&(out.retake.score!==null||out.retake.use_for_total))throw Error('請先清除補考分數與採計選項，再關閉補考；修改紀錄會保留原值');
    if(out.retake.use_for_total&&out.retake.score===null)throw Error('採計補考前請先填補考分數');
    out.comment=typeof v.comment==='string'?v.comment:'';if(out.comment.length>5000)throw Error('評語最多 5000 字');
    return {...out,...calculate(out,scheme),scheme};
  }
  root.GradebookScoring={keys,labels,english,blank,calculate,normalize};
})(globalThis);
