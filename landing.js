/* Dr Guide public website (shown before login). Pure CSS + SVG, no libraries, no outside requests.
   Headings use a small embedded copy of the Lora font and the wordmark a small copy of Poppins Bold (both SIL Open Font License 1.1).
   Animation: flowing ribbons in the top banner only. It pauses when the tab is hidden or scrolled away, and stays still
   when the phone / computer asks for reduced motion. Login logic is NOT touched here. */
(()=>{const s=document.createElement('style');s.id='lpcss';s.textContent=`
@font-face{font-family:"LpSerif";font-style:normal;font-weight:600;font-display:swap;src:url(data:font/woff;base64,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) format("woff")}
@font-face{font-family:"LpWord";font-style:normal;font-weight:700;font-display:swap;src:url(data:font/woff;base64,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) format("woff")}
body.lp-on{background:#230E47;overflow-x:hidden}
#lp{color:#fff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;font-size:16px;line-height:1.6;overflow-x:clip;background:#230E47;-webkit-text-size-adjust:100%}
#lp *{box-sizing:border-box}
#lp a{color:inherit;font-weight:inherit}
#lp button,#lp input,#lp select,#lp textarea{font-family:inherit}
#lp :focus-visible{outline:3px solid #22C7D6;outline-offset:3px;border-radius:6px}
#lp .lp-paper :focus-visible,#lp .lp-white :focus-visible,#lp .lp-panel :focus-visible{outline-color:#7238D7}
.lp-ov button:focus-visible,.lp-ov a:focus-visible{outline:3px solid #7238D7;outline-offset:3px}
.lp-vh{position:absolute!important;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
.lp-skip{position:absolute;left:12px;top:-70px;z-index:60;background:#22C7D6;color:#230E47;padding:10px 16px;border-radius:8px;font-weight:700;text-decoration:none}.lp-skip:focus{top:10px}

/* ---- top bar ---- */
.lp-top{position:sticky;top:0;z-index:30;background:rgba(35,14,71,.97);border-bottom:1px solid rgba(255,255,255,.12)}
.lp-bar{display:flex;align-items:center;gap:16px;max-width:1360px;margin:0 auto;padding:9px clamp(14px,4vw,40px)}
.lp-brand{display:block;line-height:0;border-radius:6px}
.lp-logo{height:34px;width:auto;display:block}
.lp-links{display:flex;align-items:center;gap:clamp(14px,1.8vw,28px);margin-left:auto}
.lp-links a{color:#fff;text-decoration:none;font-size:15px;font-weight:500;opacity:.92;padding:8px 2px;white-space:nowrap}
.lp-links a:hover{color:#22C7D6;opacity:1}
#lp .lp-links a.lp-btn{opacity:1;color:#230E47}
#lp .lp-links .lp-mob{display:none}
.lp-act{display:flex;align-items:center;gap:10px}
.lp-dd{position:relative}
.lp-ddb{background:none;border:0;color:#fff;font:inherit;font-size:15px;font-weight:500;opacity:.92;padding:8px 2px;cursor:pointer;white-space:nowrap;border-radius:6px}
.lp-ddb:hover,.lp-dd.lp-open .lp-ddb{color:#22C7D6;opacity:1}
.lp-ddm{position:absolute;right:0;top:calc(100% + 10px);min-width:236px;background:#fff;border-radius:12px;box-shadow:0 14px 34px rgba(0,0,0,.3);padding:6px;z-index:40}
.lp-ddm[hidden]{display:none}
#lp .lp-links .lp-ddm a{display:block;color:#230E47;opacity:1;padding:11px 14px;border-radius:8px;font-size:15px;font-weight:600;white-space:normal}
#lp .lp-links .lp-ddm a:hover,#lp .lp-links .lp-ddm a:focus-visible{background:#F3EFFA;color:#230E47}
#lp .lp-links .lp-ddm a small{display:block;color:#667;font-weight:400;font-size:12px;margin-top:1px}

/* ---- buttons ---- */
#lp .lp-btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;white-space:nowrap;min-height:48px;background:#22C7D6;color:#230E47;border:2px solid #22C7D6;border-radius:999px;padding:10px 28px;font-size:16px;font-weight:700;line-height:1.2;cursor:pointer;text-decoration:none;letter-spacing:.01em;text-align:center}
#lp .lp-btn:hover{filter:brightness(1.07)}
#lp .lp-btn.sm{min-height:40px;padding:6px 18px;font-size:14px}
#lp .lp-btn.ol{background:transparent;color:#fff;border-color:rgba(255,255,255,.6)}
#lp .lp-btn.ol:hover{border-color:#22C7D6;color:#22C7D6;filter:none}
#lp .lp-btn.dk{background:#230E47;border-color:#230E47;color:#fff}
#lp .lp-btn.dk.ol{background:transparent;color:#230E47}
#lp .lp-btn.wa{background:#0F7A3F;border-color:#0F7A3F;color:#fff}
#lp .lp-btn svg{width:22px;height:22px;flex:none}
#lp .lp-btn.ol svg{color:#25D366}
#lp .lp-btn[disabled]{opacity:.6;cursor:wait}

/* ---- hero ---- */
.lp-hero{position:relative;min-height:clamp(540px,84vh,820px);min-height:clamp(540px,84svh,820px);display:flex;align-items:center;overflow:hidden;background:radial-gradient(1100px 700px at 80% 15%,#5B27B5 0%,#391873 42%,#230E47 78%)}
.lp-svg{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.lp-g{will-change:transform}
.lp-g1{animation:lpd1 26s ease-in-out infinite alternate}.lp-g2{animation:lpd2 34s ease-in-out infinite alternate}.lp-g3{animation:lpd3 30s ease-in-out infinite alternate}
@keyframes lpd1{from{transform:translate3d(-2.5%,1.5%,0)}to{transform:translate3d(2.5%,-1.5%,0)}}
@keyframes lpd2{from{transform:translate3d(2%,-1%,0)}to{transform:translate3d(-2%,2%,0)}}
@keyframes lpd3{from{transform:translate3d(-1.5%,-2%,0)}to{transform:translate3d(1.5%,1%,0)}}
#lp.lp-pause .lp-g{animation-play-state:paused}
@media (prefers-reduced-motion:reduce){#lp .lp-g{animation:none!important}}
.lp-shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(35,14,71,.8) 0%,rgba(35,14,71,.4) 52%,rgba(35,14,71,0) 82%)}
.lp-hero-in{position:relative;z-index:2;padding:clamp(40px,7vw,84px) clamp(18px,6vw,80px);max-width:980px}
.lp-h1{margin:0;font-family:LpWord,"Arial Black",system-ui,sans-serif;font-weight:700;font-size:clamp(2.1rem,8.6vw,5.4rem);letter-spacing:.09em;line-height:1.05;text-shadow:0 2px 24px rgba(0,0,0,.35);word-break:keep-all}
.lp-tag{margin:20px 0 0;font-size:clamp(1.05rem,2.6vw,1.65rem);max-width:28ch;position:relative;padding-bottom:18px;font-weight:500;text-wrap:balance}
.lp-tag:after{content:"";position:absolute;left:0;bottom:0;width:72px;height:4px;border-radius:2px;background:#22C7D6}
.lp-lead{margin:22px 0 28px;max-width:44ch;font-size:clamp(1.02rem,1.9vw,1.22rem);color:rgba(255,255,255,.96);text-shadow:0 1px 14px rgba(26,10,54,.9)}
.lp-cta{display:flex;flex-wrap:wrap;gap:12px}
.lp-note{margin:18px 0 0;font-size:.95rem;color:rgba(255,255,255,.92);max-width:50ch;text-shadow:0 1px 12px rgba(26,10,54,.95)}

/* ---- numbers ---- */
.lp-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:20px;max-width:1160px;margin:0 auto;padding:34px clamp(18px,5vw,56px)}
.lp-stat b{display:block;font-family:LpSerif,Georgia,"Times New Roman",serif;font-weight:600;font-size:clamp(2rem,5vw,3.2rem);color:#22C7D6;line-height:1.1}
.lp-stat span{font-size:.95rem;color:rgba(255,255,255,.88);display:block;margin-top:4px}
.lp-statband{background:#230E47;border-top:1px solid rgba(255,255,255,.14)}

/* ---- sections ---- */
.lp-sec{padding:clamp(54px,8vw,100px) clamp(18px,5vw,56px);scroll-margin-top:66px}
.lp-wrap{max-width:1160px;margin:0 auto}
.lp-paper{background:#F7F4FC;color:#3A2A57}
.lp-white{background:#fff;color:#3A2A57}
.lp-navy{background:#230E47;color:#fff}
.lp-sec h2{margin:0 0 14px;font-family:LpSerif,Georgia,"Times New Roman",serif;font-weight:600;font-size:clamp(1.75rem,4.4vw,2.6rem);line-height:1.15;letter-spacing:-.01em;color:#230E47;text-wrap:balance;outline:0}
.lp-navy h2{color:#fff}
.lp-lede{font-size:1.06rem;max-width:60ch;margin:0 0 34px;color:#695886}
.lp-navy .lp-lede{color:rgba(255,255,255,.86)}
.lp-two{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:clamp(28px,5vw,64px);align-items:start}
.lp-about p{font-size:1.08rem;max-width:62ch;margin:0 0 16px;color:#3A2A57}
.lp-by{font-family:LpSerif,Georgia,"Times New Roman",serif;font-weight:600;color:#230E47;font-size:1.08rem!important}
.lp-free{background:#230E47;color:#fff;border-radius:18px;padding:28px 26px;border-left:6px solid #22C7D6}
.lp-free h3{margin:0 0 12px;font-family:LpSerif,Georgia,"Times New Roman",serif;font-weight:600;font-size:1.45rem;line-height:1.2}
.lp-free p{margin:0 0 12px;color:rgba(255,255,255,.92);font-size:1.02rem}
.lp-free p:last-child{margin:0}
.lp-free b{color:#22C7D6;font-weight:700}

/* services */
.lp-svc{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 40px}
.lp-svc li{border-top:1px solid #E0D9ED;padding:24px 0 28px;display:grid;grid-template-columns:48px minmax(0,1fr);gap:2px 16px;align-items:start;align-content:start}
.lp-ic{grid-row:1/3;width:48px;height:48px;border-radius:14px;background:#230E47;color:#22C7D6;display:grid;place-items:center}
.lp-ic svg{width:25px;height:25px;display:block}
.lp-svc h3{margin:2px 0 4px;font-family:LpSerif,Georgia,"Times New Roman",serif;font-weight:600;font-size:1.14rem;line-height:1.25;color:#230E47}
.lp-svc p{margin:0;font-size:.97rem;color:#695886}
.lp-after{margin-top:30px;display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.lp-after span{color:#695886;font-size:.98rem}

/* course areas + study places */
.lp-grid4{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.lp-grid2{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
#lp .lp-tile{display:flex;flex-direction:column;align-items:flex-start;gap:8px;text-align:left;width:100%;height:100%;min-height:170px;padding:20px 18px 18px;border-radius:14px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.05);color:#fff;font:inherit;cursor:pointer;transition:border-color .15s,background .15s}
#lp .lp-tile:hover{border-color:#22C7D6;background:rgba(255,255,255,.1)}
.lp-tt{display:block;font-family:LpSerif,Georgia,"Times New Roman",serif;font-weight:600;font-size:1.2rem;line-height:1.25}
.lp-td{display:block;font-size:.92rem;line-height:1.5;color:rgba(255,255,255,.8)}
.lp-go{margin-top:auto;padding-top:6px;font-weight:600;font-size:.9rem;color:#22C7D6}
#lp .lp-pl{display:flex;flex-direction:column;align-items:flex-start;gap:6px;text-align:left;width:100%;height:100%;min-height:150px;padding:22px 22px 20px;border-radius:16px;border:0;background:#230E47;color:#fff;font:inherit;cursor:pointer;transition:background .15s}
#lp .lp-pl:hover{background:#38196E}
.lp-pl svg{width:28px;height:28px;color:#22C7D6;display:block}
.lp-pt{display:block;margin:8px 0 0;font-family:LpSerif,Georgia,"Times New Roman",serif;font-weight:600;font-size:1.45rem;line-height:1.2}
.lp-pd{display:block;font-size:.95rem;color:rgba(255,255,255,.82)}

/* how it works */
.lp-steps{list-style:none;counter-reset:lps;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:28px}
.lp-steps li{position:relative;padding-top:68px;counter-increment:lps}
.lp-steps li:before{content:counter(lps);position:absolute;top:0;left:0;width:50px;height:50px;border-radius:50%;background:#22C7D6;color:#230E47;font-family:LpSerif,Georgia,"Times New Roman",serif;font-weight:600;font-size:1.45rem;line-height:50px;text-align:center}
.lp-steps li:after{content:"";position:absolute;top:24px;left:64px;right:-14px;height:2px;background:repeating-linear-gradient(90deg,#C8BBDE 0 7px,transparent 7px 14px)}
.lp-steps li:last-child:after{display:none}
.lp-steps h3{margin:0 0 6px;font-family:LpSerif,Georgia,"Times New Roman",serif;font-weight:600;font-size:1.2rem;line-height:1.25;color:#230E47}
.lp-steps p{margin:0;font-size:.98rem;color:#695886}

/* forms */
.lp-more{display:flex;gap:18px 28px;align-items:center;justify-content:space-between;flex-wrap:wrap}.lp-more p{margin:0;max-width:62ch;color:#695886}
.lp-panel{background:#fff;color:#3A2A57;border-radius:18px;padding:clamp(20px,3.4vw,36px);border:1px solid #E0D9ED}
.lp-navy .lp-panel{border:0}
.lp-panel h3{margin:0 0 4px;font-family:LpSerif,Georgia,"Times New Roman",serif;font-weight:600;font-size:1.35rem;color:#230E47}
.lp-sub{margin:0 0 20px;color:#695886;font-size:.96rem}
.lp-f{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 18px}
.lp-f .full{grid-column:1/-1}
.lp-fld{min-width:0}
#lp .lp-fld>label:not(.lp-agree),#lp .lp-lbl{display:block;font-size:.9rem;font-weight:600;color:#230E47;margin:0 0 6px}
.lp-opt{font-weight:400;color:#695886}
#lp .lp-fld input[type=text],#lp .lp-fld input[type=tel],#lp .lp-fld input[type=email],#lp .lp-fld select,#lp .lp-fld textarea{display:block;width:100%;min-height:48px;margin:0;padding:11px 13px;font-size:16px;line-height:1.35;color:#221638;background:#fff;border:1.5px solid #BFB0D8;border-radius:10px}
#lp .lp-fld textarea{min-height:104px;resize:vertical}
#lp .lp-fld select{appearance:auto}
#lp .lp-fld input:focus,#lp .lp-fld select:focus,#lp .lp-fld textarea:focus{outline:3px solid rgba(114,56,215,.4);outline-offset:0;border-color:#7238D7}
#lp .lp-fld [aria-invalid=true]{border-color:#C62828;background:#FFF6F6}
.lp-chips{display:flex;flex-wrap:wrap;gap:8px}
.lp-chip{position:relative;display:inline-block}
#lp .lp-chip input{position:absolute;opacity:0;inset:0;width:100%;height:100%;margin:0;cursor:pointer}
.lp-chip span{display:inline-block;padding:9px 15px;border-radius:999px;border:1.5px solid #BFB0D8;color:#3A2A57;font-size:.94rem;background:#fff;line-height:1.3}
.lp-chip input:checked+span{background:#230E47;border-color:#230E47;color:#fff}
.lp-chips.ck .lp-chip input:checked+span:before{content:"✓ "}
#lp .lp-chip input:focus-visible+span{outline:3px solid #7238D7;outline-offset:2px}
.lp-roles{display:grid;gap:10px}
.lp-role{position:relative;display:block}
#lp .lp-role input{position:absolute;opacity:0;inset:0;width:100%;height:100%;margin:0;cursor:pointer;z-index:1}
.lp-role .b{display:block;position:relative;padding:14px 16px 14px 50px;border:2px solid #E0D9ED;border-radius:12px;background:#fff}
.lp-role .b:before{content:"";position:absolute;left:16px;top:18px;width:20px;height:20px;border-radius:50%;border:2px solid #A591C8;background:#fff}
.lp-role input:checked+.b{border-color:#230E47;background:#F7F4FC}
.lp-role input:checked+.b:before{border-color:#230E47;background:radial-gradient(circle,#230E47 0 4px,#fff 5px)}
#lp .lp-role input:focus-visible+.b{outline:3px solid #7238D7;outline-offset:2px}
.lp-role b{display:block;color:#230E47;font-size:1.02rem}
.lp-role small{display:block;color:#695886;font-size:.9rem;margin-top:2px;line-height:1.45}
#lp .lp-agree{display:flex;gap:12px;align-items:flex-start;font-size:.93rem;font-weight:400;color:#3A2A57;margin:0;line-height:1.5}
#lp .lp-agree input{width:22px;height:22px;margin:2px 0 0;flex:none;accent-color:#230E47}
.lp-agree a{color:#230E47;text-decoration:underline}
.lp-err{margin:14px 0 0;color:#B71C1C;font-weight:600;font-size:.96rem;min-height:1.4em}
.lp-err a{text-decoration:underline}
.lp-hp{position:absolute!important;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden}
.lp-sendrow{display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin-top:6px}
.lp-fine{font-size:.86rem;color:#695886;margin:0}
.lp-ty{text-align:left;outline:0}
.lp-ty h3{font-size:1.6rem;margin:12px 0 8px}
.lp-ty p{margin:0 0 10px;font-size:1.02rem}
.lp-tick{width:56px;height:56px;border-radius:50%;background:#22C7D6;color:#230E47;display:grid;place-items:center}
.lp-tick svg{width:30px;height:30px}
.lp-code{padding:12px 14px;background:#F7F4FC;border-radius:10px;display:inline-block}
.lp-code b{font-family:LpSerif,Georgia,serif;font-size:1.2rem;color:#230E47}

/* enquiry section */
.lp-enq{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr);gap:clamp(28px,5vw,64px);align-items:start}
.lp-enq>div:first-child{position:sticky;top:96px}
.lp-direct{margin-top:26px;display:grid;gap:12px;justify-items:start}
.lp-direct p{margin:0;color:rgba(255,255,255,.86);font-size:1rem}
.lp-direct a.lp-link{color:#22C7D6;text-decoration:underline;font-weight:600}
.lp-workgrid{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:clamp(22px,4vw,44px);align-items:start}

/* FAQ */
.lp-faqwrap{display:grid;grid-template-columns:minmax(0,.7fr) minmax(0,1.3fr);gap:clamp(28px,5vw,64px);align-items:start}
.lp-faq details{border-top:1px solid #E0D9ED}
.lp-faq details:last-child{border-bottom:1px solid #E0D9ED}
.lp-faq summary{cursor:pointer;list-style:none;padding:18px 44px 18px 0;font-family:LpSerif,Georgia,"Times New Roman",serif;font-weight:600;font-size:1.12rem;line-height:1.35;color:#230E47;position:relative}
.lp-faq summary::-webkit-details-marker{display:none}
.lp-faq summary:after{content:"";position:absolute;right:8px;top:50%;width:10px;height:10px;border-right:2.5px solid #230E47;border-bottom:2.5px solid #230E47;transform:translateY(-70%) rotate(45deg);transition:transform .2s}
.lp-faq details[open] summary:after{transform:translateY(-25%) rotate(-135deg)}
.lp-faq .lp-ans{padding:0 0 20px;color:#695886;max-width:68ch;font-size:1rem}
.lp-faq .lp-ans p{margin:0 0 10px}
.lp-faq a{color:#230E47;text-decoration:underline}

/* footer */
.lp-foot{background:#1A0A36;padding:44px clamp(18px,5vw,56px) 26px}
.lp-fg{display:grid;grid-template-columns:1.3fr 1fr 1fr 1fr 1fr;gap:28px;max-width:1160px;margin:0 auto}
.lp-foot h3{margin:0 0 12px;font-size:.92rem;letter-spacing:.06em;color:#22C7D6;font-weight:700}
.lp-foot a{color:#fff;text-decoration:none;opacity:.92}.lp-foot a:hover{color:#22C7D6;opacity:1}
.lp-foot p{margin:0 0 9px;font-size:.98rem;opacity:.92}
.lp-fb{max-width:1160px;margin:28px auto 0;padding-top:16px;border-top:1px solid rgba(255,255,255,.14);font-size:.88rem;opacity:.85;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px}

/* floating WhatsApp button */
.lp-fab{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));z-index:25;display:inline-flex;align-items:center;justify-content:center;gap:9px;min-height:56px;min-width:56px;padding:0 20px 0 16px;border-radius:999px;background:#0F7A3F;color:#fff;font-weight:700;font-size:15px;text-decoration:none;box-shadow:0 6px 20px rgba(0,0,0,.4);transition:opacity .2s,transform .2s}
.lp-fab svg{width:28px;height:28px;flex:none}
.lp-fab.lp-off{opacity:0;pointer-events:none;transform:translateY(10px)}

/* documents (privacy / terms) */
.lp-ov{position:fixed;inset:0;z-index:100;background:rgba(16,6,34,.72);display:flex;align-items:center;justify-content:center;padding:14px}
.lp-pn{position:relative;background:#fff;color:#251B35;border-radius:14px;max-width:720px;width:100%;max-height:86vh;overflow:auto;padding:26px 24px 22px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;line-height:1.55}
.lp-pn h2{margin:0 0 6px;font-size:1.4rem;color:#230E47;padding-right:36px}.lp-pn h4{margin:16px 0 4px;color:#230E47}.lp-pn p,.lp-pn li{font-size:.96rem;margin:0 0 8px}.lp-pn ul{margin:0 0 8px;padding-left:20px}
.lp-pn small{color:#667;display:block;margin-bottom:8px}.lp-pn a{color:#5814CC}
.lp-x{position:absolute;right:12px;top:10px;width:36px;height:36px;border-radius:50%;border:0;background:#ECE8F4;color:#230E47;font-size:22px;line-height:1;cursor:pointer;padding:0}

/* ---- tablets and phones ---- */
@media(max-width:1000px){
 .lp-grid4{grid-template-columns:repeat(2,minmax(0,1fr))}
 .lp-svc{grid-template-columns:repeat(2,minmax(0,1fr))}
 .lp-two,.lp-enq,.lp-workgrid,.lp-faqwrap{grid-template-columns:minmax(0,1fr)}
 .lp-enq>div:first-child{position:static}
 .lp-steps{grid-template-columns:minmax(0,1fr);gap:0}
 .lp-steps li{padding:2px 0 34px 74px;min-height:76px}
 .lp-steps li:after{top:56px;bottom:6px;left:24px;right:auto;width:2px;height:auto;background:repeating-linear-gradient(180deg,#C8BBDE 0 7px,transparent 7px 14px)}
 .lp-fg{grid-template-columns:1fr 1fr}
}
@media(max-width:700px){
 .lp-stats{grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 16px}
 .lp-shade{background:linear-gradient(180deg,rgba(35,14,71,.7) 0%,rgba(35,14,71,.56) 100%)}
 .lp-fab{padding:0;width:56px}.lp-fab span{display:none}
 .lp-f{grid-template-columns:minmax(0,1fr)}
}
@media(max-width:599px){
 .lp-bar{gap:8px}
 .lp-links{gap:12px}
 .lp-links a,.lp-ddb{font-size:14px}
 .lp-logo{height:26px}
 .lp-act{gap:6px}
}
/* Update 27: with the "Colleges" link the one-row header did not fit a phone (Login was cut off). On a small phone the header has two rows:
   the logo and Login on the first, Notes / Colleges / Predictors on the second. The Predictors menu opens as a full-width panel under the header. */
@media(max-width:479px){
 .lp-bar{flex-wrap:wrap;gap:2px 8px;padding-top:7px;padding-bottom:3px}
 .lp-brand{order:1}
 .lp-act{order:2;margin-left:auto}
 .lp-links{order:3;flex:0 0 100%;margin-left:0;justify-content:flex-start;gap:6px;border-top:1px solid rgba(255,255,255,.1)}
 .lp-links a,.lp-ddb{font-size:15px;padding:9px 10px}
 .lp-dd{position:static}
 .lp-ddm{left:12px;right:12px;min-width:0;top:100%}
 .lp-sec{scroll-margin-top:100px}
}
@media(max-width:380px){
 .lp-logo{height:22px}
 .lp-links{gap:8px}
 .lp-links a,.lp-ddb{font-size:13px}
 #lp .lp-btn.sm{padding:8px 12px;font-size:13px}
}
@media(max-width:560px){
 .lp-svc{grid-template-columns:minmax(0,1fr)}
 .lp-grid4,.lp-grid2{grid-template-columns:minmax(0,1fr)}
 #lp .lp-tile{min-height:0}
 #lp .lp-pl{min-height:0;padding:16px 18px;gap:2px}
 .lp-pt{margin-top:4px;font-size:1.3rem}
 .lp-grid2{gap:12px}
 .lp-fg{grid-template-columns:minmax(0,1fr)}
 .lp-hero{min-height:clamp(480px,78vh,720px);min-height:clamp(480px,78svh,720px)}
 .lp-hero-in{padding-top:36px;padding-bottom:44px}
 .lp-cta{flex-direction:column;align-items:stretch;max-width:340px}
}
@media(max-width:380px){.lp-logo{height:25px}}
`;document.head.appendChild(s)})();

