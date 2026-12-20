// "How I work": one flow for every project (website, app, automation, AI agent), on one page, linked by one button on home.
// Steps follow common practice: written scope before work, approve before build, test on real cases, a period after launch. Draft copy for his OK.
const art={
  talk:'<div class="a-ch"><p>We need people to book online.</p><p class="reply">Who books, and from where?</p></div>',
  scope:'<div class="a-do"><i></i><i></i><i class="s"></i><b></b></div>',
  plan:'<div class="a-sk"><i></i><i></i><i class="w"></i><i class="w"></i></div>',
  build:'<div class="a-ph"><small></small><i></i><i></i><i></i></div>',
  launch:'<div class="a-li"><small>yourname.in</small><i></i><i></i></div>',
  after:'<div class="a-ch"><p>Can we change the opening hours?</p><p class="reply">Done.</p></div>'};
const steps=[
  ['talk','Talk','You tell me the problem, what already exists and where it got stuck.','A short written brief'],
  ['scope','Scope and quote','What gets built, by when and for how much, written down before any work starts.','A written scope and quote'],
  ['plan','Plan','The screens, the steps or the questions it must answer. Nothing gets built until you approve them.','A plan to approve'],
  ['build','Build and test','You follow along on a preview, and it is tested on your real files and questions.','Something working to try'],
  ['launch','Launch','It goes live in your name: domain, accounts and every login stay yours.','It live, and every login'],
  ['after','After launch','Fixes and small changes when you message me.','One person to message']];

export const how={file:'how-i-work.html',title:'How I work'};

export const processBody=({nav,contact})=>`<div class="in">${nav}</div><main id="main">
<header class="in pr"><div><p class="crumb"><a href="stack.html">Home</a><span aria-hidden="true">/</span>How I work</p><h1>How I work. <em>One flow for every project.</em></h1></div><div><p class="lede">A website, an app, an automation or an AI agent: the same six steps, from your first message to after launch.</p><a class="btn" href="#contact">Tell me what you need</a></div></header>
<section class="in sec"><ol class="strip">${steps.map(([k,t,d,g],i)=>`<li style="--f:var(--f${i%4})"><div class="art" aria-hidden="true">${art[k]}</div><h2><span>${i+1}</span>${t}</h2><p>${d}</p><p class="get"><span>You get</span>${g}</p></li>`).join('')}</ol></section>
${contact}</main>`;

export const processCss=`
.crumb{display:flex;gap:8px;font:500 .8125rem/1.4 GMono,ui-monospace,monospace;color:var(--soft);margin-bottom:16px}.crumb a{color:inherit}
.pr{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:24px clamp(32px,6vw,96px);align-items:end;padding:clamp(24px,5vw,72px) 0 0}
.pr h1{font-size:clamp(2rem,4.2vw,3.6rem);line-height:1.06;text-wrap:balance}.pr h1 em{font-style:normal;color:var(--go)}.pr .lede{color:var(--soft);font-size:clamp(1.05rem,1.4vw,1.2rem)}
.pr .btn{display:inline-flex;align-items:center;justify-content:center;min-height:52px;margin-top:20px;padding:0 24px;border-radius:12px;background:var(--go);color:var(--gt);font-weight:600;text-decoration:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.pr .btn:active{transform:translateY(1px)}
.strip{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 var(--gap,16px)}.strip li{margin-bottom:40px}
.strip li{display:flex;flex-direction:column;gap:10px}@supports(grid-template-rows:subgrid){.strip li{display:grid;grid-row:span 4;grid-template-rows:subgrid;row-gap:10px}}.strip h2{display:flex;align-items:center;gap:10px;margin-top:8px;font-size:clamp(1.15rem,1.6vw,1.35rem);line-height:1.2}.strip h2 span{font:600 .85rem/1 GMono,ui-monospace,monospace;color:var(--soft)}.strip p{margin:0}
.get{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 10px;font-weight:600;margin-top:auto!important;padding-top:4px}.get span{font:500 .75rem/1 GMono,ui-monospace,monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--soft)}
.art{aspect-ratio:16/10;border-radius:16px;background:var(--f);display:grid;place-items:center;padding:9% 18%;overflow:hidden}.art>div{width:100%;height:100%}
.a-sk{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 2fr 1fr;gap:8%}.a-sk i{border:2px dashed #151c2b66;border-radius:6px}.a-sk i:first-child,.a-sk .w:last-child{grid-column:1/-1}
.a-do{width:62%!important;margin:auto;background:#fff;border-radius:8px;display:flex;flex-direction:column;gap:10%;padding:12% 12%;box-shadow:0 8px 18px #0c153a26}.a-do i{height:7px;border-radius:4px;background:#d3dae1}.a-do .s{width:60%}.a-do b{margin-top:auto;height:12px;width:45%;align-self:flex-end;border-radius:4px;background:#151c2b}
.a-ph{width:34%!important;margin:auto;background:#fff;border-radius:12px;border:3px solid #151c2b;display:flex;flex-direction:column;gap:8%;padding:12% 9%}.a-ph small{height:10px;background:#2d48b8;border-radius:4px}.a-ph i{flex:1;background:#e3e8f7;border-radius:4px}
.a-li{background:#fff;border-radius:8px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 8px 18px #0c153a26}.a-li small{font:600 .7rem/1 GMono,monospace;background:#e8edf2;color:#151c2b;padding:8px 10px}.a-li small:before{content:"";display:inline-block;width:7px;height:7px;border-radius:50%;background:#1c9b5f;margin-right:6px}.a-li i{margin:7% 9% 0;flex:1;background:#b9c8ff;border-radius:4px}.a-li i+i{flex:.6;background:#e3e8f7;margin-bottom:8%}
.a-ch{display:flex;flex-direction:column;justify-content:center;gap:10px}.a-ch p{margin:0;max-width:85%;font-size:.8rem;line-height:1.3;background:#fff;color:#151c2b;padding:8px 11px;border-radius:12px 12px 12px 3px}.a-ch .reply{align-self:flex-end;background:#2d48b8;color:#fff;border-radius:12px 12px 3px 12px}
@media(max-width:1000px){.pr{grid-template-columns:minmax(0,1fr);align-items:start}}@media(max-width:1200px){.strip{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){.btn{width:100%}.strip{grid-template-columns:minmax(0,1fr)}}`;