const LPT='Dr Guide | Admissions & Career Guidance by Dr. Anjoom';
const LPWANO='918281752595';
const LPS={obs:null,vis:null,key:null,opener:null,menuKey:null,menuOut:null,io:null,src:''};
const lpE=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lpWa=t=>'https://wa.me/'+LPWANO+(t?'?text='+encodeURIComponent(t):'');
function lpStop(){if(LPS.obs){LPS.obs.disconnect();LPS.obs=null}if(LPS.io){LPS.io.disconnect();LPS.io=null}if(LPS.vis){document.removeEventListener('visibilitychange',LPS.vis);LPS.vis=null}lpMenu(false);lpDd(false);lpDocClose();document.body.classList.remove('lp-on');document.title='Dr Guide'}

/* ---- small line icons (24 x 24) and the WhatsApp mark ---- */
const LPIC={
 compass:'<circle cx="12" cy="12" r="9"/><path d="M15.6 8.4l-2.1 5.1-5.1 2.1 2.1-5.1z"/>',
 cap:'<path d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M6.5 11.9v4.1c0 1.4 2.4 2.9 5.5 2.9s5.5-1.5 5.5-2.9v-4.1"/><path d="M21.5 9.5v5.2"/>',
 bus:'<rect x="4" y="3.5" width="16" height="14" rx="2.5"/><path d="M4 11.2h16"/><path d="M8 17.5v2.3M16 17.5v2.3"/><circle cx="8" cy="14.4" r=".5"/><circle cx="16" cy="14.4" r=".5"/>',
 globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.6 2.4 4 5.5 4 9s-1.4 6.6-4 9c-2.6-2.4-4-5.5-4-9s1.4-6.6 4-9z"/>',
 medal:'<circle cx="12" cy="9" r="5.5"/><path d="M8.6 13.6L7 21l5-2.7 5 2.7-1.6-7.4"/>',
 bank:'<path d="M3 9.2L12 4l9 5.2z"/><path d="M6 12v5.5M10 12v5.5M14 12v5.5M18 12v5.5"/><path d="M3.5 20.5h17"/>',
 case:'<rect x="3" y="7.5" width="18" height="12.5" rx="2"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5"/><path d="M3 13h18"/>',
 board:'<rect x="5" y="4.5" width="14" height="16.5" rx="2"/><path d="M9 4.5v-.7a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v.7"/><path d="M8.8 13.2l2.2 2.2 4.3-4.5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/>',
 plus:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
 pin:'<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
 menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
 x:'<path d="M6 6l12 12M18 6L6 18"/>',
 check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 plane:'<path d="M21 3L10 14"/><path d="M21 3l-6.5 18-4-8-8-4z"/>',
 book:'<path d="M12 6.5C10.5 5 8 4.5 4 4.5v14c4 0 6.5.5 8 2 1.5-1.5 4-2 8-2v-14c-4 0-6.5.5-8 2z"/><path d="M12 6.5v14"/>',
 phone:'<path d="M5 4.5h3.5L10 9l-2 1.5a11 11 0 0 0 5.5 5.5L15 14l4.5 1.5V19a1.5 1.5 0 0 1-1.5 1.5C10.5 20.5 3.5 13.5 3.5 6A1.5 1.5 0 0 1 5 4.5z"/>',
 app:'<rect x="7" y="2.5" width="10" height="19" rx="2.2"/><path d="M10.5 18.5h3"/>',
 tag:'<path d="M3.5 12.5V4.5h8l9 9-8 8z"/><circle cx="8" cy="9" r="1.3"/>',
 wallet:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18"/><path d="M16 14.5h2"/>',
 heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
 shield:'<path d="M12 3l7.5 3v5.5c0 4.5-3 7.7-7.5 9.5-4.5-1.8-7.5-5-7.5-9.5V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>'
};
const LPWA='<path fill-rule="evenodd" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm0 1.8a8.12 8.12 0 0 1 0 16.24c-1.5 0-2.97-.4-4.25-1.16l-.3-.18-3.12.82.83-3.04-.2-.31a8.1 8.1 0 0 1 7.04-12.37z"/><path d="M8.6 7.3c.25-.35.7-.45 1.05-.1l.9 1.1c.25.3.25.75 0 1.05l-.5.6a7.2 7.2 0 0 0 3.05 3l.65-.5c.3-.25.75-.25 1.05 0l1.15.85c.4.3.4.85.05 1.2-.8.85-1.95 1.1-3 .8-3.3-.95-5.55-3.2-6.2-6.4-.15-.95.1-1.85.8-2.6z"/>';
const lpI=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${LPIC[n]||''}</svg>`;
const lpWaI=()=>`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">${LPWA}</svg>`;

/* ---- one ribbon = a smooth band across the picture; the same shape drawn with a few different phases so it can flow between them ---- */
function lpRib(y,amp,th,ph,k){const N=8,x0=-120,dx=1840/N,top=[],bot=[];
 for(let i=0;i<=N;i++){const x=x0+i*dx,yt=y+amp*Math.sin(i*k+ph),t=th*(0.65+0.35*Math.sin(i*k*0.7+ph*1.3+1));top.push([x,yt]);bot.push([x,yt+t])}
 const bez=p=>{let d='';for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],c=p[i+1],e=p[i+2]||c;
  d+=`C${(b[0]+(c[0]-a[0])/6).toFixed(1)} ${(b[1]+(c[1]-a[1])/6).toFixed(1)} ${(c[0]-(e[0]-b[0])/6).toFixed(1)} ${(c[1]-(e[1]-b[1])/6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`}return d};
 const rb=bot.slice().reverse();return `M${top[0][0].toFixed(1)} ${top[0][1].toFixed(1)}${bez(top)}L${rb[0][0].toFixed(1)} ${rb[0][1].toFixed(1)}${bez(rb)}Z`}
function lpRibbon(y,amp,th,ph,k,fill,op,dur,extra){const d=[0,2.1,4.2].map(o=>lpRib(y,amp,th,ph+o,k));
 return `<path d="${d[0]}" fill="${fill}" fill-opacity="${op}"${extra||''}><animate attributeName="d" dur="${dur}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.33;.66;1" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1" values="${d[0]};${d[1]};${d[2]};${d[0]}"/></path>`}
function lpSvg(){return `<svg class="lp-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>
<linearGradient id="lgy" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#FFB800"/><stop offset=".55" stop-color="#22C7D6"/><stop offset="1" stop-color="#3FD0E0"/></linearGradient>
<linearGradient id="lgw" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient>
<linearGradient id="lgb" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#7238D7"/><stop offset="1" stop-color="#441C89"/></linearGradient>
<linearGradient id="lgl" x1="0" x2="1" y1="1" y2="0"><stop offset="0" stop-color="#8044E7"/><stop offset="1" stop-color="#BA95F9"/></linearGradient></defs>
<g class="lp-g lp-g3">${lpRibbon(400,150,190,0.4,0.72,'url(#lgb)',.62,44)}${lpRibbon(250,120,130,2.0,1.0,'url(#lgl)',.42,36)}</g>
<g class="lp-g lp-g2">${lpRibbon(560,130,70,1.2,0.82,'url(#lgw)',.34,38)}${lpRibbon(300,100,12,3.3,0.9,'#fff',.4,40)}</g>
<g class="lp-g lp-g1">${lpRibbon(640,115,100,0.1,0.92,'url(#lgy)',.92,30)}${lpRibbon(735,95,16,1.7,1.1,'#22C7D6',.75,27)}</g></svg>`}

/* ---- Privacy Policy and Terms (shown in a window; a lawyer should read them before you rely on them) ---- */
const LPD={
privacy:{t:'Privacy Policy',h:`<small>Dr Guide · Malappuram, Kerala</small>
<h4>1. What this covers</h4><p>This policy explains what information Dr Guide collects through this website and app, how we use it and who can see it.</p>
<h4>2. Information we collect</h4><ul><li>Website visitors: when you send an enquiry or a “Work with us” form, we keep your name, phone number, email (if you give it), place, qualification, the course, college, location and fees you ask about, and your message. We also keep a scrambled (hashed) form of your device address, only to stop spam.</li><li>Students: name, phone, email, date of birth, address, parents' names, college / course / admission details, document status, fee and payment records.</li><li>Agents and dealers: name, phone, email, place, commission records and, for agents, bank details given for commission payment.</li></ul>
<h4>3. How we use it</h4><p>To reply to your enquiry, arrange admissions, record fees and payments, give counselling and support, share study notes, and contact you about education guidance or about working with us. We do not sell your information.</p>
<h4>4. Who can see it</h4><p>Access depends on the role. A student sees only his or her own records. Agents and dealers see only the students they handled. The Admin and the CEO of Dr Guide can see all records, including website enquiries. We share with a college only what is needed for your admission. Our hosting and database providers store the data for us.</p>
<h4>5. Security</h4><p>The app uses an encrypted connection and role-based access control. Please keep your password private and log out on shared devices.</p>
<h4>6. Your choices</h4><p>You can ask us to correct or delete your information, or to stop contacting you, by writing to <a href="mailto:drguide.info@gmail.com">drguide.info@gmail.com</a>. We keep records for as long as needed for admissions, accounts and legal reasons.</p>
<h4>7. Changes</h4><p>We may update this policy. The latest version is always on this page.</p>`},
terms:{t:'Terms and Conditions',h:`<small>Dr Guide · Malappuram, Kerala</small>
<h4>1. The service</h4><p>This website and portal are for visitors, students, agents, dealers and staff of Dr Guide to send enquiries, view admission, fee and payment records and to contact us. Dr Guide gives guidance and support; admission and placement depend on the rules and availability of each college and are not guaranteed.</p>
<h4>2. Our services</h4><p>Our services include career and course counselling, entrance exam guidance, college guidance, campus visits, admission support, education loan support up to the bank application, scholarship assistance, the student app and study notes. Some services are available only in some colleges or courses. Admission, scholarships and fee concessions are not guaranteed. Our team explains the details before you decide.</p>
<h4>3. Enquiries and applications</h4><p>Give correct details when you send an enquiry or a “Work with us” form. We use them to contact you. Sending a form does not guarantee admission, a seat or a place in the Dr Guide team.</p>
<h4>4. Your account</h4><p>Login details are given by Dr Guide. Keep them private. You are responsible for what is done with your account. Tell us at once if it is lost or misused. We may stop an account that is misused.</p>
<h4>5. Records and payments</h4><p>Records in the portal are kept by Dr Guide. If you find a mistake, tell us. Pay only to the accounts shown in the Dr Guide section of the portal or to the college, and keep every receipt. If a portal record and an official receipt differ, the official receipt and the college's own records will be checked.</p>
<h4>6. Proper use</h4><p>Do not try to see other people's information, do not misuse the website forms, and do not share study notes publicly or sell them.</p>
<h4>7. Limits</h4><p>The service is provided as it is. To the extent the law allows, Dr Guide is not responsible for interruptions or for losses caused by information you gave incorrectly.</p>
<h4>8. Changes and contact</h4><p>We may update these terms. These terms are governed by the laws of India. Questions: <a href="mailto:drguide.info@gmail.com">drguide.info@gmail.com</a>.</p>`}};
function lpDoc(k,ev){if(ev)ev.preventDefault();lpMenu(false);lpDocClose();const d=LPD[k];if(!d)return;const o=document.createElement('div');o.id='lpdoc';o.className='lp-ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','lpdt');
 o.innerHTML=`<div class="lp-pn"><button class="lp-x" aria-label="Close" onclick="lpDocClose()">×</button><h2 id="lpdt">${d.t}</h2>${d.h}</div>`;o.addEventListener('click',e=>{if(e.target===o)lpDocClose()});
 LPS.opener=document.activeElement;document.body.appendChild(o);document.body.style.overflow='hidden';o.querySelector('.lp-x').focus();LPS.key=e=>{if(e.key=='Escape')lpDocClose()};document.addEventListener('keydown',LPS.key)}
function lpDocClose(){const o=document.getElementById('lpdoc');if(o)o.remove();document.body.style.overflow='';if(LPS.key){document.removeEventListener('keydown',LPS.key);LPS.key=null}if(LPS.opener&&LPS.opener.focus&&document.contains(LPS.opener))LPS.opener.focus();LPS.opener=null}

/* ---- menu (phones and tablets) and scrolling ---- */
function lpMenu(o){const t=document.querySelector('.lp-top'),b=t&&t.querySelector('.lp-burger'),open=t?(o===undefined?!t.classList.contains('lp-open'):!!o):false;
 if(t){t.classList.toggle('lp-open',open);if(b){b.setAttribute('aria-expanded',open?'true':'false');b.setAttribute('aria-label',open?'Close menu':'Open menu');b.innerHTML=lpI(open?'x':'menu')}}
 if(LPS.menuKey){document.removeEventListener('keydown',LPS.menuKey);LPS.menuKey=null}
 if(LPS.menuOut){document.removeEventListener('click',LPS.menuOut);LPS.menuOut=null}
 if(open){LPS.menuKey=e=>{if(e.key=='Escape'){lpMenu(false);if(b)b.focus()}};document.addEventListener('keydown',LPS.menuKey);
  setTimeout(()=>{if(!t.classList.contains('lp-open'))return;LPS.menuOut=e=>{if(!t.contains(e.target))lpMenu(false)};document.addEventListener('click',LPS.menuOut)},0)}}
function lpDd(o){const d=document.querySelector('.lp-dd'),b=d&&d.querySelector('.lp-ddb'),m=d&&d.querySelector('.lp-ddm'),open=d?(o===undefined?m.hidden:!!o):false;
 if(d){m.hidden=!open;d.classList.toggle('lp-open',open);b.setAttribute('aria-expanded',open?'true':'false')}
 
 if(LPS.ddKey){document.removeEventListener('keydown',LPS.ddKey);LPS.ddKey=null}
 if(LPS.ddOut){document.removeEventListener('click',LPS.ddOut);LPS.ddOut=null}
 if(open){LPS.ddKey=e=>{if(e.key=='Escape'){lpDd(false);if(b)b.focus()}};document.addEventListener('keydown',LPS.ddKey);
  setTimeout(()=>{if(m.hidden)return;LPS.ddOut=e=>{if(!d.contains(e.target))lpDd(false)};document.addEventListener('click',LPS.ddOut)},0)}}
function lpGo(id,ev){if(ev)ev.preventDefault();lpMenu(false);const e=document.getElementById('lp-'+id);if(!e)return;if(id=='work')lwOpen();   /* the footer link and the address #work open the form at once */
 e.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
 const h=e.querySelector('h2')||e;if(h){if(!h.hasAttribute('tabindex'))h.setAttribute('tabindex','-1');try{h.focus({preventScroll:true})}catch(x){}}}
function toLogin(){history.pushState(null,'','#login');login()}
function toNotes(e){if(e&&e.preventDefault)e.preventDefault();history.pushState(null,'','#notes');login()}
function toHome(){history.pushState(null,'',location.pathname+location.search);showLanding()}

/* ---- what the page says (kept here so it is easy to change) ---- */
const LPSV=[
 ['compass','Career and course counselling','Talk to a counsellor about the right course for your marks, interests and goals.'],
 ['book','Entrance exam guidance','How to apply, how to prepare and how to attend entrance processes.'],
 ['cap','Honest college guidance','The good and the not so good of each college, so you can choose with open eyes.'],
 ['bus','Campus visits','Visit colleges before you decide, arranged and guided by our team.'],
 ['shield','Admission support','We help with applications, documents and admission formalities. Fees are paid directly to the college.'],
 ['bank','Education loan support','Help to understand the loan and to get the papers ready, up to the bank application.'],
 ['medal','Scholarship assistance','Scholarships based on student eligibility, with help applying.'],
 ['app','Student app','Fees, documents, payments and notes in one place after you join.'],
 ['board','Study notes','Free notes for students, available with a student login.'],
 ['case','Support after admission','We stay in touch after your seat is confirmed.'],
 ['plus','And more','Ask us what else we can do for you.']
];
const LPC=[
 ['Medical & Allied Health','MBBS, BDS, BAMS, Nursing, Pharmacy, Physiotherapy, Lab Technology'],
 ['Engineering & Technology','B.Tech and B.E. in Civil, Mechanical, Electrical, Electronics, Computer Science and more'],
 ['Management & Commerce','BBA, B.Com, BBM, MBA, PGDM'],
 ['Aviation & Hospitality','Aviation, Hotel Management, Cabin Crew, Airport Management'],
 ['Computer & IT','BCA, MCA, B.Sc Computer Science, Data Science, Cyber Security'],
 ['Law, Arts & Media','LLB, BA LLB, Journalism, Mass Communication, Design, Animation'],
 ['Agriculture & Veterinary','B.Sc Agriculture, Veterinary Science, Dairy, Fisheries, Forestry'],
 ['Study Abroad','Courses in other countries. Tell us what you want to study and where.']
];
const LPP=[
 ['Kerala','Ask about colleges and courses in Kerala.'],
 ['Bangalore & Karnataka','Ask about colleges and courses in Bangalore and Karnataka.'],
 ['Other states in India','Tell us which state you prefer.'],
 ['Abroad','Tell us which country and course you prefer.']
];
const LPSTEP=[
 ['Send your enquiry','Fill in the form or message us on WhatsApp. Tell us what you want to know.'],
 ['Talk to our counsellor','Our team contacts you to understand your marks, interests and budget.'],
 ['Choose your course and college','Compare the options. You can visit the campus before you decide.'],
 ['Complete your admission','We help you with applications, documents and admission formalities.']
];
const LPFAQ=[
 ['Who will counsel me?','Dr. Anjoom Ahammed Ponneth and the Dr Guide team. Send an enquiry or message us on WhatsApp and we will contact you.'],
 ['Can you guarantee me a seat?','No one can promise a seat. Admission depends on the rules of each college, your marks and the seats available. We give honest advice and help you at every step.'],
 ['Which courses, colleges and places can I ask about?','Any of them. Write the course, college or place you are thinking about in the enquiry form, and our team will contact you.'],
 ['Can I ask about fees?','Yes. Fees are different for each college and course, so please send your enquiry and our team will tell you the details for the course you want.'],
 ['Do you help with admissions outside India?','Yes. Tell us the course and the country you prefer.'],
 ['Do you help with scholarships and education loans?','Yes, we assist with both. Scholarships are based on student eligibility. Loan approval depends on the bank.'],
 ['How soon will you contact me?','Our team contacts you after you send the form. If you want a quick reply, message us on <a href="'+lpWa('Hello Dr Guide')+'" target="_blank" rel="noopener noreferrer">WhatsApp</a>.'],
 ['I already study with Dr Guide. How do I log in?','Use the Login button at the top right of this page, with the login email and password given by Dr Guide.']
];
const LPHASH={'#about':'about','#services':'services','#courses':'courses','#places':'places','#how':'how','#work':'work','#faq':'faq','#enquire':'enquire','#contact':'contact'};

/* ---- the page ---- */
/* Meta Pixel events (px.js decides whether anything is sent; it never receives a name, phone or email) */
function pxe(){}
const lpA=(id,t)=>`<a href="#${id}" onclick="lpGo('${id}',event)">${t}</a>`;

const lpTop=()=>`<header class="dg-top"><div class="dg-bar"><a class="dg-brand" href="#" onclick="event.preventDefault();window.scrollTo(0,0)" aria-label="Dr Guide, back to the top"><img src="logo-dark.svg" alt="Dr Guide" width="150" height="52"></a>
<nav class="dg-nav" aria-label="Main">${lpA('about','About')}${lpA('services','Services')}${lpA('how','Process')}${lpA('faq','FAQ')}${lpA('enquire','Contact')}<a href="#notes" onclick="toNotes(event)">Notes</a></nav>
<div class="dg-act"><a class="dg-btn dg-sm" href="#enquire" onclick="lpGo('enquire',event)">Enquire</a><button type="button" class="dg-btn dg-sm dg-ol" onclick="toLogin()">Login</button></div></div></header>`;
const lpHero=()=>`<section class="dg-hero" aria-labelledby="lp-h1"><div class="dg-glow g1"></div><div class="dg-glow g2"></div><div class="dg-fl3d" aria-hidden="true"><b class="b1"></b><b class="b2"></b><b class="b3"></b><b class="b4"></b><b class="b5"></b><i class="sc"></i></div><div class="dg-wrap dg-herogrid"><div class="dg-herotxt"><span class="dg-badge"><i></i>Dr Guide · Malappuram</span>
<h1 id="lp-h1" class="dg-h1">Admissions &amp; Career Guidance by <em>Dr. Anjoom</em></h1>
<p class="dg-lead">Honest advice on courses and colleges, and complete support from your first question to your joining day. Personally led by Dr. Anjoom Ponneth.</p>
<div class="dg-cta"><a class="dg-btn dg-aq" href="#enquire" onclick="lpGo('enquire',event)">Book a counselling call</a><a class="dg-btn dg-gl" href="${lpWa('Hello Dr Guide, I would like to know more about courses and admissions.')}" target="_blank" rel="noopener noreferrer">${lpWaI()}WhatsApp us</a></div>
<ul class="dg-pts"><li>${lpI('check')}Honest college advice</li><li>${lpI('check')}Admission to joining support</li><li>${lpI('check')}Scholarship &amp; loan help</li></ul></div>
<aside class="dg-doc" aria-label="Founder"><span class="dg-fl f1">${lpI('shield')}Honest guidance</span><span class="dg-fl f2">${lpI('cap')}Right college, right course</span><div class="dg-ring"><div class="dg-av">Dr</div></div><b>Dr. Anjoom Ponneth</b><span class="dg-role">Founder, Dr Guide</span><small>In front of Malappuram Bus Stand</small></aside></div></section>`;
const lpStats=()=>`<section class="dg-trust"><div class="dg-wrap"><div class="dg-trustgrid"><div><span>${lpI('heart')}</span><b>Dr. Anjoom Ponneth</b><small>Personal guidance from a doctor, not a call-centre</small></div><div><span>${lpI('shield')}</span><b>Honest guidance</b><small>The good and the not so good of every college</small></div><div><span>${lpI('check')}</span><b>Start to joining</b><small>Counselling, documents and admission in one place</small></div></div></div></section>`;
const lpAbout=()=>`<section class="dg-sec" id="lp-about" aria-labelledby="lp-about-h"><div class="dg-wrap dg-split"><div><p class="dg-eyebrow">About us</p><h2 id="lp-about-h" class="dg-h2">A counselling office students can trust</h2></div>
<div class="dg-prose"><p>Dr Guide is the admissions and career guidance office of Dr. Anjoom Ahammed Ponneth in Malappuram. We sit with students and parents, understand marks, interests and budget, and then recommend a course and a college that truly fit.</p><p>After that we stay with you through applications, documents and admission formalities, so no family has to go through the process alone.</p></div></div></section>`;
const lpServices=()=>`<section class="dg-sec dg-tint" id="lp-services" aria-labelledby="lp-svc-h"><div class="dg-wrap"><div class="dg-head"><p class="dg-eyebrow">What we do</p><h2 id="lp-svc-h" class="dg-h2">Everything between “what should I study?” and “I got in”</h2></div><div class="dg-bento">${LPSV.map((s,i)=>`<article class="dg-card${i==0?' dg-big':''}"><span class="dg-ic">${lpI(s[0])}</span><h3>${s[1]}</h3><p>${s[2]}</p></article>`).join('')}</div><p class="dg-note">Ask our team about the details of each service. Terms and conditions apply.</p></div></section>`;
const lpCourses=()=>`<section class="dg-sec" id="lp-courses" aria-labelledby="lp-crs-h"><div class="dg-wrap"><div class="dg-head"><p class="dg-eyebrow">Courses</p><h2 id="lp-crs-h" class="dg-h2">Tap an area to ask about it</h2><p class="dg-sub">You can ask about any course, college, place or fee, even if it is not listed here.</p></div><div class="dg-pills">${LPC.map((c,i)=>`<button type="button" class="dg-pill" onclick="lpPick('c',${i})"><b>${lpE(c[0])}</b><small>${lpE(c[1])}</small></button>`).join('')}</div></div></section>`;
const lpPlaces=()=>`<section class="dg-sec dg-tint" id="lp-places" aria-labelledby="lp-pl-h"><div class="dg-wrap"><div class="dg-head"><p class="dg-eyebrow">Where</p><h2 id="lp-pl-h" class="dg-h2">Where do you want to study?</h2></div><div class="dg-places">${LPP.map((c,i)=>`<button type="button" class="dg-place" onclick="lpPick('p',${i})">${lpI('pin')}<b>${lpE(c[0])}</b><small>${lpE(c[1])}</small></button>`).join('')}</div></div></section>`;
const lpHow=()=>`<section class="dg-sec" id="lp-how" aria-labelledby="lp-how-h"><div class="dg-wrap"><div class="dg-head"><p class="dg-eyebrow">Our process</p><h2 id="lp-how-h" class="dg-h2">Four steps from first question to admission</h2></div><ol class="dg-steps">${LPSTEP.map((s,i)=>`<li><span class="dg-n">${i+1}</span><h3>${s[0]}</h3><p>${s[1]}</p></li>`).join('')}</ol></div></section>`;
const lpNotes=()=>`<section class="dg-band" id="lp-notes" aria-labelledby="lp-notes-h"><div class="dg-wrap dg-bandin"><div><h2 id="lp-notes-h">Study notes for Plus One and Plus Two</h2><p>Science, Commerce and Humanities notes. Make an account with your class and stream. Our team checks each request, then your login opens.</p></div><a class="dg-btn dg-wh" href="#notes" onclick="toNotes(event)">Get notes</a></div></section>`;
const lpWork=()=>`<section class="dg-sec" id="lp-work" aria-labelledby="lp-work-h"><div class="dg-wrap"><div class="dg-workbox"><div><p class="dg-eyebrow">Work with us</p><h2 id="lp-work-h" class="dg-h2">Become a Dr Guide agent or dealer</h2><p class="dg-sub">Work with Dr Guide as an agent or dealer. Tell us about yourself and our team will contact you.</p></div><div class="lp-panel" id="lw-box">${lpWorkMore()}</div></div></div></section>`;
const lpWorkMore=()=>`<div class="lp-more"><p>Would you like to refer students and earn commission as an agent, or work with us as a dealer? Not sure yet? Tell us about yourself and we will explain the ways to work together.</p><button type="button" class="lp-btn dk" id="lw-open" aria-expanded="false" aria-controls="lw-box" onclick="lwOpen()">View more</button></div>`;
function lwOpen(){const b=document.getElementById('lw-box');if(!b||document.getElementById('lw-form'))return;b.innerHTML=lpWorkForm();const n=document.getElementById('lw_name');if(n){try{n.focus({preventScroll:true})}catch(e){}}}

const lpFaq=()=>`<section class="dg-sec dg-tint" id="lp-faq" aria-labelledby="lp-faq-h"><div class="dg-wrap dg-faqgrid"><div><p class="dg-eyebrow">FAQ</p><h2 id="lp-faq-h" class="dg-h2">Questions we often hear</h2><p class="dg-sub">Cannot find your answer? Ask us on WhatsApp.</p><a class="dg-btn" href="${lpWa('Hello Dr Guide, I have a question.')}" target="_blank" rel="noopener noreferrer">${lpWaI()}Chat on WhatsApp</a></div><div class="dg-faq">${LPFAQ.map(f=>`<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join('')}</div></div></section>`;
const lpEnquire=()=>`<section class="dg-sec dg-dark" id="lp-enquire" aria-labelledby="lp-enq-h"><div class="dg-wrap dg-enq"><aside class="dg-contact"><h2 id="lp-enq-h">Talk to Dr Guide</h2><p>Ask about any course, college, place or fee. Our team will contact you.</p><ul><li>${lpI('pin')}<span>In front of Malappuram Bus Stand, Malappuram, Kerala</span></li><li>${lpWaI()}<a href="${lpWa('Hello Dr Guide')}" target="_blank" rel="noopener noreferrer">+91 82817 52595</a></li><li><span class="dg-at">@</span><a href="mailto:drguide.info@gmail.com">drguide.info@gmail.com</a></li></ul></aside><div class="lp-panel" id="lq-box">${lpEnqForm()}</div></div></section>`;
const lpFoot=yr=>`<footer class="dg-foot" id="lp-contact"><div class="dg-wrap dg-fg"><div><img src="logo-dark.svg" alt="Dr Guide" width="150" height="52"><p>Admissions &amp; Career Guidance by Dr. Anjoom</p></div><div><h3>Explore</h3>${lpA('about','About')}${lpA('services','Services')}${lpA('how','Process')}${lpA('faq','FAQ')}</div><div><h3>Contact</h3><a href="mailto:drguide.info@gmail.com">drguide.info@gmail.com</a><a href="${lpWa('Hello Dr Guide')}" target="_blank" rel="noopener noreferrer">WhatsApp +91 82817 52595</a></div><div><h3>More</h3><a href="#privacy" onclick="lpDoc('privacy',event)">Privacy Policy</a><a href="#terms" onclick="lpDoc('terms',event)">Terms and Conditions</a><a href="#login" onclick="event.preventDefault();toLogin()">Login</a></div></div><div class="dg-wrap dg-fb"><span>© ${yr} Dr Guide, Malappuram</span><span>Website created by SKS Media Productions</span></div></footer>`;
const lpFab=()=>`<a class="dg-fab" href="${lpWa('Hello Dr Guide, I would like to know more about courses and admissions.')}" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">${lpWaI()}<span>WhatsApp</span></a><div class="dg-th" id="dg-th"><button type="button" class="dg-thb" onclick="document.getElementById(\'dg-th\').classList.toggle(\'open\')">Colours</button><div class="dg-thp"><button type="button" data-t="purple" onclick="dgTheme(\'purple\')"><i style="background:linear-gradient(90deg,#5B21B6,#4F46E5,#fff)"></i>Purple + Indigo + White</button><button type="button" data-t="maroon" onclick="dgTheme(\'maroon\')"><i style="background:linear-gradient(90deg,#0B2A6B,#2E8BFF,#fff)"></i>Royal Navy + Electric Blue</button><button type="button" data-t="indigo" onclick="dgTheme(\'indigo\')"><i style="background:linear-gradient(90deg,#0B7A55,#34D399,#06182E)"></i>Emerald + Navy + White</button><button type="button" data-t="ocean" onclick="dgTheme(\'ocean\')"><i style="background:linear-gradient(90deg,#111,#FFD400,#fff)"></i>Black + Yellow + White</button></div></div>`;
function dgReveal(){try{const q=document.querySelectorAll('#lp .dg-card,#lp .dg-pill,#lp .dg-place,#lp .dg-steps li,#lp .dg-head,#lp .dg-faq details,#lp .dg-contact,#lp .dg-trustgrid>div');if(!('IntersectionObserver' in window)){return}q.forEach(e=>e.classList.add('rv'));const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.12});q.forEach(e=>io.observe(e))}catch(e){}}

function dgTheme(t){const r=document.getElementById('lp');if(!r)return;r.setAttribute('data-t',t);try{localStorage.setItem('dgT',t)}catch(e){}document.querySelectorAll('#dg-th .dg-thp button').forEach(b=>b.classList.toggle('on',b.dataset.t==t))}
function dgFx(){try{const t=localStorage.getItem('dgT');dgTheme(t||'purple')}catch(e){dgTheme('purple')}
 const cv=document.querySelector('.dg-fx');if(!cv)return;const hero=cv.parentElement,ctx=cv.getContext('2d');const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let W=0,H=0,N=[],mx=-999,my=-999,run=true,vis=true;const dpr=Math.min(2,window.devicePixelRatio||1);
 const col=()=>getComputedStyle(document.getElementById('lp')).getPropertyValue('--dg-al').trim()||'#7FEBF4';
 function size(){const r=hero.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);const n=Math.max(26,Math.min(70,Math.round(W/20)));N=[];for(let i=0;i<n;i++)N.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.35,vy:(Math.random()-.5)*.35,r:1+Math.random()*2.2})}
 function draw(){if(!document.body.contains(cv)){run=false;return}
  if(vis){ctx.clearRect(0,0,W,H);const c=col();for(const p of N){p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;const dx=p.x-mx,dy=p.y-my,d=Math.hypot(dx,dy);if(d<120){p.x+=dx/d*.8;p.y+=dy/d*.8}}
   ctx.lineWidth=1;for(let i=0;i<N.length;i++){const a=N[i];for(let j=i+1;j<N.length;j++){const b=N[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<130){ctx.globalAlpha=(1-d/130)*.35;ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}}
   ctx.fillStyle=c;for(const p of N){ctx.globalAlpha=.8;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill()}ctx.globalAlpha=1}
  if(!rm&&run)requestAnimationFrame(draw)}
 size();window.addEventListener('resize',()=>{if(document.body.contains(cv))size()});hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();mx=e.clientX-r.left;my=e.clientY-r.top});hero.addEventListener('pointerleave',()=>{mx=my=-999});
 if('IntersectionObserver' in window)new IntersectionObserver(es=>{vis=es[0].isIntersecting}).observe(hero);draw()}
const DGCSS2=`#lp.dg{--dg-p:#5B21B6;--dg-p2:#7C3AED;--dg-a:#8B8CFF;--dg-ad:#4F46E5;--dg-d1:#140B3A;--dg-d2:#2E1A78;--dg-h:#1E1B4B;--dg-t1:#FAF8FF;--dg-t2:#F1EEFF;--dg-bd:#E6E1F7;--dg-bd2:#D3CBF0;--dg-al:#C4B5FD;--dg-as:#E0E7FF;--dg-tx:#45427A;--dg-mu:#6B6A94;--dg-ink:#1E1B4B;--dg-ic1:#EDE9FE;--dg-ic2:#E0E7FF}
#lp.dg[data-t="maroon"]{--dg-p:#0B2A6B;--dg-p2:#1F5BFF;--dg-a:#2E8BFF;--dg-ad:#0A63E0;--dg-d1:#06142F;--dg-d2:#0B2A6B;--dg-h:#0A1F4D;--dg-t1:#F6F9FF;--dg-t2:#EAF1FF;--dg-bd:#E0E9F8;--dg-bd2:#C9D9F2;--dg-al:#7DB5FF;--dg-as:#CFE2FF;--dg-tx:#3C4F75;--dg-mu:#60738F;--dg-ink:#0A1A3A;--dg-ic1:#E4EDFF;--dg-ic2:#D9EAFF}
#lp.dg[data-t="indigo"]{--dg-p:#0B7A55;--dg-p2:#10A675;--dg-a:#34D399;--dg-ad:#0B8A60;--dg-d1:#06182E;--dg-d2:#0B2E4A;--dg-h:#0A2540;--dg-t1:#F5FBF8;--dg-t2:#E6F6EF;--dg-bd:#DDEFE6;--dg-bd2:#C3E2D3;--dg-al:#6EE7B7;--dg-as:#BFF3DC;--dg-tx:#3D5A55;--dg-mu:#5F7A74;--dg-ink:#0B2430;--dg-ic1:#DDF5EA;--dg-ic2:#D3F0E4}
#lp.dg[data-t="ocean"]{--dg-p:#111111;--dg-p2:#2B2B2B;--dg-a:#FFD400;--dg-ad:#B58A00;--dg-d1:#0A0A0A;--dg-d2:#1C1C1C;--dg-h:#111111;--dg-t1:#FFFEF7;--dg-t2:#F7F4E6;--dg-bd:#ECE8D6;--dg-bd2:#DAD3B5;--dg-al:#FFE45C;--dg-as:#FFF1A8;--dg-tx:#4A4A44;--dg-mu:#74736A;--dg-ink:#161616;--dg-ic1:#FFF6C2;--dg-ic2:#FFF1A8}

.dg-hero{background:radial-gradient(120% 80% at 50% -10%,var(--dg-p2) 0%,var(--dg-d2) 45%,var(--dg-d1) 100%)!important;animation:none!important}
.dg-glow{display:none}
@media(max-width:860px){.dg-doc{display:flex!important;flex-direction:column;align-items:center;text-align:center}.dg-doc .dg-fl{position:static!important;animation:none!important;margin:10px 0 0;order:9}.dg-doc .dg-fl.f1{margin-top:16px}}
.dg-fl3d{position:absolute;inset:0;z-index:0;overflow:hidden;pointer-events:none}
.dg-fl3d b{position:absolute;display:block;border-radius:42% 58% 63% 37%/45% 35% 65% 55%;background:radial-gradient(circle at 30% 22%,var(--dg-al) 0%,var(--dg-p2) 38%,var(--dg-d2) 72%,var(--dg-d1) 100%);box-shadow:inset -22px -30px 60px color-mix(in srgb,var(--dg-d1) 75%,transparent),inset 16px 20px 44px color-mix(in srgb,var(--dg-al) 40%,transparent),0 34px 70px rgba(0,0,0,.35);opacity:.62;will-change:transform,border-radius;animation:dgm 17s ease-in-out infinite alternate}
.dg-fl3d .b1{width:46%;aspect-ratio:1.25;right:-8%;top:8%}
.dg-fl3d .b2{width:34%;aspect-ratio:1;left:-10%;bottom:-12%;animation-duration:21s;animation-delay:-6s;opacity:.5}
.dg-fl3d .b3{width:18%;aspect-ratio:1;right:34%;bottom:10%;animation-duration:13s;animation-delay:-3s;opacity:.7}
.dg-fl3d .b4{width:13%;aspect-ratio:1;left:30%;top:6%;animation-duration:15s;animation-delay:-9s;opacity:.55}
.dg-fl3d .b5{width:16%;aspect-ratio:1;right:6%;bottom:-4%;animation-duration:19s;animation-delay:-11s;opacity:.65}
.dg-fl3d .sc{position:absolute;inset:0;background:linear-gradient(90deg,color-mix(in srgb,var(--dg-d1) 78%,transparent) 0%,color-mix(in srgb,var(--dg-d1) 40%,transparent) 48%,transparent 75%)}
@keyframes dgm{0%{border-radius:42% 58% 63% 37%/45% 35% 65% 55%;transform:translate3d(0,0,0) rotate(0) scale(1)}33%{border-radius:61% 39% 44% 56%/55% 62% 38% 45%;transform:translate3d(-3%,5%,0) rotate(14deg) scale(1.06)}66%{border-radius:38% 62% 55% 45%/60% 40% 60% 40%;transform:translate3d(4%,-4%,0) rotate(-10deg) scale(.96)}100%{border-radius:55% 45% 38% 62%/40% 58% 42% 60%;transform:translate3d(-2%,-6%,0) rotate(22deg) scale(1.1)}}
@media(max-width:860px){.dg-fl3d b{opacity:.5}.dg-fl3d .b1{width:70%;right:-25%;top:52%}.dg-fl3d .b2{width:55%}.dg-fl3d .sc{background:linear-gradient(180deg,color-mix(in srgb,var(--dg-d1) 70%,transparent),color-mix(in srgb,var(--dg-d1) 25%,transparent))}}
@media(prefers-reduced-motion:reduce){.dg-fl3d b{animation:none}}
.dg-fx{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}
.dg-hero{background-size:180% 180%;animation:dgbg 18s ease-in-out infinite alternate}@keyframes dgbg{0%{background-position:0% 40%}100%{background-position:100% 60%}}
.dg-glow.g1{animation:dgo1 14s ease-in-out infinite alternate}.dg-glow.g2{animation:dgo2 17s ease-in-out infinite alternate}
@keyframes dgo1{to{transform:translate(-90px,70px) scale(1.15)}}@keyframes dgo2{to{transform:translate(110px,-60px) scale(1.2)}}
#lp.dg .lp-btn.dk{background:var(--dg-p);border-color:var(--dg-p);color:#fff}
#lp.dg .lp-fld>label:not(.lp-agree),#lp.dg .lp-lbl,#lp.dg .lp-panel h3{color:var(--dg-h)}
#lp.dg .lp-chip input:checked+span{background:var(--dg-p);border-color:var(--dg-p);color:#fff}
#lp.dg .lp-fld input:focus,#lp.dg .lp-fld select:focus,#lp.dg .lp-fld textarea:focus{border-color:var(--dg-a);outline:2px solid color-mix(in srgb,var(--dg-a) 35%,transparent)}
#lp.dg .lp-tick{background:var(--dg-a);color:var(--dg-d1)}
.dg-th{position:fixed;left:14px;bottom:14px;z-index:26;font:inherit}.dg-thb{display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid #ddd;background:#fff;color:#222;font-weight:600;font-size:13px;cursor:pointer;box-shadow:0 8px 24px rgba(0,0,0,.18)}
.dg-thp{display:none;position:absolute;left:0;bottom:52px;background:#fff;border-radius:16px;padding:10px;box-shadow:0 16px 40px rgba(0,0,0,.25);width:220px}.dg-th.open .dg-thp{display:grid;gap:6px}
.dg-thp button{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;border:1.5px solid #eee;background:#fff;font:inherit;font-size:13px;font-weight:600;color:#222;cursor:pointer}.dg-thp button.on{border-color:#222}
.dg-thp i{display:inline-block;width:34px;height:20px;border-radius:6px}

.dg-hero{position:relative;overflow:hidden;background:linear-gradient(135deg,var(--dg-d1) 0%,var(--dg-d2) 55%,var(--dg-p) 100%);padding:clamp(52px,9vw,110px) 0 clamp(90px,12vw,150px);color:#fff}
.dg-glow{position:absolute;border-radius:50%;filter:blur(70px);opacity:.55;pointer-events:none}.dg-glow.g1{width:420px;height:420px;background:var(--dg-a);right:-80px;top:-100px}.dg-glow.g2{width:360px;height:360px;background:var(--dg-p2);left:-120px;bottom:-140px}
.dg-hero::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:70px;background:#fff;clip-path:ellipse(75% 100% at 50% 100%)}
.dg-herogrid{position:relative;z-index:2}
.dg-badge{display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:999px;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.22);font-size:13px;font-weight:500;margin-bottom:18px;backdrop-filter:blur(6px)}.dg-badge i{width:8px;height:8px;border-radius:50%;background:var(--dg-a);box-shadow:0 0 0 4px color-mix(in srgb,var(--dg-a) 30%,transparent)}
#lp.dg .dg-h1{color:#fff;font-size:clamp(2.2rem,5.8vw,4.1rem);letter-spacing:-.01em}#lp.dg .dg-h1 em{background:linear-gradient(90deg,var(--dg-al),var(--dg-a));-webkit-background-clip:text;background-clip:text;color:transparent}
#lp.dg .dg-lead{color:rgba(255,255,255,.82)}
#lp.dg .dg-aq{background:var(--dg-a);border-color:var(--dg-a);color:var(--dg-d1);box-shadow:0 10px 30px color-mix(in srgb,var(--dg-a) 35%,transparent)}#lp.dg .dg-aq:hover{background:var(--dg-al)}
#lp.dg .dg-gl{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.35);color:#fff;backdrop-filter:blur(6px)}#lp.dg .dg-gl:hover{background:rgba(255,255,255,.2)}
.dg-pts{list-style:none;margin:26px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:8px 22px;font-size:14px;color:rgba(255,255,255,.88)}.dg-pts li{display:flex;align-items:center;gap:6px}.dg-pts svg{width:18px;height:18px;color:var(--dg-a)}
.dg-doc{position:relative;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.25);backdrop-filter:blur(14px);box-shadow:0 30px 70px rgba(10,5,30,.45);color:#fff}
.dg-doc b{color:#fff}.dg-doc .dg-role{color:var(--dg-al)}.dg-doc small{color:rgba(255,255,255,.7)}
.dg-ring{box-shadow:0 0 50px color-mix(in srgb,var(--dg-a) 45%,transparent)}.dg-av{background:linear-gradient(160deg,#fff,var(--dg-t2))}
.dg-fl{position:absolute;display:inline-flex;align-items:center;gap:6px;padding:8px 12px;border-radius:999px;background:#fff;color:var(--dg-h);font-size:12.5px;font-weight:600;box-shadow:0 12px 30px rgba(10,5,30,.3);animation:dgf 5s ease-in-out infinite}.dg-fl svg{width:16px;height:16px;color:var(--dg-ad)}.dg-fl.f1{left:-18px;top:26px}.dg-fl.f2{right:-14px;bottom:-16px;animation-delay:-2.5s}
#lp.dg .dg-btn{white-space:nowrap}
@keyframes dgf{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
.dg-trust{border:0;margin-top:-62px;position:relative;z-index:3;padding-bottom:10px}.dg-trustgrid{background:#fff;border-radius:22px;box-shadow:0 20px 60px color-mix(in srgb,var(--dg-p) 18%,transparent);padding:26px 30px;border:1px solid var(--dg-bd)}
.dg-trustgrid span{background:linear-gradient(135deg,var(--dg-p2),var(--dg-p));color:#fff}
.dg-head{text-align:center;max-width:720px;margin:0 auto 34px}.dg-head .dg-h2::after{content:"";display:block;width:56px;height:4px;border-radius:4px;background:linear-gradient(90deg,var(--dg-p),var(--dg-a));margin:14px auto 0}
.dg-card{transition:transform .25s,box-shadow .25s,border-color .25s}.dg-card:hover{transform:translateY(-6px);box-shadow:0 22px 50px color-mix(in srgb,var(--dg-p) 14%,transparent);border-color:var(--dg-bd2)}
.dg-ic{background:linear-gradient(135deg,var(--dg-ic1),var(--dg-ic2))}
.dg-pill,.dg-place{transition:transform .2s,box-shadow .2s,border-color .2s}.dg-pill:hover,.dg-place:hover{transform:translateY(-3px);box-shadow:0 14px 34px color-mix(in srgb,var(--dg-a) 18%,transparent)}
.dg-steps{position:relative}.dg-steps::before{content:"";position:absolute;left:6%;right:6%;top:31px;height:2px;background:repeating-linear-gradient(90deg,var(--dg-as) 0 8px,transparent 8px 16px)}.dg-steps li{position:relative;z-index:1}
.dg-n{background:linear-gradient(135deg,var(--dg-a),var(--dg-p));box-shadow:0 8px 22px color-mix(in srgb,var(--dg-p) 30%,transparent);width:54px;height:54px;font-size:1.1rem}
.dg-dark{background:linear-gradient(135deg,var(--dg-d1),var(--dg-d2) 60%,var(--dg-p));position:relative;overflow:hidden}.dg-dark::before{content:"";position:absolute;width:380px;height:380px;border-radius:50%;background:var(--dg-a);opacity:.18;filter:blur(80px);right:-100px;top:-120px}
.dg-dark .dg-enq{position:relative}.dg-dark .dg-contact{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(12px)}
.dg-faq details{transition:box-shadow .2s}.dg-faq details[open]{box-shadow:0 12px 30px color-mix(in srgb,var(--dg-p) 10%,transparent);border-color:var(--dg-bd2)}
.dg-band{background:linear-gradient(100deg,var(--dg-h),var(--dg-p) 50%,var(--dg-ad))}
.dg-top{box-shadow:0 4px 24px color-mix(in srgb,var(--dg-p) 6%,transparent)}
.rv{opacity:0;transform:translateY(22px);transition:opacity .6s ease,transform .6s ease}.rv.in{opacity:1;transform:none}
@media(prefers-reduced-motion:reduce){.rv{opacity:1;transform:none;transition:none}.dg-fl{animation:none}}
@media(max-width:860px){.dg-fl.f1{left:6px;top:12px}.dg-fl.f2{right:6px;bottom:56px}.dg-trust{margin-top:-46px}.dg-steps::before{display:none}.dg-hero::after{height:44px}}
`;
const DGCSS=`body.lp-on{background:#fff;overflow-x:hidden}#lp.dg{background:#fff;color:var(--dg-ink);font-family:"Poppins",system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;line-height:1.65}#lp.dg *{box-sizing:border-box}
#lp.dg .dg-wrap{max-width:1120px;margin:0 auto;padding:0 clamp(18px,4vw,36px)}
.dg-top{position:sticky;top:0;z-index:30;background:rgba(255,255,255,.96);backdrop-filter:blur(8px);border-bottom:1px solid var(--dg-bd)}
.dg-bar{display:flex;align-items:center;gap:20px;max-width:1120px;margin:0 auto;padding:8px clamp(18px,4vw,36px)}
.dg-brand img{height:54px;width:auto;display:block}.dg-nav{display:flex;gap:22px;margin-left:auto}
#lp.dg .dg-nav a{color:var(--dg-ink);text-decoration:none;font-size:14.5px;font-weight:500}#lp.dg .dg-nav a:hover{color:var(--dg-p)}
.dg-act{display:flex;gap:8px}
#lp.dg .dg-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:0 24px;border-radius:999px;background:var(--dg-p);color:#fff;font:inherit;font-weight:600;font-size:15px;text-decoration:none;border:2px solid var(--dg-p);cursor:pointer}
#lp.dg .dg-btn:hover{background:var(--dg-d2)}#lp.dg .dg-sm{min-height:40px;padding:0 16px;font-size:14px}
#lp.dg .dg-ol{background:transparent;color:var(--dg-p)}#lp.dg .dg-ol:hover{background:var(--dg-t2)}#lp.dg .dg-wh{background:#fff;color:var(--dg-p);border-color:#fff}
.dg-hero{background:linear-gradient(135deg,var(--dg-t2) 0%,#fff 55%,var(--dg-ic2) 100%);padding:clamp(40px,7vw,84px) 0}
.dg-herogrid{display:grid;grid-template-columns:1.35fr 1fr;gap:clamp(24px,5vw,64px);align-items:center}
.dg-eyebrow{margin:0 0 10px;font-size:13px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--dg-ad)}
.dg-h1{margin:0 0 18px;font-size:clamp(2.1rem,5.4vw,3.8rem);line-height:1.12;font-weight:700;color:var(--dg-h)}.dg-h1 em{font-style:normal;color:var(--dg-p);background:linear-gradient(transparent 62%,var(--dg-as) 62%)}
.dg-lead{margin:0 0 26px;font-size:clamp(1rem,2vw,1.15rem);color:var(--dg-tx);max-width:52ch}.dg-cta{display:flex;flex-wrap:wrap;gap:12px}
.dg-doc{background:#fff;border-radius:28px;padding:32px 24px;text-align:center;box-shadow:0 18px 50px color-mix(in srgb,var(--dg-p) 16%,transparent);display:flex;flex-direction:column;gap:4px;align-items:center}
.dg-ring{padding:6px;border-radius:50%;background:conic-gradient(var(--dg-p),var(--dg-a),var(--dg-p));margin-bottom:12px}.dg-av{width:132px;height:132px;border-radius:50%;background:#fff;display:flex;align-items:center;justify-content:center;font-size:2.6rem;font-weight:700;color:var(--dg-p)}
.dg-doc b{font-size:1.1rem;color:var(--dg-h)}.dg-doc span{color:var(--dg-ad);font-weight:600;font-size:.95rem}.dg-doc small{color:var(--dg-mu)}
.dg-trust{border-bottom:1px solid var(--dg-bd)}.dg-trustgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;padding-top:26px;padding-bottom:26px}
.dg-trustgrid>div{display:grid;grid-template-columns:44px 1fr;gap:2px 12px;align-items:center}.dg-trustgrid span{grid-row:span 2;width:44px;height:44px;border-radius:12px;background:var(--dg-ic2);color:var(--dg-ad);display:flex;align-items:center;justify-content:center}.dg-trustgrid svg{width:24px;height:24px}.dg-trustgrid b{font-size:15px}.dg-trustgrid small{color:var(--dg-mu);line-height:1.35}
.dg-sec{padding:clamp(48px,7vw,88px) 0;scroll-margin-top:64px}.dg-tint{background:var(--dg-t1)}
.dg-h2{margin:0 0 14px;font-size:clamp(1.6rem,3.6vw,2.4rem);line-height:1.2;font-weight:700;color:var(--dg-h)}.dg-sub{margin:0 0 24px;color:var(--dg-tx)}
.dg-split{display:grid;grid-template-columns:1fr 1.2fr;gap:clamp(20px,5vw,56px)}.dg-prose p{margin:0 0 14px;color:var(--dg-tx);font-size:1.05rem}
.dg-bento{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:26px}
.dg-card{background:#fff;border:1px solid var(--dg-bd);border-radius:20px;padding:22px}.dg-card h3{margin:12px 0 6px;font-size:1.05rem;color:var(--dg-h)}.dg-card p{margin:0;color:var(--dg-mu);font-size:.95rem}
.dg-big{grid-column:span 2;background:linear-gradient(135deg,var(--dg-p),var(--dg-p2));border:0}.dg-big h3,.dg-big p{color:#fff}.dg-big .dg-ic{background:rgba(255,255,255,.16);color:#fff}
.dg-ic{display:inline-flex;width:44px;height:44px;border-radius:12px;background:var(--dg-t2);color:var(--dg-p);align-items:center;justify-content:center}.dg-ic svg{width:24px;height:24px}.dg-note{margin:20px 0 0;color:var(--dg-mu);font-size:.9rem}
.dg-pills{display:flex;flex-wrap:wrap;gap:12px}.dg-pill{background:#fff;border:1.5px solid var(--dg-bd2);border-radius:18px;padding:14px 18px;text-align:left;font:inherit;cursor:pointer;max-width:340px;display:flex;flex-direction:column;gap:2px;color:var(--dg-ink)}
.dg-pill:hover{border-color:var(--dg-a);background:var(--dg-ic2)}.dg-pill b{color:var(--dg-p)}.dg-pill small{color:var(--dg-mu);line-height:1.4}
.dg-places{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.dg-place{background:#fff;border:1px solid var(--dg-bd);border-radius:18px;padding:20px;text-align:left;font:inherit;cursor:pointer;display:flex;flex-direction:column;gap:4px;color:var(--dg-ink)}.dg-place svg{width:24px;height:24px;color:var(--dg-ad)}.dg-place b{color:var(--dg-p)}.dg-place small{color:var(--dg-mu)}.dg-place:hover{border-color:var(--dg-a)}
.dg-steps{list-style:none;margin:28px 0 0;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:18px;counter-reset:s}.dg-steps li{position:relative;padding-top:8px}
.dg-n{display:flex;width:46px;height:46px;border-radius:50%;background:var(--dg-a);color:#fff;font-weight:700;align-items:center;justify-content:center;margin-bottom:12px}.dg-steps h3{margin:0 0 6px;font-size:1.05rem;color:var(--dg-h)}.dg-steps p{margin:0;color:var(--dg-mu);font-size:.95rem}
.dg-band{background:linear-gradient(90deg,var(--dg-p),var(--dg-ad));color:#fff;padding:36px 0}.dg-bandin{display:flex;gap:24px;align-items:center;justify-content:space-between;flex-wrap:wrap}.dg-band h2{margin:0 0 6px;font-size:1.5rem}.dg-band p{margin:0;max-width:60ch;opacity:.95}
.dg-workbox{display:grid;grid-template-columns:1fr 1.2fr;gap:clamp(20px,4vw,48px);align-items:start}
.dg-faqgrid{display:grid;grid-template-columns:1fr 1.5fr;gap:clamp(20px,5vw,56px)}.dg-faq details{background:#fff;border:1px solid var(--dg-bd);border-radius:14px;padding:14px 18px;margin-bottom:10px}.dg-faq summary{cursor:pointer;font-weight:600;color:var(--dg-h)}.dg-faq p{margin:10px 0 0;color:var(--dg-tx)}
.dg-enq{display:grid;grid-template-columns:.8fr 1.4fr;gap:clamp(20px,4vw,44px);align-items:start}.dg-contact{background:var(--dg-p);color:#fff;border-radius:24px;padding:30px}.dg-contact h2{margin:0 0 8px;font-size:1.7rem}.dg-contact p{opacity:.9}.dg-contact ul{list-style:none;margin:20px 0 0;padding:0;display:grid;gap:14px}.dg-contact li{display:flex;gap:12px;align-items:flex-start}.dg-contact svg{width:22px;height:22px;flex:none;color:var(--dg-a)}.dg-at{width:22px;color:var(--dg-a);font-weight:700}#lp.dg .dg-contact a{color:#fff}
.dg-foot{background:var(--dg-t2);padding:44px 0 20px;color:var(--dg-ink)}.dg-fg{display:grid;grid-template-columns:1.4fr 1fr 1.2fr 1fr;gap:26px}.dg-foot h3{margin:0 0 10px;font-size:.95rem;color:var(--dg-p)}.dg-foot a{display:block;margin:0 0 6px;color:var(--dg-ink);text-decoration:none;font-size:.93rem}.dg-foot p{color:var(--dg-tx);margin:10px 0 0}
.dg-fb{margin-top:26px;padding-top:14px;border-top:1px solid var(--dg-bd2);color:var(--dg-mu);font-size:.88rem;display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px 16px}
.dg-fab{position:fixed;right:16px;bottom:16px;z-index:25;display:inline-flex;align-items:center;gap:8px;min-height:52px;padding:0 20px;border-radius:999px;background:#1FA855;color:#fff;font-weight:600;text-decoration:none;box-shadow:0 8px 24px rgba(0,0,0,.2)}.dg-fab svg{width:24px;height:24px}
#lp.dg .lp-panel{background:#fff;color:var(--dg-ink);border:1px solid #E0D9ED;box-shadow:0 10px 34px color-mix(in srgb,var(--dg-p) 8%,transparent);border-radius:22px}
@media(max-width:860px){.dg-herogrid,.dg-split,.dg-workbox,.dg-faqgrid,.dg-enq{grid-template-columns:1fr}.dg-bento{grid-template-columns:1fr 1fr}.dg-big{grid-column:span 2}.dg-places{grid-template-columns:1fr 1fr}.dg-steps{grid-template-columns:1fr 1fr}.dg-trustgrid{grid-template-columns:1fr}.dg-fg{grid-template-columns:1fr 1fr}.dg-nav{display:none}.dg-act{margin-left:auto}.dg-brand img{height:44px}}
@media(max-width:520px){.dg-bento,.dg-places,.dg-steps{grid-template-columns:1fr}.dg-big{grid-column:auto}.dg-fab span{display:none}.dg-fab{padding:0 14px}.dg-fg{grid-template-columns:1fr}}`;

function lpSrc(){try{const q=new URLSearchParams(location.search);return String(q.get('src')||q.get('utm_source')||'').replace(/[^A-Za-z0-9_.-]/g,'').slice(0,40)}catch(e){return ''}}
function showLanding(){lpStop();pxe('PageView');document.title=LPT;document.body.classList.add('lp-on');LPS.src=lpSrc();const yr=new Date().getFullYear();
 if(!document.getElementById('dg-css')){const st=document.createElement('style');st.id='dg-css';st.textContent=DGCSS+DGCSS2;document.head.appendChild(st)}
 A.innerHTML=`<div id="lp" class="dg">${lpTop()}<div id="lp-main" role="main">${lpHero()}${lpStats()}${lpAbout()}${lpServices()}${lpCourses()}${lpPlaces()}${lpHow()}${lpNotes()}${lpFaq()}${lpEnquire()}</div>${lpFoot(yr)}${lpFab()}</div>`;
 window.scrollTo(0,0);dgReveal();dgFx();lpAnim();lpWatch();if(typeof cfNavInit=='function')cfNavInit();const h=LPHASH[location.hash];if(h)setTimeout(()=>lpGo(h),80);
 if(location.hash=='#privacy'||location.hash=='#terms')setTimeout(()=>lpDoc(location.hash.slice(1)),120)}   /* the guide pages link to #privacy and #terms */
function lpAnim(){const root=document.getElementById('lp'),svg=root&&root.querySelector('.lp-svg');if(!svg||!svg.pauseAnimations)return;
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){svg.pauseAnimations();root.classList.add('lp-pause');return}
 let vis=true,seen=true;const apply=()=>{const run=vis&&seen;if(run){svg.unpauseAnimations();root.classList.remove('lp-pause')}else{svg.pauseAnimations();root.classList.add('lp-pause')}};
 LPS.vis=()=>{vis=!document.hidden;apply()};document.addEventListener('visibilitychange',LPS.vis);
 if('IntersectionObserver' in window){LPS.obs=new IntersectionObserver(es=>{seen=es[es.length-1].isIntersecting;apply()},{threshold:0});LPS.obs.observe(root.querySelector('.lp-hero'))}}
/* the floating WhatsApp button steps aside while a form is on the screen */
function lpWatch(){const fab=document.querySelector('.lp-fab');if(!fab||!('IntersectionObserver' in window))return;const live=new Set();
 LPS.io=new IntersectionObserver(es=>{es.forEach(e=>{if(e.isIntersecting)live.add(e.target);else live.delete(e.target)});fab.classList.toggle('lp-off',live.size>0)},{threshold:0.05});
 document.querySelectorAll('.lp-panel').forEach(p=>LPS.io.observe(p))}

/* ---- forms: "Free Counselling" enquiry and "Work with us" ---- */
const LPQUAL=['10th (SSLC)','12th / Plus Two - Science','12th / Plus Two - Commerce','12th / Plus Two - Humanities','Diploma','Degree','Postgraduate','Other'];
const LPTOP=[['courses','Courses'],['colleges','Colleges'],['locations','Places'],['fees','Fees'],['scholarship','Scholarship'],['loan','Education loan'],['campus_visit','Free campus visit'],['abroad','Study abroad'],['placement','Placement'],['jobs','Jobs & internships'],['other','Something else']];
const LPLOC=['Kerala','Bangalore & Karnataka','Other states in India','Abroad','Not decided'];
const LPBUD=[['Not sure','Not sure'],['Below ₹1 lakh per year','Below ₹1 lakh'],['₹1-3 lakh per year','₹1-3 lakh'],['₹3-5 lakh per year','₹3-5 lakh'],['₹5-10 lakh per year','₹5-10 lakh'],['Above ₹10 lakh per year','Above ₹10 lakh']];
const LPCRS=['MBBS','BDS','BAMS','BSc Nursing','GNM Nursing','B.Pharm','D.Pharm','BPT Physiotherapy','Medical Lab Technology','B.Tech Computer Science','B.Tech Mechanical','B.Tech Civil','B.Tech Electronics','BBA','B.Com','MBA','BCA','MCA','B.Sc Aviation','Hotel Management','LLB','BA LLB','Journalism','B.Sc Agriculture','Veterinary Science','MBBS Abroad'];
const LPROLE=[['agent','Agent','Refer students to Dr Guide and be paid commission on confirmed admissions.'],['dealer','Dealer','Run a group of agents or a local network and work with Dr Guide.'],['not_sure','Not sure yet','Tell us about yourself and we will explain the ways to work together.']];
const lpOpt=(a,sel)=>a.map(x=>{const v=Array.isArray(x)?x[0]:x,t=Array.isArray(x)?x[1]:x;return `<option value="${lpE(v)}"${v===sel?' selected':''}>${lpE(t)}</option>`}).join('');
const lpFld=(id,label,inner,cls,opt)=>`<div class="lp-fld${cls?' '+cls:''}"><label for="${id}">${label}${opt?' <span class="lp-opt">(optional)</span>':''}</label>${inner}</div>`;
const lpAgree=(p,text)=>`<div class="lp-fld full"><label class="lp-agree"><input type="checkbox" id="${p}_k" required aria-required="true"><span>${text} <span aria-hidden="true">*</span></span></label></div>`;

function lpEnqForm(){const p='lq';
 return `<form id="lq-form" novalidate onsubmit="lpSend(event,'enquiry')"><h3>Counselling Enquiry</h3><p class="lp-sub">Only your name and mobile number are needed. Fields marked * are required.</p>
<div class="lp-f">
<div class="lp-fld full"><span class="lp-lbl" id="lq-who-l">I am</span><div class="lp-chips" role="radiogroup" aria-labelledby="lq-who-l">${[['student','A student'],['parent','A parent'],['other','Someone else']].map((w,i)=>`<label class="lp-chip"><input type="radio" name="lq_who" value="${w[0]}"${i?'':' checked'}><span>${w[1]}</span></label>`).join('')}</div></div>
${lpFld('lq_name','Your name *','<input type="text" id="lq_name" autocomplete="name" maxlength="100" required aria-required="true">')}
${lpFld('lq_phone','Mobile number *','<input type="tel" id="lq_phone" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="10-digit mobile number" required aria-required="true">')}
${lpFld('lq_email','Email','<input type="email" id="lq_email" autocomplete="email" maxlength="120">','',1)}
${lpFld('lq_place','Your place or district','<input type="text" id="lq_place" autocomplete="address-level2" maxlength="80">','',1)}
${lpFld('lq_qual','Qualification',`<select id="lq_qual"><option value="">Select</option>${lpOpt(LPQUAL)}</select>`,'',1)}
${lpFld('lq_loc','Where do you want to study?',`<select id="lq_loc"><option value="">Select</option>${lpOpt(LPLOC)}</select>`,'',1)}
<div class="lp-fld full"><span class="lp-lbl" id="lq-top-l">What do you want to know about? <span class="lp-opt">(tick all that apply)</span></span><div class="lp-chips ck" role="group" aria-labelledby="lq-top-l">${LPTOP.map(t=>`<label class="lp-chip"><input type="checkbox" name="lq_t" value="${t[0]}"><span>${t[1]}</span></label>`).join('')}</div></div>
${lpFld('lq_course','Course you are looking for',`<input type="text" id="lq_course" list="lq_cl" maxlength="100" placeholder="For example BSc Nursing"><datalist id="lq_cl">${LPCRS.map(c=>`<option value="${lpE(c)}">`).join('')}</datalist>`,'',1)}
${lpFld('lq_col','College you have in mind','<input type="text" id="lq_col" maxlength="120">','',1)}
${lpFld('lq_bud','Yearly budget',`<select id="lq_bud"><option value="">Select</option>${lpOpt(LPBUD)}</select>`,'',1)}
<div class="lp-fld"><p class="lp-fine" style="padding-top:28px">This helps us suggest colleges that suit you.</p></div>
${lpFld('lq_message','Your message','<textarea id="lq_message" maxlength="1000" placeholder="Ask anything about courses, colleges, fees or places"></textarea>','full',1)}
${lpAgree(p,'I agree that Dr Guide may contact me by phone, WhatsApp or email about my enquiry. <a href="#privacy" onclick="lpDoc(\'privacy\',event)">Privacy Policy</a>')}
<div class="lp-hp" aria-hidden="true"><label>Leave this empty<input type="text" id="lq_trap" name="lq_trap" tabindex="-1" autocomplete="off"></label></div>
</div>
<p class="lp-err" id="lq_err" role="alert"></p>
<div class="lp-sendrow"><button type="submit" class="lp-btn dk" id="lq_btn">Send Enquiry</button><p class="lp-fine">We will contact you on the number you give.</p></div></form>`}

function lpWorkForm(){const p='lw';
 return `<form id="lw-form" novalidate onsubmit="lpSend(event,'work')"><div class="lp-workgrid">
<div class="lp-fld"><span class="lp-lbl" id="lw-role-l">I am interested as</span><div class="lp-roles" role="radiogroup" aria-labelledby="lw-role-l">${LPROLE.map((r,i)=>`<label class="lp-role"><input type="radio" name="lw_role" value="${r[0]}"${i==0?' checked':''}><span class="b"><b>${r[1]}</b><small>${r[2]}</small></span></label>`).join('')}</div></div>
<div><div class="lp-f">
${lpFld('lw_name','Your name *','<input type="text" id="lw_name" autocomplete="name" maxlength="100" required aria-required="true">')}
${lpFld('lw_phone','Mobile number *','<input type="tel" id="lw_phone" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="10-digit mobile number" required aria-required="true">')}
${lpFld('lw_email','Email','<input type="email" id="lw_email" autocomplete="email" maxlength="120">','',1)}
${lpFld('lw_place','Your place or district','<input type="text" id="lw_place" autocomplete="address-level2" maxlength="80">','',1)}
${lpFld('lw_col','College, institution or business','<input type="text" id="lw_col" maxlength="120">','full',1)}
${lpFld('lw_cy','Course and year (if you are a student)','<input type="text" id="lw_cy" maxlength="80" placeholder="For example BSc Nursing, 2nd year">','full',1)}
${lpFld('lw_message','Anything you would like to tell us','<textarea id="lw_message" maxlength="1000"></textarea>','full',1)}
${lpAgree(p,'I agree that Dr Guide may contact me about working together. <a href="#privacy" onclick="lpDoc(\'privacy\',event)">Privacy Policy</a>')}
<div class="lp-hp" aria-hidden="true"><label>Leave this empty<input type="text" id="lw_trap" name="lw_trap" tabindex="-1" autocomplete="off"></label></div>
</div>
<p class="lp-err" id="lw_err" role="alert"></p>
<div class="lp-sendrow"><button type="submit" class="lp-btn dk" id="lw_btn">Send my details</button></div></div></div></form>`}

/* tap a course area or a place: fill the enquiry form and take the visitor to it */
function lpPick(t,i){if(!document.getElementById('lq-form'))lpAgain('enquiry');const f=document.getElementById('lq-form');if(!f)return;
 const set=(id,v)=>{const e=document.getElementById(id);if(e)e.value=v},chk=v=>{const c=f.querySelector('input[name="lq_t"][value="'+v+'"]');if(c)c.checked=true};
 if(t=='c'){set('lq_course',LPC[i][0]);chk('courses');if(LPC[i][0]=='Study Abroad'){set('lq_loc','Abroad');chk('locations');chk('abroad')}}
 else{set('lq_loc',LPP[i][0]);chk('locations');if(LPP[i][0]=='Abroad')chk('abroad')}
 lpGo('enquire')}
function lpAgain(kind){const w=kind=='work',b=document.getElementById(w?'lw-box':'lq-box');if(b)b.innerHTML=w?lpWorkForm():lpEnqForm()}

/* same checks as the database, so people get a friendly message before anything is sent */
function lpPhone(v){let d=String(v||'').replace(/\D/g,'');if(d.length==11&&d[0]=='0')d=d.slice(1);if(d.length==12&&d.slice(0,2)=='91')d=d.slice(2);return d}
function lpPhoneOk(d){if(/^(\d)\1+$/.test(d))return false;if(d.length==10)return /^[6-9]\d{9}$/.test(d);return d.length>=8&&d.length<=15}
function lpBad(p,id,msg){const e=document.getElementById(id);if(e){e.setAttribute('aria-invalid','true');try{e.focus()}catch(x){}}const m=document.getElementById(p+'_err');if(m)m.textContent=msg;return false}
async function lpSend(ev,kind){ev.preventDefault();const w=kind=='work',p=w?'lw':'lq',f=ev.target,box=document.getElementById(w?'lw-box':'lq-box'),m=document.getElementById(p+'_err'),btn=document.getElementById(p+'_btn');
 f.querySelectorAll('[aria-invalid]').forEach(e=>e.removeAttribute('aria-invalid'));m.textContent='';
 const v=id=>{const e=document.getElementById(p+'_'+id);return e?String(e.value||'').trim():''};
 const name=v('name'),mail=v('email'),phone=v('phone');
 if(name.length<2)return lpBad(p,p+'_name','Please enter your name.');
 if(!lpPhoneOk(lpPhone(phone)))return lpBad(p,p+'_phone','Please enter a valid mobile number.');
 if(mail&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail))return lpBad(p,p+'_email','Please enter a valid email address, or leave it empty.');
 if(!document.getElementById(p+'_k').checked)return lpBad(p,p+'_k','Please tick the box so that we may contact you.');
 const a={p_name:name,p_phone:phone,p_consent:true,p_kind:kind,p_email:mail||null,p_place:v('place')||null,p_message:v('message')||null,p_src:LPS.src||null,p_hp:v('trap')||null};
 if(w){const r=f.querySelector('input[name="lw_role"]:checked');a.p_role=r?r.value:'not_sure';a.p_college=v('col')||null;a.p_qualification=v('cy')||null}
 else{const q=f.querySelector('input[name="lq_who"]:checked');a.p_who=q?q.value:'student';a.p_qualification=v('qual')||null;a.p_topics=[...f.querySelectorAll('input[name="lq_t"]:checked')].map(x=>x.value);a.p_course=v('course')||null;a.p_college=v('col')||null;a.p_location=v('loc')||null;a.p_budget=v('bud')||null}
 btn.disabled=true;const old=btn.textContent;btn.textContent='Sending…';
 let r;try{r=await sb.rpc('submit_enquiry',a)}catch(e){r={error:{message:String(e&&e.message||e)}}}
 if(r&&r.error){btn.disabled=false;btn.textContent=old;
  if(r.error.code=='P0001'&&r.error.message)m.textContent=r.error.message;
  else m.innerHTML='Sorry, we could not send this right now. Please message us on <a href="'+lpWa('Hello Dr Guide, I would like to know more about courses and admissions.')+'" target="_blank" rel="noopener noreferrer">WhatsApp</a> or write to drguide.info@gmail.com.';return}
 const code=r&&r.data&&r.data.code?r.data.code:'';
 if(typeof lePing0=='function')lePing0();
 pxe('Lead',{content_name:w?'Work with us form':'Enquiry form',content_category:'Website form'});
 lpThanks(box,kind,name,code)}
function lpThanks(box,kind,name,code){const w=kind=='work',first=String(name||'').split(/\s+/)[0];
 box.innerHTML=`<div class="lp-ty" id="${w?'lw':'lq'}-ty" role="status" tabindex="-1"><span class="lp-tick">${lpI('check')}</span><h3>Thank you, ${lpE(first)}.</h3><p>${w?'We have received your details. Our team will contact you soon.':'We have received your enquiry. Our team will contact you soon.'}</p>${code?`<p class="lp-code">Your reference number: <b>${lpE(code)}</b></p>`:''}<p>Want a quick reply? Message us on WhatsApp${code?' and mention this number':''}.</p>
<div class="lp-cta"><a class="lp-btn wa" href="${lpWa('Hello Dr Guide, I sent '+(w?'a Work with us form':'an enquiry')+' on your website.'+(code?' My reference number is '+code+'.':''))}" target="_blank" rel="noopener noreferrer">${lpWaI()}Chat on WhatsApp</a><button type="button" class="lp-btn dk ol" onclick="lpAgain('${kind}')">Send another</button></div></div>`;
 const t=box.querySelector('.lp-ty');if(t){try{t.focus({preventScroll:true})}catch(x){}t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'center'})}}
