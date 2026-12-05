import { CAIT_UNIT_VAR, scaleCssLengths } from './helpers.js'

const CSS = `
.cait-root{--cait-u:1;position:relative;display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-family:inherit;font-size:13px;line-height:1.5;color-scheme:light}
.cait-root[data-cait-theme="dark"]{color-scheme:dark}
.cait-root *{box-sizing:border-box}
.cait-root input,.cait-root textarea,.cait-root select{font:inherit;color:inherit}
.cait-root select option{background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary)}
.cait-root button{font:inherit;cursor:pointer}
.cait-root button:disabled{cursor:not-allowed;opacity:.48}
.cait-root ::selection{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 28%,transparent)}
.cait-topbar{display:flex;align-items:center;gap:12px;padding:11px 16px;border-bottom:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);flex:0 0 auto;min-height:57px}
.cait-brand{display:flex;align-items:center;gap:9px;min-width:0;flex:0 0 auto}
.cait-logo{display:grid;place-items:center;width:30px;height:30px;border-radius:9px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 13%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-brand-primary);flex:0 0 auto}
.cait-brand-text{display:flex;flex-direction:column;line-height:1.18}
.cait-brand-text strong{font-size:13px;font-weight:700;letter-spacing:.04em}
.cait-brand-text span{font-size:10px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.cait-docbar{display:flex;align-items:center;gap:8px;min-width:0;padding-left:12px;border-left:1px solid var(--dsw-alias-border-l1);flex:1 1 auto}
.cait-doctabs-wrap{position:relative;display:flex;align-items:center;gap:6px;min-width:0;flex:0 1 auto}
.cait-doctabs{display:flex;align-items:center;gap:3px;min-width:0;max-width:min(56vw,680px);overflow-x:auto;padding:2px;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;scrollbar-width:thin}
.cait-doctab{display:flex;align-items:center;min-width:0;border-radius:6px}
.cait-doctab:hover{background:var(--dsw-alias-bg-layer-2)}
.cait-doctab.active{background:var(--dsw-alias-bg-base);box-shadow:0 0 0 1px var(--dsw-alias-border-l1) inset}
.cait-doctab-main{display:flex;align-items:center;gap:6px;min-width:0;height:26px;padding:0 3px 0 8px;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font-size:11px;cursor:pointer}
.cait-doctab.active .cait-doctab-main{color:var(--dsw-alias-label-primary)}
.cait-doctab.is-current .cait-doctab-name{max-width:220px}
.cait-doctabs-more{position:relative;display:flex;align-items:center;margin-left:2px}
.cait-doctabs-morebtn{display:flex;align-items:center;gap:4px;height:24px;padding:0 8px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:11px;cursor:pointer;white-space:nowrap}
.cait-doctabs-morebtn:hover,.cait-doctabs-morebtn.open{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.cait-doctabs-menu{left:auto;right:0;width:262px}
.cait-doctab-name{max-width:132px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-doctab-progress{font-size:10px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-doctab-close{display:flex;align-items:center;justify-content:center;width:20px;height:20px;margin-right:3px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--dsw-alias-label-secondary);opacity:.65;cursor:pointer}
.cait-doctab-close:hover{color:var(--dsw-alias-state-error-primary);background:var(--dsw-alias-bg-layer-2);opacity:1}
.cait-doctab-new{display:flex;align-items:center;gap:3px;height:26px;padding:0 7px;border:0;border-radius:5px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:11px;cursor:pointer;white-space:nowrap}
.cait-doctab-new:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.cait-opendocs{position:relative;display:flex;align-items:center;min-width:0}
.cait-opendocs-btn{display:flex;align-items:center;gap:5px;height:26px;padding:0 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:11px;cursor:pointer;white-space:nowrap}
.cait-opendocs-btn:hover,.cait-opendocs-btn.open{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.cait-opendocs-menu{position:absolute;top:calc(100% + 6px);left:0;z-index:80;width:282px;max-height:300px;overflow:auto;padding:6px;background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l1);border-radius:10px;box-shadow:0 12px 30px rgba(0,0,0,.35)}
.cait-opendocs-title{margin:2px 6px 5px;font-size:11px;color:var(--dsw-alias-label-secondary)}
.cait-opendocs-row{display:flex;align-items:center;border-radius:7px}
.cait-opendocs-row:hover{background:var(--dsw-alias-bg-layer-2)}
.cait-opendocs-main{display:flex;align-items:center;gap:8px;flex:1 1 auto;min-width:0;height:28px;padding:0 4px 0 8px;border:0;background:transparent;color:var(--dsw-alias-label-primary);font-size:12px;text-align:left;cursor:pointer}
.cait-opendocs-name{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-opendocs-progress{font-size:10px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-opendocs-close{display:flex;align-items:center;justify-content:center;width:22px;height:22px;margin-right:4px;padding:0;border:0;border-radius:5px;background:transparent;color:var(--dsw-alias-label-secondary);opacity:.7;cursor:pointer}
.cait-opendocs-close:hover{color:var(--dsw-alias-state-error-primary);opacity:1}
.cait-closed-docs{min-width:0}
.cait-closed-docs .cait-doc-select{max-width:160px}
.cait-doc-clean{display:flex;align-items:center;justify-content:center;width:29px;height:29px;padding:0;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);cursor:pointer;flex:0 0 auto}
.cait-doc-clean:hover{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 35%,var(--dsw-alias-border-l1))}
.cait-recent-list{display:flex;flex-direction:column;gap:6px;max-height:min(52vh,420px);overflow-y:auto;margin:10px 0 14px}
.cait-recent-row{display:flex;align-items:center;gap:10px;padding:8px 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}
.cait-recent-meta{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.cait-recent-meta strong{font-size:12px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-recent-meta small{font-size:10px;color:var(--dsw-alias-label-secondary)}
.cait-recent-del{color:var(--dsw-alias-label-secondary)}
.cait-recent-del:hover{color:var(--dsw-alias-state-error-primary)}
.cait-doc-select-wrap{display:flex;align-items:center;gap:6px;min-width:0}
.cait-doc-select{max-width:210px;height:29px;padding:0 24px 0 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-1);font-size:12px;text-overflow:ellipsis}
.cait-doc-name{max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;font-weight:550}
.cait-doc-progress{font-size:11px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-actions{margin-left:auto;display:flex;align-items:center;gap:6px;flex:0 0 auto}
.cait-more{position:relative;display:inline-flex}
.cait-more-caret{display:inline-flex;transform:rotate(90deg);opacity:.62}
.cait-more-menu{position:absolute;top:calc(100% + 6px);right:0;z-index:60;display:flex;flex-direction:column;gap:2px;min-width:172px;padding:5px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-base);box-shadow:0 14px 34px rgba(0,0,0,.32)}
.cait-more-item{display:flex;align-items:center;gap:8px;height:31px;padding:0 9px;border:0;border-radius:7px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;text-align:left;cursor:pointer;white-space:nowrap}
.cait-more-item:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 7%,transparent)}
.cait-more-item:disabled{opacity:.42;cursor:not-allowed}
.cait-doc-select-wrap span{white-space:nowrap}
.cait-pre-pane{display:flex;flex-direction:column;gap:10px;padding:2px 0}
.cait-pre-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.cait-pre-stat{padding:7px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}
.cait-pre-stat-label{display:block;color:var(--dsw-alias-label-secondary);font-size:10.5px}
.cait-pre-stat-value{display:block;margin-top:2px;font-size:15px;font-weight:600;font-variant-numeric:tabular-nums}
.cait-pre-bar{height:6px;border-radius:99px;background:var(--dsw-alias-bg-layer-2);overflow:hidden}
.cait-pre-bar span{display:block;height:100%;border-radius:99px;background:var(--dsw-alias-brand-primary);transition:width .2s}
.cait-pre-line{color:var(--dsw-alias-label-secondary);font-size:11.5px;line-height:1.6}
.cait-pre-actions{display:flex;flex-wrap:wrap;gap:6px}
.cait-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:31px;padding:0 11px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:12px;font-weight:500;white-space:nowrap;transition:background .12s,border-color .12s,transform .06s}
.cait-btn:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,var(--dsw-alias-bg-layer-1));border-color:var(--dsw-alias-border-l2)}
.cait-btn:active:not(:disabled){transform:translateY(.5px)}
.cait-btn-primary{background:var(--dsw-alias-brand-primary);border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-inverted)}
.cait-btn-primary:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-brand-primary) 88%,var(--dsw-alias-label-primary));border-color:var(--dsw-alias-brand-primary)}
.cait-btn-danger{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 32%,var(--dsw-alias-border-l1))}
.cait-btn-danger:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,var(--dsw-alias-bg-layer-1))}
.cait-btn-ghost{background:transparent;border-color:transparent;color:var(--dsw-alias-label-secondary)}
.cait-btn-ghost:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 6%,transparent);color:var(--dsw-alias-label-primary);border-color:transparent}
.cait-btn-label{display:inline}
.cait-iconbtn{display:inline-grid;place-items:center;width:29px;height:29px;padding:0;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--dsw-alias-label-secondary);transition:background .12s,color .12s}
.cait-iconbtn:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-label-primary) 6%,transparent);color:var(--dsw-alias-label-primary)}
.cait-savebanner{display:flex;align-items:flex-start;gap:8px;padding:8px 18px;border-bottom:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 8%,var(--dsw-alias-bg-base));color:var(--dsw-alias-label-primary);font-size:11px;line-height:1.45}
.cait-savebanner.is-error{border-bottom-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 32%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,var(--dsw-alias-bg-base))}
.cait-savebanner.is-error .cait-savebanner-icon{color:var(--dsw-alias-state-error-primary)}
.cait-savebanner-icon{display:flex;margin-top:1px;color:var(--dsw-alias-state-warn-primary)}
.cait-savebanner-text{flex:1;min-width:0;overflow-wrap:anywhere}
.cait-savebanner .cait-btn{height:24px;margin-left:8px;padding:0 8px;font-size:10.5px;flex:0 0 auto}
.cait-body{flex:1;min-height:0;display:grid;grid-template-columns:246px minmax(0,1fr);overflow:hidden}
.cait-body.cait-no-doc{grid-template-columns:minmax(0,1fr)}
.cait-rail{display:flex;flex-direction:column;min-height:0;border-right:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 45%,var(--dsw-alias-bg-base))}
.cait-rail-head{padding:12px 12px 9px;border-bottom:1px solid var(--dsw-alias-border-l1);flex:0 0 auto}
.cait-rail-title{display:flex;align-items:center;justify-content:space-between;font-size:12px;font-weight:650}
.cait-count{font-size:10px;font-weight:600;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-mini-progress{height:3px;margin-top:9px;border-radius:99px;overflow:hidden;background:color-mix(in srgb,var(--dsw-alias-label-primary) 9%,transparent)}
.cait-mini-progress i{display:block;height:100%;border-radius:99px;background:var(--dsw-alias-brand-primary);transition:width .25s ease}
.cait-rail-search{display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);flex:0 0 auto}
.cait-rail-search input{min-width:0;flex:1;height:25px;padding:0;border:0;outline:0;background:transparent;font-size:11.5px}
.cait-rail-search input::placeholder{color:var(--dsw-alias-label-secondary)}
.cait-rail-list{flex:1;min-height:0;overflow-y:auto;padding:6px}
.cait-segitem{display:flex;gap:8px;width:100%;padding:8px 8px;border:1px solid transparent;border-radius:8px;background:transparent;text-align:left;color:var(--dsw-alias-label-primary);transition:background .1s,border-color .1s}
.cait-segitem:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,transparent)}
.cait-segitem.active{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,var(--dsw-alias-bg-layer-1));border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 26%,var(--dsw-alias-border-l1))}
.cait-seg-main{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}
.cait-seg-line{display:flex;align-items:center;gap:6px}
.cait-seg-index{font-size:9.5px;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary);letter-spacing:.03em}
.cait-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-idle-primary);flex:0 0 auto}
.cait-dot.confirmed{background:var(--dsw-alias-state-success-primary)}
.cait-dot.translated{background:var(--dsw-alias-button-primary-fill)}
.cait-seg-warn{width:5px;height:5px;border-radius:50%;background:var(--dsw-alias-state-warn-primary);flex:0 0 auto}
.cait-seg-warn.high{background:var(--dsw-alias-state-error-primary)}
.cait-seg-warn.medium{background:var(--dsw-alias-state-warn-primary)}
.cait-seg-warn.low{background:var(--dsw-alias-label-secondary)}
.cait-seg-flags{display:flex;align-items:center;gap:5px;flex:0 0 auto}
.cait-seg-flags .cait-linkbtn{display:inline-flex;align-items:center;justify-content:center;gap:3px;height:21px;padding:0 5px;border-radius:6px;font-size:10px;line-height:1;white-space:nowrap;text-decoration:none}
.cait-seg-flags .cait-linkbtn:hover{background:var(--dsw-alias-bg-layer-1);text-decoration:none}
.cait-seg-flags .cait-linkbtn.active{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,transparent);color:var(--dsw-alias-brand-primary)}
.cait-seg-flags .cait-linkbtn svg{flex:0 0 auto}
.cait-seg-flags .cait-badge{height:21px;padding:0 9px;line-height:1;font-size:10px}
.cait-seg-flags .cait-riskchip{height:18px}
.cait-seg-flags .cait-notecount{height:15px;min-width:15px;line-height:1}
.cait-riskchip{display:inline-flex;align-items:center;height:17px;padding:0 6px;border:1px solid transparent;border-radius:999px;font-size:9.5px;font-weight:650;letter-spacing:.01em}
.cait-riskchip.high{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 35%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 9%,transparent)}
.cait-riskchip.medium{color:var(--dsw-alias-state-warn-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 38%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 10%,transparent)}
.cait-riskchip.low{color:var(--dsw-alias-label-secondary);border-color:var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.cait-brieflink{height:20px;padding:0 4px;gap:3px;font-size:10px}
.cait-notelink{height:20px;padding:0 4px;gap:3px;font-size:10px}
.cait-notecount{display:inline-grid;place-items:center;min-width:14px;height:14px;padding:0 3px;border-radius:7px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 16%,transparent);color:var(--dsw-alias-brand-primary);font-size:9px}
.cait-notelist{display:flex;flex-direction:column;gap:7px;margin:10px 0 12px;font-size:11.5px;line-height:1.55;color:var(--dsw-alias-label-secondary)}
.cait-noteitem{padding:8px 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}
.cait-notehead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}
.cait-noteauthor{font-size:10px;font-weight:650;color:var(--dsw-alias-label-primary)}
.cait-notetime{font-size:9.5px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-notetext{font-size:11.5px;line-height:1.6;color:var(--dsw-alias-label-primary);white-space:pre-wrap;overflow-wrap:anywhere}
.cait-noteactions{display:flex;align-items:center;justify-content:flex-end;gap:5px;margin-top:5px}
.cait-noteactions .cait-minibtn{margin-left:0}
.cait-noteadd{display:flex;flex-direction:column;gap:7px;margin-top:8px}
.cait-noteadd .cait-textarea,.cait-noteitem .cait-textarea{min-height:64px;padding:7px 8px;border-radius:7px;font-size:11.5px;line-height:1.55}
.cait-minibtn.cait-danger:hover{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 32%,var(--dsw-alias-border-l1))}
.cait-briefdot{width:4px;height:4px;border-radius:50%;background:var(--dsw-alias-brand-primary)}
.cait-briefform{display:flex;flex-direction:column;gap:11px;margin:12px 0 4px}
.cait-resource-section{display:flex;flex-direction:column;gap:6px}
.cait-resource-head{display:flex;align-items:center;justify-content:space-between;gap:10px}
.cait-resource-list{max-height:132px;overflow:auto;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;padding:4px 6px}
.cait-resource-row{display:flex;align-items:center;gap:7px;padding:3px 0;font-size:10.5px;cursor:pointer}
.cait-resource-row input{flex:0 0 auto}
.cait-resource-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-primary)}
.cait-analysis{display:flex;flex-direction:column;gap:10px;margin:8px 0}
.cait-analysis-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.cait-analysis-stat{display:flex;flex-direction:column;gap:2px;padding:7px 9px;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.cait-analysis-stat strong{font-size:15px;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}
.cait-analysis-total{display:flex;gap:14px;font-size:11px;color:var(--dsw-alias-label-secondary)}
.cait-replaceform{display:flex;flex-direction:column;gap:10px;margin:12px 0}
.cait-replaceoptions{display:flex;align-items:flex-end;flex-wrap:wrap;gap:14px}
.cait-replaceresults{margin-top:12px}
.cait-replacecounts{font-size:11px;font-weight:600;color:var(--dsw-alias-label-primary)}
.cait-replacelist{max-height:220px;overflow:auto;margin-top:7px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px}
.cait-replaceitem{padding:7px 9px;border-bottom:1px solid var(--dsw-alias-border-l1);font-size:10.5px}
.cait-replaceitem:last-child{border-bottom:0}
.cait-replacehead{display:flex;align-items:center;gap:8px;margin-bottom:3px;color:var(--dsw-alias-label-secondary)}
.cait-replacefield{font-weight:600;color:var(--dsw-alias-label-primary)}
.cait-replacecount{margin-left:auto;font-variant-numeric:tabular-nums}
.cait-replacebefore,.cait-replaceafter{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:var(--dsw-font-mono,monospace);line-height:1.5}
.cait-replacebefore{color:var(--dsw-alias-label-secondary);text-decoration:line-through}
.cait-replaceafter{color:var(--dsw-alias-label-primary)}
.cait-palette-input{margin:10px 0 7px}
.cait-palette-list{max-height:280px;overflow:auto;border:1px solid var(--dsw-alias-border-l1);border-radius:7px}
.cait-palette-item{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:8px 10px;border:0;border-bottom:1px solid var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-primary);text-align:left;font-size:11px}
.cait-palette-item:last-child{border-bottom:0}
.cait-palette-item.active{background:var(--dsw-alias-bg-layer-1)}
.cait-palette-label{font-weight:600}
.cait-palette-hint{color:var(--dsw-alias-label-secondary);font-size:10px}
.cait-palette-foot{margin:8px 0 0;font-size:10px;color:var(--dsw-alias-label-secondary);text-align:right}
.cait-riskcounts{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 9px}
.cait-riskcount{display:inline-flex;align-items:center;height:20px;padding:0 7px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;font-size:10px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.cait-riskcount.high{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 35%,transparent)}
.cait-riskcount.medium{color:var(--dsw-alias-state-warn-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 38%,transparent)}
.cait-riskrow{display:flex;align-items:flex-start;gap:8px;width:100%;margin-bottom:6px;padding:8px 8px;border:1px solid var(--dsw-alias-border-l1);border-left:3px solid var(--dsw-alias-label-secondary);border-radius:7px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);text-align:left}
.cait-riskrow:hover{background:var(--dsw-alias-bg-layer-2)}
.cait-riskrow.high{border-left-color:var(--dsw-alias-state-error-primary)}
.cait-riskrow.medium{border-left-color:var(--dsw-alias-state-warn-primary)}
.cait-riskrow.low{border-left-color:var(--dsw-alias-label-secondary)}
.cait-riskrow-index{min-width:18px;font-size:10px;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary);padding-top:2px}
.cait-riskrow-body{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}
.cait-riskrow-source{font-size:11px;line-height:1.4;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.cait-riskrow-codes{font-size:9.5px;color:var(--dsw-alias-label-secondary)}
.cait-riskactions{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}
.cait-riskaction{padding:2px 6px;border:1px solid var(--dsw-alias-border-l1);border-radius:4px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:9.5px;cursor:pointer}
.cait-riskaction:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.cait-concordance-row{display:flex;flex-direction:column;gap:3px;width:100%;margin-bottom:6px;padding:8px 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);text-align:left}
.cait-concordance-row:hover{background:var(--dsw-alias-bg-layer-2)}
.cait-concordance-source{font-size:11px;line-height:1.45;color:var(--dsw-alias-label-secondary)}
.cait-concordance-target{font-size:11.5px;line-height:1.45}
.cait-concordance-meta{font-size:9.5px;color:var(--dsw-alias-label-secondary)}
.cait-qa-banner{display:flex;align-items:flex-start;gap:6px;margin-bottom:10px;padding:7px 9px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-warn-primary) 45%,transparent);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 10%,transparent);color:var(--dsw-alias-label-primary);font-size:11px;line-height:1.5}
.cait-seg-text{display:-webkit-box;overflow:hidden;-webkit-line-clamp:2;-webkit-box-orient:vertical;font-size:11.5px;line-height:1.42;color:var(--dsw-alias-label-primary)}
.cait-segitem.active .cait-seg-text{font-weight:550}
.cait-seg-target{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.cait-rail-filters{display:flex;flex-wrap:wrap;gap:4px;margin-top:8px}
.cait-filterchip{display:inline-flex;align-items:center;gap:4px;height:20px;padding:0 7px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:10px;cursor:pointer}
.cait-filterchip:hover{background:var(--dsw-alias-bg-layer-1)}
.cait-filterchip.active{border-color:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary);background:color-mix(in srgb,var(--dsw-alias-button-primary-fill) 10%,transparent)}
.cait-filtercount{font-variant-numeric:tabular-nums;opacity:.85}
.cait-batchbtn{display:inline-flex;align-items:center;gap:4px;height:20px;margin-top:6px;padding:0 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:10px;cursor:pointer}
.cait-batchbtn:hover:not(:disabled){border-color:var(--dsw-alias-button-primary-fill);color:var(--dsw-alias-label-primary)}
.cait-suggest-card{display:flex;flex-direction:column;gap:5px;margin-top:10px;padding:9px 11px;border:1px dashed color-mix(in srgb,var(--dsw-alias-button-primary-fill) 45%,transparent);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-button-primary-fill) 6%,transparent)}
.cait-suggest-text{font-size:11.5px;line-height:1.55;color:var(--dsw-alias-label-primary);white-space:pre-wrap}
.cait-suggest-empty{padding:10px 0;color:var(--dsw-alias-label-secondary);font-size:11.5px;font-style:italic}
.cait-rev-hint{margin-top:auto;padding-top:6px;color:var(--dsw-alias-label-secondary);font-size:10px;line-height:1.45}
.cait-originchip{display:inline-flex;align-items:center;height:17px;padding:0 6px;border-radius:999px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:9.5px;font-weight:600;letter-spacing:.02em}
.cait-main{display:grid;grid-template-columns:minmax(0,1fr) 344px;min-width:0;min-height:0;overflow:hidden}
.cait-main.cait-main-empty{grid-template-columns:minmax(0,1fr)}
.cait-editor-col{min-width:0;min-height:0;overflow-y:auto;padding:22px 26px 44px}
.cait-review{display:grid;gap:10px;grid-template-columns:minmax(0,1fr);grid-template-areas:"src" "sugg" "target";align-items:start}
.cait-revcol{min-width:0;padding:13px 14px;border:1px solid var(--dsw-alias-border-l1);border-radius:11px;background:var(--dsw-alias-bg-layer-1)}
.cait-rev-src{grid-area:src;position:sticky;top:44px;z-index:5;max-height:32vh;overflow:auto;box-shadow:0 8px 18px rgba(0,0,0,.18)}
.cait-rev-sugg{grid-area:sugg;display:flex;flex-direction:column;gap:6px;border-style:dashed;border-color:color-mix(in srgb,var(--dsw-alias-button-primary-fill) 38%,transparent)}
.cait-rev-target{grid-area:target;display:flex;flex-direction:column;gap:6px}
.cait-rev-target .cait-textarea{min-height:150px;padding:9px 10px;border-radius:8px;background:var(--dsw-alias-bg-base)}
.cait-doc-head{position:sticky;top:0;z-index:6;display:flex;align-items:center;gap:12px;height:44px;margin:0 -6px 10px;padding:0 6px;background:var(--dsw-alias-bg-base,var(--dsw-alias-bg-layer-1));border-bottom:1px solid var(--dsw-alias-border-l1)}
.cait-doc-title{flex:0 1 auto;max-width:34%;margin:0;font-size:15px;font-weight:650;line-height:1.3;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cait-doc-meta{flex:1 1 auto;display:flex;align-items:center;gap:10px;min-width:0;margin-top:0;font-size:11.5px;white-space:nowrap;overflow:hidden;color:var(--dsw-alias-label-secondary)}
.cait-doc-meta > *{display:inline-flex;align-items:center;height:20px;line-height:1;flex:0 0 auto}
.cait-doc-meta .cait-linkbtn{display:inline-flex;align-items:center;gap:4px;height:20px;padding:0 4px;border-radius:5px;font-size:11px;line-height:1;text-decoration:none}
.cait-doc-meta .cait-linkbtn:hover{background:var(--dsw-alias-bg-layer-1);text-decoration:none}
.cait-doc-meta .cait-linkbtn svg{display:block;flex:0 0 auto}
.cait-doc-meta .cait-langchip,.cait-doc-meta .cait-doc-pct{height:20px}

.cait-export-wrap{position:relative;display:inline-flex}
.cait-export-menu{position:fixed;z-index:40;min-width:172px;padding:5px;border-radius:9px;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);box-shadow:0 12px 30px rgba(0,0,0,.32)}
.cait-export-item{display:flex;align-items:center;gap:7px;width:100%;padding:7px 9px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-primary);font-size:11.5px;line-height:1.2;text-align:left;cursor:pointer}
.cait-export-item:hover{background:var(--dsw-alias-bg-layer-3)}
.cait-export-item svg{flex:0 0 auto;opacity:.72}
.cait-prefill-facts{display:flex;flex-direction:column;gap:6px;padding:10px 12px;margin:10px 0;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2)}
.cait-prefill-facts>div{display:flex;gap:10px;font-size:12px}
.cait-prefill-k{min-width:84px;color:var(--dsw-alias-label-secondary)}
.cait-prefill-v{color:var(--dsw-alias-label-primary);font-weight:600}
.cait-inbox-ai-hint{display:flex;align-items:flex-start;gap:8px;margin:10px 0 0;padding:10px 12px;border:1px dashed var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:11.5px;line-height:1.55}
.cait-inbox-ai-hint svg{flex:0 0 auto;margin-top:1px;opacity:.6}
.cait-doc-meta .cait-linkbtn{color:var(--dsw-alias-label-secondary)}
.cait-doc-pct{font-size:12px;font-weight:600;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-primary)}
.cait-langchip{display:inline-flex;align-items:center;height:17px;padding:0 6px;border:1px solid var(--dsw-alias-border-l1);border-radius:5px;background:var(--dsw-alias-bg-layer-1);font-size:9.5px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.cait-langchip-btn{cursor:pointer;font-family:inherit}
.cait-langchip-btn:hover{border-color:var(--dsw-alias-border-l2);color:var(--dsw-alias-label-primary)}
.cait-langchip-btn:disabled{cursor:default;opacity:1}
.cait-progress-box{display:flex;flex-direction:column;align-items:flex-end;gap:4px;min-width:112px;flex:0 0 auto}
.cait-pct{font-size:17px;font-weight:700;line-height:1;font-variant-numeric:tabular-nums;color:var(--dsw-alias-brand-primary)}
.cait-progress{width:112px;height:4px;border-radius:99px;overflow:hidden;background:color-mix(in srgb,var(--dsw-alias-label-primary) 9%,transparent)}
.cait-progress i{display:block;height:100%;border-radius:99px;background:var(--dsw-alias-brand-primary);transition:width .25s ease}
.cait-seg-head{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:9px}
.cait-seg-label{font-size:11px;font-weight:650;color:var(--dsw-alias-label-secondary);letter-spacing:.02em}
.cait-badge{display:inline-flex;align-items:center;height:21px;padding:0 8px;border-radius:999px;font-size:10px;font-weight:600;border:1px solid transparent}
.cait-badge.pending{color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 11%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 25%,transparent)}
.cait-badge.confirmed{color:var(--dsw-alias-state-success-primary);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 11%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 25%,transparent)}
.cait-badge.translated{color:var(--dsw-alias-button-primary-fill);background:color-mix(in srgb,var(--dsw-alias-button-primary-fill) 11%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-button-primary-fill) 25%,transparent)}
.cait-source-card{padding:16px 18px;border:1px solid var(--dsw-alias-border-l1);border-radius:11px;background:var(--dsw-alias-bg-layer-1)}
.cait-labelrow{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}
.cait-label{font-size:10px;font-weight:650;letter-spacing:.09em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}
.cait-revcol.cait-rev-src .cait-label,.cait-revcol.cait-rev-target .cait-label{display:inline-flex;align-items:center;height:24px;padding:0 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-2);font-size:12.5px;font-weight:700;letter-spacing:.06em;color:var(--dsw-alias-label-primary);cursor:default}
.cait-source-text{font-size:17px;line-height:1.65;letter-spacing:.005em;overflow-wrap:anywhere}
.cait-rev-src .cait-source-text{font-size:15px;line-height:1.6}
.cait-source-text mark{padding:0 2px;border-radius:3px;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 22%,transparent);color:inherit;box-shadow:inset 0 -1px 0 color-mix(in srgb,var(--dsw-alias-state-warn-primary) 65%,transparent)}
.cait-hitrow{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin-top:12px}
.cait-chip{display:inline-flex;align-items:center;gap:4px;max-width:100%;padding:3px 7px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-warn-primary) 26%,var(--dsw-alias-border-l1));border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 8%,transparent);font-size:10.5px;color:var(--dsw-alias-label-primary)}
.cait-chip-action:hover{background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 16%,transparent)}
.cait-target-area{margin-top:16px}
.cait-textarea{display:block;width:100%;min-height:190px;resize:vertical;padding:14px 15px;border:1px solid var(--dsw-alias-border-l1);border-radius:11px;outline:0;background:var(--dsw-alias-bg-layer-1);font-size:15px;line-height:1.7;transition:border-color .12s,box-shadow .12s}
.cait-textarea:focus{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,var(--dsw-alias-border-l1));box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,transparent)}
.cait-textarea::placeholder{color:var(--dsw-alias-label-secondary)}
.cait-meta{font-size:10.5px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-inbox-notm{align-self:center;margin-left:2px;font-size:10.5px;line-height:1.4;color:var(--dsw-alias-label-secondary)}
.cait-actionbar{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-top:13px}
.cait-subbar{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;padding:3px 6px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-2)}
.cait-subtime{font-size:10.5px;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.cait-suboffset{width:54px;height:24px;padding:0 5px;border:1px solid var(--dsw-alias-border-l1);border-radius:5px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font-size:10.5px}
.cait-hint{margin-left:auto;font-size:10px;color:var(--dsw-alias-label-secondary)}
.cait-savebtn{width:31px;height:31px;border-color:var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-1)}
.cait-editor-foot{display:flex;align-items:center;gap:8px;margin-top:11px;font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.cait-donechip{display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 10%,transparent);color:var(--dsw-alias-state-success-primary);font-size:10px;font-weight:600}
.cait-cat{display:flex;flex-direction:column;min-height:0;border-left:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 32%,var(--dsw-alias-bg-base))}
.cait-cat-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 13px 10px;border-bottom:1px solid var(--dsw-alias-border-l1);flex:0 0 auto}
.cait-cat-title{font-size:12px;font-weight:650;letter-spacing:.01em}
.cait-btn-sm{height:25px;padding:0 9px;font-size:11px;border-radius:7px}
.cait-name-row{display:flex;align-items:flex-end;gap:8px;min-width:0}
.cait-name-row>.cait-field{flex:1;min-width:0;margin-bottom:0}
.cait-name-row>.cait-modal-hint{flex:1;min-width:0;margin:0}
.cait-clear-btn{flex:0 0 auto;white-space:nowrap}
.cait-source-edit{display:flex;flex-direction:column;gap:6px}
.cait-source-edit .cait-formtext{min-height:78px}
.cait-source-edit-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.cait-source-edit-actions .cait-modal-hint{margin:0 auto 0 0;font-size:11px;line-height:1.5}
.cait-segitem.is-flash{animation:cait-flash 1.6s ease-out 1;outline:2px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 45%,transparent);outline-offset:-2px}
@keyframes cait-flash{0%{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,transparent)}100%{background:transparent}}
.cait-main.is-cat-rail{grid-template-columns:minmax(0,1fr) 46px}
.cait-cat.is-rail{align-items:center;gap:4px;padding:8px 0;border-left:1px solid var(--dsw-alias-border-l1)}
.cait-rail-toggle{display:inline-grid;place-items:center;width:28px;height:28px;padding:0;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;margin-bottom:6px}
.cait-rail-toggle:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 6%,transparent);color:var(--dsw-alias-label-primary)}
.cait-rail-btn{display:inline-grid;place-items:center;width:30px;height:30px;padding:0;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:11px}
.cait-rail-btn:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 6%,transparent);color:var(--dsw-alias-label-primary)}
.cait-rail-btn.is-active{border-color:var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-label-primary) 8%,transparent);color:var(--dsw-alias-label-primary)}
.cait-cat-collapse{margin-right:2px}
.cait-cat-hint{margin:2px 0 6px;font-size:10.5px;line-height:1.45;color:var(--dsw-alias-label-secondary)}
.cait-cat-head-actions{display:flex;align-items:center;gap:8px}
.cait-libopen{height:25px;padding:0 7px;gap:4px;font-size:10px;color:var(--dsw-alias-label-secondary)}
.cait-libopen:hover{color:var(--dsw-alias-brand-primary);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 30%,var(--dsw-alias-border-l1))}
.cait-live-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-success-primary);box-shadow:0 0 0 3px color-mix(in srgb,var(--dsw-alias-state-success-primary) 12%,transparent)}
.cait-libsection{padding:11px 0 13px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.cait-libsection:last-of-type{border-bottom:0}
.cait-libhead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
.cait-librow{display:flex;align-items:center;gap:8px;padding:7px 8px;margin-bottom:5px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}
.cait-libcheck{display:flex;align-items:center;gap:7px;flex:1;min-width:0;cursor:pointer}
.cait-libcheck input{width:13px;height:13px;accent-color:var(--dsw-alias-brand-primary);flex:0 0 auto}
.cait-libmeta{display:flex;flex-direction:column;gap:1px;min-width:0}
.cait-libmeta strong{font-size:11.5px;font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-libmeta small{font-size:9.5px;color:var(--dsw-alias-label-secondary)}
.cait-libactions{display:flex;align-items:center;gap:4px;margin-left:auto;flex:0 0 auto}
.cait-librename{height:24px;font-size:11.5px;min-width:0;flex:1}
.cait-libdefault{display:inline-flex;align-items:center;gap:4px;font-size:9.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap;cursor:pointer}
.cait-libdefault input{width:11px;height:11px;accent-color:var(--dsw-alias-brand-primary)}
.cait-libdefault:has(input:checked){color:var(--dsw-alias-brand-primary);font-weight:650}
.cait-libcreate{display:flex;align-items:center;gap:5px;margin-top:8px}
.cait-libcreate .cait-input{height:27px;min-width:0;flex:1}
.cait-libcreate .cait-btn{height:27px;padding:0 8px;font-size:10px;flex:0 0 auto}
.cait-tabs{display:flex;flex-wrap:wrap;gap:4px;padding:7px 9px;border-bottom:1px solid var(--dsw-alias-border-l1);flex:0 0 auto}
.cait-tab{display:inline-flex;align-items:center;justify-content:center;gap:5px;flex:0 0 auto;white-space:nowrap;height:25px;padding:0 8px;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:10.5px;font-weight:500;letter-spacing:.015em}
.cait-tab:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,transparent)}
.cait-tab.active{background:var(--dsw-alias-bg-layer-1);border-color:transparent;color:var(--dsw-alias-brand-primary);font-weight:650;box-shadow:inset 0 -1.5px 0 0 color-mix(in srgb,var(--dsw-alias-brand-primary) 70%,transparent)}
.cait-tab:disabled{opacity:.45;cursor:not-allowed}
.cait-ai-bar-chip.is-disabled{opacity:.45}
.cait-usage:disabled{opacity:.5;cursor:not-allowed}

.cait-tab .cait-count{color:inherit;opacity:.72}
.cait-tab .cait-count-tm{color:var(--dsw-alias-state-business-primary,#4c8dff);opacity:.95}
.cait-tab .cait-count-glossary{color:var(--dsw-alias-state-warn-primary,#d9a441);opacity:.95}
.cait-tab .cait-count-qa{color:var(--dsw-alias-state-error-primary,#de5b56);opacity:.95}
.cait-tab.cait-tab-action{opacity:.9}
.cait-tab-open{margin-left:2px;font-size:11px;opacity:.65}

.cait-tabbody{flex:1;min-height:0;overflow-y:auto;padding:11px}
.cait-search{display:flex;align-items:center;gap:5px;height:30px;padding:0 4px 0 8px;margin-bottom:9px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary)}
.cait-search:focus-within{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,var(--dsw-alias-border-l1))}
.cait-search input{min-width:0;flex:1;height:100%;padding:0;border:0;outline:0;background:transparent;font-size:11.5px}
.cait-search input::placeholder{color:var(--dsw-alias-label-secondary)}
.cait-listhead{display:flex;align-items:center;justify-content:space-between;margin:3px 1px 7px;font-size:10px;font-weight:650;letter-spacing:.04em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}
.cait-card{margin-bottom:8px;padding:10px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-1);transition:border-color .12s,background .12s}
.cait-card:hover{border-color:var(--dsw-alias-border-l2)}
.cait-card-head{display:flex;align-items:center;gap:5px;margin-bottom:7px}
.cait-tmedit{display:flex;flex-direction:column;gap:6px;margin-top:3px}
.cait-tmedit-input{min-height:64px;font-size:11.5px}
.cait-score{display:inline-flex;align-items:center;height:18px;padding:0 6px;border-radius:5px;background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 13%,transparent);color:var(--dsw-alias-state-warn-primary);font-size:9.5px;font-weight:750;font-variant-numeric:tabular-nums}
.cait-score.exact{background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 13%,transparent);color:var(--dsw-alias-state-success-primary)}
.cait-score.context{background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 20%,transparent);color:var(--dsw-alias-state-success-primary)}
.cait-score.near_exact{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 13%,transparent);color:var(--dsw-alias-brand-primary)}
.cait-score.high_fuzzy{background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 13%,transparent);color:var(--dsw-alias-state-warn-primary)}
.cait-score.medium_fuzzy{background:color-mix(in srgb,var(--dsw-alias-state-idle-primary) 13%,transparent);color:var(--dsw-alias-state-idle-primary)}
.cait-score.low_fuzzy{background:color-mix(in srgb,var(--dsw-alias-label-secondary) 10%,transparent);color:var(--dsw-alias-label-secondary)}
.cait-score-label{font-size:9.5px;color:var(--dsw-alias-label-secondary)}
.cait-minibtn{margin-left:auto;height:23px;padding:0 7px;border:1px solid var(--dsw-alias-border-l1);border-radius:5px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:10px;font-weight:600}
.cait-minibtn:hover{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 8%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 30%,var(--dsw-alias-border-l1));color:var(--dsw-alias-brand-primary)}
/* AI 工作区动作按钮（复制/采纳/清除/回填）的胶囊描边：只作用于 .cait-ai-card，不动行内小图标 */
.cait-ai-card .cait-minibtn:not(.cait-copy-btn){height:26px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:14px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);font-size:11px;font-weight:600;letter-spacing:.02em;transition:background .15s ease,border-color .15s ease,color .15s ease,box-shadow .15s ease}
.cait-ai-card .cait-minibtn:not(.cait-copy-btn):hover{background:var(--dsw-alias-bg-layer-3);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 45%,var(--dsw-alias-border-l2));color:var(--dsw-alias-label-primary)}
.cait-ai-card .cait-minibtn:not(.cait-copy-btn):active{transform:translateY(1px);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 12%,var(--dsw-alias-bg-layer-3))}
.cait-ai-card .cait-minibtn:not(.cait-copy-btn):focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.cait-ai-card .cait-minibtn:not(.cait-copy-btn):disabled{opacity:.45;cursor:not-allowed;border-color:var(--dsw-alias-border-l1);background:transparent;color:var(--dsw-alias-label-secondary)}
.cait-ai-card .cait-minibtn:not(.cait-copy-btn):disabled:hover{background:transparent;border-color:var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}
.cait-ai-card .cait-minibtn:not(.cait-copy-btn):disabled:active{transform:none;background:transparent}
.cait-termmenu{position:fixed;z-index:60;min-width:200px;max-width:320px;padding:6px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2);box-shadow:0 16px 38px color-mix(in srgb,var(--dsw-alias-label-primary) 26%,transparent);color:var(--dsw-alias-label-primary)}
.cait-termmenu button{display:block;width:100%;height:auto;margin:0;padding:7px 9px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-primary);font-size:12px;font-weight:600;text-align:left;cursor:pointer}
.cait-termmenu button:hover:not(:disabled){background:color-mix(in srgb,var(--dsw-alias-brand-primary) 16%,transparent);color:var(--dsw-alias-brand-primary)}
.cait-termmenu button:disabled{color:var(--dsw-alias-label-secondary);opacity:.8;cursor:default}
.cait-termmenu .cait-hint{margin:5px 0 1px;padding:0 9px;text-align:left;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cait-card-source{margin:0 0 5px;font-size:11px;line-height:1.45;color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.cait-card-context{margin:0 0 5px;font-size:9.5px;line-height:1.5;color:var(--dsw-alias-label-secondary);opacity:.75;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cait-card-target{margin:0;font-size:12.5px;line-height:1.5;font-weight:500;overflow-wrap:anywhere}
.cait-tiny{font-size:10px}
.cait-muted{color:var(--dsw-alias-label-secondary)}
.cait-empty-note{padding:18px 10px;text-align:center;font-size:11px;line-height:1.6;color:var(--dsw-alias-label-secondary)}
.cait-panel-foot{display:flex;align-items:center;gap:5px;margin-top:10px;padding-top:9px;border-top:1px solid var(--dsw-alias-border-l1);flex-wrap:wrap}
.cait-panel-foot .cait-btn{height:26px;padding:0 7px;font-size:10px}
.cait-subhead{display:flex;align-items:center;justify-content:space-between;margin:2px 1px 7px;font-size:10px;font-weight:650;letter-spacing:.05em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}
.cait-subhead-actions{display:flex;align-items:center;gap:6px}
.cait-subhead-actions .cait-btn{height:26px;padding:0 9px;font-size:10.5px}
.cait-reviewmeta{display:flex;align-items:center;gap:8px;font-weight:500;letter-spacing:0;text-transform:none}
.cait-reviewlist{margin-top:10px;padding-top:8px;border-top:1px solid var(--dsw-alias-border-l1)}
.cait-reviewfilters{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.cait-filterchip{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:transparent;font-size:10.5px;color:var(--dsw-alias-label-secondary);cursor:pointer}
.cait-filterchip:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.cait-filterchip.active{border-color:var(--dsw-alias-state-business-primary,#4c8dff);background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4c8dff) 10%,transparent);color:var(--dsw-alias-label-primary)}
.cait-reviewstatus{display:inline-flex;align-items:center;padding:1px 6px;border-radius:999px;font-size:10px;border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}
.cait-reviewstatus.applied{border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 40%,var(--dsw-alias-border-l1));color:var(--dsw-alias-state-success-primary)}
.cait-reviewstatus.ignored{opacity:.65}
.cait-reviewrow.is-applied,.cait-reviewrow.is-ignored{opacity:.72;border-left-color:var(--dsw-alias-border-l1)}
.cait-reviewrow{display:flex;align-items:flex-start;gap:7px;width:100%;margin-bottom:6px;padding:7px 8px;border:1px solid var(--dsw-alias-border-l1);border-left:3px solid var(--dsw-alias-state-warn-primary);border-radius:7px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);text-align:left;cursor:pointer}
.cait-reviewrow:hover{background:var(--dsw-alias-bg-layer-2)}
.cait-reviewrow-index{min-width:18px;font-size:10px;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary);padding-top:2px}
.cait-reviewrow-body{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0;flex:1}
.cait-reviewrow-msg{font-size:11px;line-height:1.45;overflow-wrap:anywhere}
.cait-reviewrow-msg.high{color:var(--dsw-alias-state-error-primary)}
.cait-reviewrow-msg.medium{color:var(--dsw-alias-state-warn-primary)}
.cait-reviewrow-msg.low{color:var(--dsw-alias-label-secondary)}
.cait-term{padding:8px 9px;margin-bottom:6px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}
.cait-term-main{display:flex;align-items:baseline;gap:5px;min-width:0;font-size:11.5px}
.cait-term-main strong{font-weight:650;overflow-wrap:anywhere}
.cait-term-main span{color:var(--dsw-alias-label-secondary);overflow-wrap:anywhere}
.cait-term-arrow{flex:0 0 auto;color:var(--dsw-alias-label-secondary)}
.cait-term-actions{display:flex;align-items:center;gap:3px;margin-top:5px;justify-content:flex-end}
.cait-term-actions .cait-minibtn{margin-left:0}
.cait-deletebtn{width:22px;height:22px;border:1px solid transparent;border-radius:5px;background:transparent;color:var(--dsw-alias-label-secondary);display:inline-grid;place-items:center}
.cait-deletebtn:hover{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,transparent);color:var(--dsw-alias-state-error-primary)}
.cait-termform{display:flex;flex-direction:column;gap:6px;padding:9px;margin-bottom:9px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}
.cait-input{width:100%;height:29px;padding:0 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;outline:0;background:var(--dsw-alias-bg-base);font-size:11.5px}
.cait-input:focus{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,var(--dsw-alias-border-l1));box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent)}
.cait-termform .cait-btn{height:27px;font-size:10.5px}
.cait-formrow{display:flex;gap:5px}
.cait-formrow .cait-input{min-width:0}
.cait-mt-head{display:flex;align-items:center;justify-content:space-between;gap:7px;margin-bottom:9px}
.cait-mt-mode{display:inline-flex;align-items:center;height:19px;padding:0 6px;border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent);color:var(--dsw-alias-brand-primary);font-size:9.5px;font-weight:650}
.cait-mt-card{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 24%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-brand-primary) 4%,var(--dsw-alias-bg-layer-1))}
.cait-mt-text{margin:2px 0 8px;font-size:12.5px;line-height:1.6;overflow-wrap:anywhere}
.cait-mt-actions{display:flex;gap:5px;justify-content:flex-end}
.cait-mt-error{padding:8px;margin-bottom:8px;border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 30%,var(--dsw-alias-border-l1));border-radius:7px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 7%,transparent);color:var(--dsw-alias-state-error-primary);font-size:10.5px;line-height:1.5}
.cait-mt-hint{margin-top:9px;font-size:10px;line-height:1.55;color:var(--dsw-alias-label-secondary)}
.cait-ai-block{margin-bottom:14px}
.cait-ai-block:last-of-type{margin-bottom:10px}
.cait-ai-title{display:flex;align-items:center;gap:6px;margin-bottom:3px;font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}
.cait-ai-title .cait-linkbtn{margin-left:auto;text-transform:none;letter-spacing:0}
.cait-score.risk{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 13%,transparent);color:var(--dsw-alias-state-error-primary)}
.cait-review-paste,.cait-review-edit{width:100%;margin:2px 0 8px;font-size:12px;line-height:1.55;resize:vertical}
.cait-review-paste{min-height:38px}
.cait-review-edit{min-height:74px}
.cait-paneljump{display:flex;align-items:center;justify-content:flex-end;margin-top:1px}
.cait-empty{display:grid;place-items:center;min-height:0;overflow-y:auto;padding:34px 28px}
.cait-empty-inner{width:min(680px,100%);padding:6px 0 20px}
.cait-empty-nav{display:flex;gap:7px;justify-content:flex-end;margin-bottom:12px}
.cait-kicker{display:inline-flex;align-items:center;gap:6px;height:22px;padding:0 8px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 22%,var(--dsw-alias-border-l1));border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 7%,transparent);color:var(--dsw-alias-brand-primary);font-size:10px;font-weight:700;letter-spacing:.08em}
.cait-empty h1{margin:13px 0 7px;font-size:25px;line-height:1.24;letter-spacing:-.025em;font-weight:680}
.cait-empty .cait-lede{margin:0 0 16px;font-size:12.5px;line-height:1.65;color:var(--dsw-alias-label-secondary);max-width:590px}
.cait-features{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin-bottom:17px}
.cait-feature{padding:9px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}
.cait-feature strong{display:flex;align-items:center;gap:5px;font-size:11px;font-weight:650}
.cait-feature span{display:block;margin-top:2px;font-size:10px;color:var(--dsw-alias-label-secondary)}
.cait-docform{padding:14px;border:1px solid var(--dsw-alias-border-l1);border-radius:11px;background:var(--dsw-alias-bg-layer-1)}
.cait-segmented{display:flex;gap:3px;padding:3px;margin-bottom:11px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-base)}
.cait-segmented button{flex:1;height:27px;border:0;border-radius:5px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:11px;font-weight:550}
.cait-segmented button.active{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);box-shadow:0 1px 3px color-mix(in srgb,var(--dsw-alias-label-primary) 12%,transparent)}
.cait-field{display:flex;flex-direction:column;gap:4px;margin-bottom:9px}
.cait-fieldhead{display:flex;align-items:baseline;justify-content:space-between;gap:8px}
.cait-fieldhead>span{font-size:10px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.cait-fieldreset{font-size:10px;padding:1px 0}
.cait-fieldhint{margin:0;font-size:9.5px;line-height:1.5;color:var(--dsw-alias-label-tertiary)}
.cait-field>span{font-size:10px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.cait-field .cait-input,.cait-field select{height:30px}
.cait-grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.cait-formtext{width:100%;min-height:122px;resize:vertical;padding:9px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;outline:0;background:var(--dsw-alias-bg-base);font-size:12px;line-height:1.55}
.cait-formtext:focus{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,var(--dsw-alias-border-l1));box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent)}
.cait-drop{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:112px;padding:15px;border:1.5px dashed var(--dsw-alias-border-l2);border-radius:8px;background:color-mix(in srgb,var(--dsw-alias-bg-base) 55%,transparent);color:var(--dsw-alias-label-secondary);text-align:center;cursor:pointer;transition:border-color .12s,background .12s}
.cait-drop:hover{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,var(--dsw-alias-border-l2));background:color-mix(in srgb,var(--dsw-alias-brand-primary) 4%,transparent)}
.cait-drop strong{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11.5px;color:var(--dsw-alias-label-primary)}
.cait-drop span{font-size:10px}
.cait-formfoot{display:flex;align-items:center;gap:8px;margin-top:11px}
.cait-formfoot .cait-muted{font-size:9.5px}
.cait-formfoot .cait-btn{margin-left:auto}
.cait-linkbtn{border:0;background:transparent;color:var(--dsw-alias-brand-primary);font-size:11px;font-weight:600;padding:3px 0}
.cait-linkbtn:hover{text-decoration:underline}
.cait-linkbtn.active{color:var(--dsw-alias-label-primary);text-decoration:none}
.cait-demo-row{display:flex;align-items:center;gap:8px;margin-top:11px;font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.cait-overlay{position:absolute;inset:0;z-index:20;display:grid;place-items:center;padding:18px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 22%,transparent);backdrop-filter:blur(2px)}
.cait-modal{width:min(530px,100%);max-height:92%;overflow:auto;border:1px solid var(--dsw-alias-border-l1);border-radius:13px;background:var(--dsw-alias-bg-layer-2);box-shadow:0 18px 55px color-mix(in srgb,var(--dsw-alias-label-primary) 22%,transparent)}
.cait-modal-wide{width:min(620px,100%)}
.cait-modal-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px 11px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.cait-modal-head h3{margin:0;font-size:14px;font-weight:650}
.cait-modal-body{padding:14px 16px 16px}
.cait-gate-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0 4px}
.cait-gate-card{display:flex;flex-direction:column;gap:8px;min-width:0;padding:10px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1)}
.cait-gate-card.is-active{border-color:color-mix(in oklab, var(--dsw-alias-brand-primary) 55%, transparent)}
.cait-gate-card.is-idle{opacity:.62}
.cait-gate-foot{display:flex;align-items:center;gap:12px;margin-top:12px}
.cait-gate-hint{flex:1;font-size:11px;color:var(--dsw-alias-label-secondary)}
.cait-gate-foot .cait-modal-actions{margin:0;flex:none}
.cait-gate-head{font-size:11px;font-weight:600;letter-spacing:.02em;color:var(--dsw-alias-label-secondary)}
.cait-gate-list{display:flex;flex-direction:column;gap:6px;max-height:210px;overflow:auto}
.cait-gate-item{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2);color:inherit;font:inherit;font-size:12px;cursor:pointer;text-align:left}
.cait-gate-item:hover{background:var(--dsw-alias-bg-layer-3)}
.cait-gate-item.is-active{border-color:color-mix(in oklab, var(--dsw-alias-brand-primary) 60%, transparent);background:var(--dsw-alias-bg-layer-3)}
.cait-gate-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-gate-count{flex:none;font-size:11px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-gate-empty{margin:0;font-size:11px;color:var(--dsw-alias-label-secondary)}
.cait-modal-actions{display:flex;align-items:center;justify-content:flex-end;gap:7px;margin-top:14px}
.cait-confirm-check{display:inline-flex;align-items:center;gap:7px;margin:10px 0 2px;font-size:11.5px;color:var(--dsw-alias-label-secondary);cursor:pointer;user-select:none}
.cait-confirm-check input{width:13px;height:13px;accent-color:var(--dsw-alias-brand-primary)}
.cait-confirm-text{margin:0;font-size:12px;line-height:1.65;color:var(--dsw-alias-label-secondary)}
.cait-modal-hint{margin:0;font-size:11px;line-height:1.6;color:var(--dsw-alias-label-secondary)}
.cait-modal-project{display:inline-flex;align-items:center;gap:6px;margin:0 0 10px;padding:4px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary)}
.cait-dropzone{display:block}
.cait-drop.is-disabled{opacity:.55;cursor:not-allowed}
.cait-import-progress{margin-top:10px}
.cait-import-bar{height:6px;border-radius:999px;background:var(--dsw-alias-bg-layer-2);overflow:hidden}
.cait-import-bar i{display:block;height:100%;border-radius:999px;background:var(--dsw-alias-brand-primary);transition:width .18s ease}
.cait-import-line{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:6px;font-size:11.5px;color:var(--dsw-alias-label-secondary)}
.cait-linkbtn.is-danger{color:var(--dsw-alias-label-error,#d9534f)}
.cait-import-list{margin-top:10px;display:flex;flex-direction:column;gap:6px;max-height:220px;overflow:auto}
.cait-import-row{display:flex;align-items:center;gap:8px}
.cait-import-row input[type=checkbox]{flex:none}
.cait-import-rename{flex:1;min-width:0;height:30px;font-size:12px}
.cait-import-lang{flex:none;font-size:11.5px;opacity:.8;white-space:nowrap}
.cait-import-lang em{margin-left:4px;font-style:normal;opacity:.7}
.cait-import-warn{flex:none;font-size:11.5px;color:#f0a04b;white-space:nowrap}
.cait-modal-hint.is-warn{color:var(--dsw-alias-state-warn-label, #c58a2a)}
.cait-export-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:12px}
.cait-export-item{display:flex;align-items:flex-start;gap:8px;padding:9px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);text-align:left;color:var(--dsw-alias-label-primary)}
.cait-export-item:hover{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 45%,var(--dsw-alias-border-l1));background:color-mix(in srgb,var(--dsw-alias-brand-primary) 5%,var(--dsw-alias-bg-layer-1))}
.cait-export-item span{display:flex;flex-direction:column;gap:1px;min-width:0}
.cait-export-item strong{font-size:11px;font-weight:600}
.cait-export-item small{font-size:9.5px;color:var(--dsw-alias-label-secondary)}
.cait-settings-section{padding:10px 0 3px;border-top:1px solid var(--dsw-alias-border-l1)}
.cait-settings-section:first-of-type{padding-top:0;border-top:0}
.cait-settings-title{margin:0 0 8px;font-size:10.5px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}
.cait-checkline{display:flex;align-items:center;gap:6px;font-size:10.5px;color:var(--dsw-alias-label-secondary);margin-top:5px}
.cait-range{width:100%;accent-color:var(--dsw-alias-brand-primary)}
.cait-center{display:flex;align-items:center;justify-content:center;gap:9px;height:100%;color:var(--dsw-alias-label-secondary);font-size:12px}
.cait-spinner{display:inline-block;width:13px;height:13px;border:1.6px solid color-mix(in srgb,currentColor 25%,transparent);border-top-color:currentColor;border-radius:50%;animation:cait-spin .7s linear infinite;flex:0 0 auto}
@keyframes cait-spin{to{transform:rotate(360deg)}}
.cait-toast{position:absolute;left:50%;bottom:20px;z-index:30;display:flex;align-items:center;gap:7px;max-width:min(520px,90%);padding:8px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2);box-shadow:0 8px 28px color-mix(in srgb,var(--dsw-alias-label-primary) 18%,transparent);color:var(--dsw-alias-label-primary);font-size:11.5px;transform:translateX(-50%);animation:cait-toast-in .16s ease}
.cait-toast-success svg{color:var(--dsw-alias-state-success-primary)}
.cait-toast-error svg{color:var(--dsw-alias-state-error-primary)}
.cait-toast-info svg{color:var(--dsw-alias-brand-primary)}
@keyframes cait-toast-in{from{opacity:0;transform:translate(-50%,4px)}to{opacity:1;transform:translate(-50%,0)}}
.cait-errorcard{width:min(430px,100%);padding:18px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);text-align:center}
.cait-errorcard p{margin:0 0 11px;font-size:12px;color:var(--dsw-alias-label-secondary);line-height:1.6}
.cait-viewtabs{display:flex;align-items:center;gap:2px;padding:2px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);flex:0 0 auto}
.cait-viewtab{height:25px;padding:0 11px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:11.5px;font-weight:550;white-space:nowrap}
.cait-viewtab:hover{color:var(--dsw-alias-label-primary)}
.cait-viewtab.active{background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);box-shadow:0 0 0 1px var(--dsw-alias-border-l1) inset}
.cait-rail-goto{display:flex;align-items:center;gap:5px;margin-top:8px}
.cait-goto-input{width:100%;min-width:0;height:26px;padding:0 7px;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;outline:0;background:var(--dsw-alias-bg-base);font-size:11px;font-variant-numeric:tabular-nums}
.cait-goto-input:focus{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,var(--dsw-alias-border-l1))}
.cait-goto-input.bad{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}
.cait-gotobtn{display:inline-grid;place-items:center;width:26px;height:26px;padding:0;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);flex:0 0 auto}
.cait-gotobtn:hover:not(:disabled){color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l2)}
.cait-rail-page{display:flex;align-items:center;gap:6px;padding:8px 10px;border-top:1px solid var(--dsw-alias-border-l1);flex:0 0 auto}
.cait-pagebtn{display:inline-grid;place-items:center;width:24px;height:24px;padding:0;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);flex:0 0 auto}
.cait-pagebtn:hover:not(:disabled){color:var(--dsw-alias-label-primary);border-color:var(--dsw-alias-border-l2)}
.cait-pageinfo{flex:1;min-width:0;text-align:center;font-size:10.5px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cait-pagesize{height:24px;padding:0 3px;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;background:var(--dsw-alias-bg-layer-1);font-size:10.5px;flex:0 0 auto}
.cait-libpage{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}
.cait-libpage-head{display:flex;align-items:center;gap:12px;padding:10px 16px;border-bottom:1px solid var(--dsw-alias-border-l1);flex:0 0 auto}
.cait-libtabs{display:flex;align-items:center;gap:2px;padding:2px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}
.cait-libtabs-item{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 12px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:11.5px;font-weight:550}
.cait-libtabs-item:hover{color:var(--dsw-alias-label-primary)}
.cait-libtabs-item.active{background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);box-shadow:0 0 0 1px var(--dsw-alias-border-l1) inset}
.cait-libtabs-count{font-size:10px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-libhint{margin-left:auto;font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.cait-libpage-body{flex:1;min-height:0;display:grid;grid-template-columns:224px minmax(0,1fr);overflow:hidden}
.cait-liblist{display:flex;flex-direction:column;min-height:0;overflow-y:auto;padding:8px;gap:2px;border-right:1px solid var(--dsw-alias-border-l1);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 45%,var(--dsw-alias-bg-base))}
.cait-liblist-head{padding:3px 5px 7px;font-size:10px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}
.cait-librow{display:flex;align-items:center;gap:6px;padding:5px 5px;border-radius:6px}
.cait-librow:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 5%,transparent)}
.cait-librow.scoped{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 9%,transparent)}
.cait-libname{display:flex;align-items:center;gap:6px;min-width:0;flex:1;padding:0;border:0;background:transparent;color:var(--dsw-alias-label-primary);font-size:11.5px;text-align:left}
.cait-libname-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-libcount{font-size:9.5px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-libmounted{font-size:8px;color:var(--dsw-alias-brand-primary);line-height:1}
.cait-libactions{display:flex;align-items:center;gap:2px;margin-left:auto;flex:0 0 auto;opacity:.55}
.cait-librow:hover .cait-libactions{opacity:1}
.cait-libnew{display:flex;align-items:center;gap:4px;margin-top:8px;padding-top:8px;border-top:1px solid var(--dsw-alias-border-l1)}
.cait-libnew input{min-width:0;flex:1;height:25px;padding:0 7px;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;outline:0;background:var(--dsw-alias-bg-base);font-size:11px}
.cait-libmain{display:flex;flex-direction:column;min-width:0;min-height:0;overflow:hidden}
.cait-libtoolbar{display:flex;align-items:center;gap:6px;padding:9px 12px 6px;flex-wrap:wrap;flex:0 0 auto}
.cait-libsearch{display:flex;align-items:center;gap:6px;min-width:150px;flex:1;height:29px;padding:0 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-secondary)}
.cait-libsearch input{min-width:0;flex:1;border:0;outline:0;background:transparent;font-size:11.5px;color:var(--dsw-alias-label-primary)}
.cait-liblang{height:29px;padding:0 7px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-1);font-size:11px;flex:0 0 auto;min-width:132px;max-width:280px}
.cait-liblang:disabled{opacity:.65}
.cait-exportfmt{height:26px;padding:0 4px;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;background:var(--dsw-alias-bg-layer-1);font-size:11px;flex:0 0 auto}
.cait-libwrite{display:inline-flex;align-items:center;gap:5px;flex:0 0 auto;font-size:10.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.cait-libwritelabel{font-size:10.5px;color:var(--dsw-alias-label-secondary)}
.cait-libscope{display:flex;align-items:center;gap:4px;padding:0 12px 8px;flex-wrap:wrap;flex:0 0 auto}
.cait-libtable-wrap{flex:1;min-height:0;overflow:auto;padding:0 12px}
.cait-libtable{width:100%;border-collapse:collapse;table-layout:fixed}
.cait-libtable th{position:sticky;top:0;z-index:1;padding:6px 8px;border-bottom:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base);text-align:left;font-size:10px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}
.cait-libtable td{padding:6px 8px;border-bottom:1px solid color-mix(in srgb,var(--dsw-alias-border-l1) 55%,transparent);font-size:11.5px;vertical-align:top;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-libtable tbody tr{cursor:pointer}
.cait-libtable tbody tr:hover{background:color-mix(in srgb,var(--dsw-alias-label-primary) 4%,transparent)}
.cait-libtable tbody tr.active{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 9%,transparent)}
.cait-libtable td.note,.cait-libtable td.lang,.cait-libtable td.ctx{color:var(--dsw-alias-label-secondary)}
.cait-libtable td.ctx{font-size:10.5px}  
.cait-libtable th:nth-child(1),.cait-libtable td:nth-child(1){width:30%}
.cait-libtable th:nth-child(2),.cait-libtable td:nth-child(2){width:28%}
.cait-libpage-bar{border-top:1px solid var(--dsw-alias-border-l1);padding:7px 12px}
.cait-libdetail-body{display:block;max-height:min(62vh,520px);overflow-y:auto}
.cait-libdetail-title{display:flex;align-items:center;justify-content:space-between;gap:8px;position:sticky;top:0;z-index:2;padding:2px 0 8px;font-size:10px;font-weight:650;letter-spacing:.06em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 45%,var(--dsw-alias-bg-base))}
.cait-libdetail-close{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;padding:0;border:1px solid transparent;border-radius:5px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
.cait-libdetail-close:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.cait-libform{display:flex;flex-direction:column;gap:4px}
.cait-libform label{font-size:10.5px;color:var(--dsw-alias-label-secondary);margin-top:5px}
.cait-libinput{width:100%;min-height:28px;padding:6px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:6px;outline:0;background:var(--dsw-alias-bg-base);font-size:11.5px;line-height:1.5;resize:vertical}
.cait-libinput:focus{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 55%,var(--dsw-alias-border-l1))}
.cait-libcheck{display:flex;align-items:center;gap:6px;margin-top:8px;font-size:11px;color:var(--dsw-alias-label-primary)}
.cait-libnote{margin:6px 0 0;font-size:10px;line-height:1.5;color:var(--dsw-alias-label-secondary)}
.cait-libform-actions{display:flex;align-items:center;gap:6px;position:sticky;bottom:0;margin:11px -12px -14px;padding:9px 12px 12px;background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 45%,var(--dsw-alias-bg-base));border-top:1px solid var(--dsw-alias-border-l1)}
.cait-libform-actions .cait-btn{flex:1}
.cait-batchbtn-plain{border-style:dashed}
.cait-batchbtn-danger{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 35%,var(--dsw-alias-border-l1))}
.cait-batchbtn-danger:hover:not(:disabled){border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}
.cait-alignpage{display:flex;flex-direction:column;gap:10px;flex:1;min-height:0;padding:12px 14px 14px;overflow:auto}
.cait-alignhead{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap}
.cait-alignhead h2{margin:0 0 3px;font-size:13.5px;font-weight:600;color:var(--dsw-alias-label-primary)}
.cait-alignactions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.cait-alignactions .cait-libinput{width:170px;min-height:28px;height:28px;flex:0 0 auto}
.cait-alignfiles{display:flex;gap:8px;flex-wrap:wrap}
.cait-alignfile{display:flex;align-items:center;gap:8px;padding:7px 9px;border:1px dashed var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);min-width:0;flex:1 1 300px}
.cait-alignlabel{font-size:10px;letter-spacing:.04em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);flex:0 0 auto}
.cait-alignname{font-size:11.5px;color:var(--dsw-alias-label-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.cait-alignname.empty{color:var(--dsw-alias-label-secondary)}
.cait-alignmeta{font-size:10px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;flex:0 0 auto}
.cait-alignstats{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:11px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-alignstats .cait-btn{margin-left:auto}
.cait-alignwarn{color:var(--dsw-alias-state-warn-primary,#d9a441)}
.cait-aligntable-wrap{flex:1;min-height:0;overflow:auto;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-base)}
.cait-aligntable td{vertical-align:top;font-size:11.5px;line-height:1.55}
.cait-aligntable tr.included{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 4%,transparent)}
.cait-aligntable td:first-child{width:28px}
.cait-aligntable td:nth-child(4){width:74px}
.cait-aligntable td:nth-child(5){width:86px;white-space:nowrap}
.cait-confidence{display:inline-block;padding:1px 6px;border-radius:999px;font-size:10px;font-variant-numeric:tabular-nums;border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}
.cait-confidence.high{border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 45%,transparent);color:var(--dsw-alias-state-success-primary)}
.cait-confidence.low{border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary,#d9a441) 45%,transparent);color:var(--dsw-alias-state-warn-primary,#d9a441)}
.cait-alignmissing{color:var(--dsw-alias-label-secondary)}
.cait-alignrow-actions{display:flex;gap:2px;justify-content:flex-end}
.cait-termpanel{border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-1);padding:9px 10px;max-height:46vh;display:flex;flex-direction:column;gap:7px}
.cait-termpanel-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.cait-termpanel-head strong{font-size:12px;color:var(--dsw-alias-label-primary)}
.cait-termpanel-actions{margin-left:auto;display:flex;gap:6px}
.cait-termlist{overflow:auto;display:flex;flex-direction:column;gap:3px}
.cait-termrow{display:flex;align-items:center;gap:7px;padding:3px 4px;border-radius:6px;font-size:11.5px}
.cait-termrow.picked{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 6%,transparent)}
.cait-termname{font-family:var(--cait-mono,ui-monospace,monospace);color:var(--dsw-alias-label-primary);min-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-termcount{font-size:10px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums;flex:0 0 auto}
.cait-termtarget{flex:1;min-width:120px;min-height:24px;height:24px}
.cait-usage{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:11.5px;font-variant-numeric:tabular-nums;white-space:nowrap}
.cait-usage:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.cait-usage strong{font-weight:650;color:var(--dsw-alias-label-primary)}
.cait-usage em{font-style:normal;font-size:11px;color:var(--dsw-alias-label-secondary);padding-left:5px;margin-left:5px;border-left:1px solid var(--dsw-alias-border-l1)}
.cait-usage-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:2px 0 12px}
.cait-usage-cell{padding:9px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1)}
.cait-usage-cell span{display:block;font-size:10.5px;line-height:1.4;color:var(--dsw-alias-label-secondary)}
.cait-usage-cell strong{display:block;margin-top:3px;font-size:15px;font-weight:650;line-height:1.3;font-variant-numeric:tabular-nums}
.cait-usage-rows{display:flex;flex-direction:column;gap:4px;max-height:180px;overflow:auto}
.cait-usage-row{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:6px;background:var(--dsw-alias-bg-layer-1);font-size:11.5px;line-height:1.45;font-variant-numeric:tabular-nums}
.cait-usage-row span{min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-usage-row em{flex:0 0 auto;font-style:normal;font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.cait-usage-empty{margin:0;font-size:12px;line-height:1.6;color:var(--dsw-alias-label-secondary)}
.cait-doc-back{flex:0 0 auto;display:inline-flex;align-items:center;gap:5px;height:26px;max-width:180px;padding:0 9px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);font-size:11px}
.cait-doc-back:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.cait-doc-back span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-projpage{display:flex;flex-direction:column;gap:10px;height:100%;min-height:0;overflow:auto;padding:14px 18px 22px}
.cait-proj-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.cait-proj-body{display:grid;grid-template-columns:minmax(180px,208px) minmax(0,1fr);gap:12px;align-items:start}
.cait-proj-list{display:flex;flex-direction:column;gap:8px;min-width:0}
.cait-proj-new{display:flex;flex-direction:column;gap:6px}
.cait-proj-items{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:3px;max-height:calc(100vh - 210px);overflow:auto}
.cait-proj-item{display:flex;flex-direction:column;gap:2px;width:100%;text-align:left;padding:6px 9px;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--dsw-alias-label-primary)}
.cait-proj-item:hover{background:var(--dsw-alias-bg-layer-2)}
.cait-proj-item.is-active{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 40%,transparent);background:color-mix(in srgb,var(--dsw-alias-brand-primary) 6%,transparent)}
.cait-proj-item-title{display:flex;align-items:flex-start;gap:6px;min-width:0}
.cait-proj-item-name{font-size:11.5px;font-weight:600;line-height:1.35;overflow-wrap:anywhere}
.cait-proj-tag{flex:0 0 auto;padding:1px 6px;border-radius:999px;border:1px solid var(--dsw-alias-border-l1);font-size:9.5px;line-height:1.5;color:var(--dsw-alias-label-secondary)}
.cait-proj-item-meta{font-size:10px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-proj-detail{display:flex;flex-direction:column;gap:12px;min-width:0}
.cait-proj-hero{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;flex-wrap:wrap;padding:13px 15px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1)}
.cait-proj-hero-main{display:flex;flex-direction:column;gap:5px;min-width:0}
.cait-proj-meta{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:11.5px;color:var(--dsw-alias-label-secondary)}
.cait-proj-meta b{font-weight:600;margin-right:4px;opacity:.72}
.cait-proj-hero-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.cait-panel{display:flex;flex-direction:column;gap:8px;padding:12px 14px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1)}
.cait-panel-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.cait-panel-toggle{display:inline-flex;align-items:center;gap:7px;padding:0;border:0;background:transparent;color:var(--dsw-alias-label-primary);cursor:pointer;text-align:left}
.cait-panel-toggle.is-static{cursor:default}
.cait-panel-caret{width:9px;font-size:10px;color:var(--dsw-alias-label-secondary)}
.cait-panel-title{font-size:14px;font-weight:650}
.cait-panel-count{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 6px;border-radius:999px;font-size:11px;font-weight:600;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-3)}
.cait-panel-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.cait-panel-body{display:flex;flex-direction:column;gap:8px}
.cait-panel-sub{margin:6px 0 0;font-size:12px;font-weight:600;color:var(--dsw-alias-label-secondary)}
.cait-menu{position:relative;display:inline-flex}
.cait-btn.is-mini.is-icon{width:24px;padding:0;justify-content:center}
.cait-menu-pop{width:184px;position:absolute;right:0;top:calc(100% + 4px);z-index:80;min-width:170px;padding:4px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2);box-shadow:0 10px 26px rgba(0,0,0,.3)}
.cait-menu-item{display:flex;align-items:center;gap:7px;width:100%;padding:6px 8px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-primary);font-size:12px;text-align:left;cursor:pointer}
.cait-menu-item:hover{background:var(--dsw-alias-bg-layer-3)}
.cait-menu-item.is-danger{color:var(--dsw-alias-state-error-primary)}
.cait-menu-group{padding:6px 8px 3px;color:var(--dsw-alias-label-tertiary);font-size:10px;font-weight:600;letter-spacing:.04em;text-transform:uppercase}
.cait-menu-sep{height:1px;margin:4px 6px;background:var(--dsw-alias-border-l1)}
.cait-menu-item>span:last-child{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-menu-caret{font-size:9px;color:var(--dsw-alias-label-secondary)}
.cait-menu-dots{font-size:14px;line-height:1}
.cait-btn.is-mini{height:22px;padding:0 7px;font-size:11px;gap:4px}
.cait-table.cait-proj-table td{padding:7px 10px;font-size:12px}
.cait-table.cait-proj-table th{white-space:nowrap}
.cait-proj-namecell{vertical-align:middle;max-width:100%}
.cait-table.cait-proj-table td{vertical-align:middle}
.cait-proj-seq{width:34px;text-align:right;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums}
.cait-proj-pick{width:34px;text-align:center}
.cait-proj-pick input{width:13px;height:13px;accent-color:var(--dsw-alias-brand-primary);cursor:pointer}
.cait-batchbar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:0 0 8px;padding:5px 8px;border-radius:9px;border:1px solid var(--dsw-alias-line-strong);background:var(--dsw-alias-bg-layer-1)}
.cait-batchcount{margin-right:auto;font-size:11.5px;font-weight:600;color:var(--dsw-alias-label-primary)}
.cait-home-undo{display:flex;align-items:center;gap:8px;margin:6px 0 0}
.cait-import-hint{display:flex;align-items:center;gap:6px;margin:0 0 8px;font-size:11px;color:#f0a04b}
.cait-import-hint .cait-minibtn{margin-left:auto}
.cait-proj-search{display:flex;align-items:center;gap:8px;margin:0 0 8px;padding:0 2px}
.cait-search-input{flex:1 1 auto;min-width:0;height:28px;padding:0 10px;border-radius:7px;border:1px solid var(--dsw-alias-line-strong);background:var(--dsw-alias-bg-layer-1);color:inherit;font-size:12px}
.cait-search-clear{display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border:0;border-radius:5px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
.cait-search-clear:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.cait-seg-same{display:inline-flex;align-items:center;justify-content:center;min-width:15px;height:14px;padding:0 3px;border-radius:3px;background:rgba(240,160,75,.16);color:#f0a04b;font-size:9px;font-weight:700;line-height:1}
/* 1.2.56：插件内所有滚动区统一用主题色，深色底与白底都能看清（验收第 4 条）。 */
.cait-root,.cait-root *{scrollbar-width:thin;scrollbar-color:var(--dsw-alias-line-strong) transparent}
.cait-root ::-webkit-scrollbar{width:10px;height:10px}
.cait-root ::-webkit-scrollbar-track{background:transparent}
.cait-root ::-webkit-scrollbar-thumb{border-radius:6px;background:var(--dsw-alias-line-strong);border:2px solid transparent;background-clip:content-box}
.cait-root ::-webkit-scrollbar-thumb:hover{background:var(--dsw-alias-label-secondary);border:2px solid transparent;background-clip:content-box}
.cait-root ::-webkit-scrollbar-corner{background:transparent}
.cait-same-lang{color:#f0a04b;border-color:rgba(240,160,75,.5);background:rgba(240,160,75,.12)}
.cait-same-hint{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:6px 0;padding:6px 10px;border-radius:8px;background:rgba(240,160,75,.1);border:1px solid rgba(240,160,75,.35);font-size:12px;color:#f0c58b}
.cait-same-hint .cait-minibtn{margin-left:auto}
.cait-proj-rowactions{flex-wrap:wrap;row-gap:4px}
.cait-proj-table{width:100%;table-layout:fixed;border-collapse:collapse}
.cait-table.cait-proj-table th{font-size:12px;font-weight:600;letter-spacing:.01em;text-transform:none;text-align:left;padding:8px 10px;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);border-bottom:1px solid var(--dsw-alias-border-l2,var(--dsw-alias-border-l1))}
.cait-table.cait-proj-table td{text-align:left;border-bottom:1px solid var(--dsw-alias-border-l2,var(--dsw-alias-border-l1))}
.cait-table.cait-proj-table th+th,.cait-table.cait-proj-table td+td{border-left:1px solid var(--dsw-alias-border-l1)}
.cait-table.cait-proj-table th:last-child,.cait-table.cait-proj-table td:last-child{border-right:none}
.cait-confirm{display:inline-flex;gap:6px;align-items:center}
.cait-btn.is-danger{color:var(--dsw-alias-label-error,#d9534f);border-color:color-mix(in srgb,var(--dsw-alias-label-error,#d9534f) 55%,transparent);background:color-mix(in srgb,var(--dsw-alias-label-error,#d9534f) 10%,transparent)}
.cait-btn.is-danger:hover{background:color-mix(in srgb,var(--dsw-alias-label-error,#d9534f) 20%,transparent);border-color:var(--dsw-alias-label-error,#d9534f)}
.cait-proj-title{font-size:17px;font-weight:650;line-height:1.3}
.cait-proj-docname{font-size:13px;font-weight:600;white-space:normal;word-break:break-word;text-align:left;max-width:100%}
.cait-format-tag{display:inline-flex;align-items:center;height:16px;margin-left:4px;padding:0 5px;border-radius:4px;border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-tertiary);font-size:9.5px;font-weight:600;letter-spacing:.02em;line-height:1;vertical-align:middle;white-space:nowrap}
.cait-name-dot{display:inline-block;width:6px;height:6px;margin-left:5px;border-radius:50%;background:#f0a04b;vertical-align:middle}

.cait-dupes{display:flex;flex-direction:column;gap:12px;max-height:360px;overflow:auto;margin-top:8px}
.cait-dupes-group{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:8px 10px}
.cait-dupes-name{font-size:12.5px;font-weight:600;color:var(--dsw-alias-label-primary);margin-bottom:6px}
.cait-dupes-row{display:flex;gap:10px;align-items:baseline;padding:3px 0;font-size:12px;color:var(--dsw-alias-label-secondary)}
.cait-dupes-row span:first-child{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cait-proj-progress{display:flex;align-items:center;gap:8px;justify-content:center}
.cait-proj-progress .cait-proj-bar{width:90px}
.cait-proj-percent{min-width:32px;font-size:11px;color:var(--dsw-alias-label-secondary)}
.cait-proj-row{cursor:pointer}
.cait-proj-row:hover td{background:var(--dsw-alias-bg-layer-2)}
.cait-proj-detail .cait-formrow{flex-wrap:wrap}
.cait-proj-detail .cait-formrow .cait-field{flex:1 1 150px;margin-bottom:0}
.cait-proj-detail-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}
.cait-proj-title{display:flex;align-items:center;gap:6px;font-size:13.5px;font-weight:650}
.cait-proj-head-actions,.cait-proj-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.cait-proj-tablewrap{overflow:auto;border:1px solid var(--dsw-alias-border-l1);border-radius:8px}
.cait-proj-tablewrap .cait-table{margin:0}
.cait-proj-table td{vertical-align:middle}
.cait-format-btn{gap:4px;min-width:52px;justify-content:center}
.cait-format-btn .cait-menu-caret{font-size:9px}
.cait-proj-bar{display:block;height:4px;width:110px;border-radius:3px;overflow:hidden;background:var(--dsw-alias-bg-layer-3);margin-bottom:2px}
.cait-proj-bar span{display:block;height:100%;background:var(--dsw-alias-brand-primary);transition:width .2s ease}
.cait-proj-rowactions{display:inline-flex;align-items:center;gap:4px}
.cait-proj-status{display:inline-flex;align-items:center;padding:2px 7px;border-radius:999px;font-size:10px;line-height:1.5;white-space:nowrap;border:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary)}
.cait-proj-status.is-done{color:var(--dsw-alias-state-success-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-success-primary) 35%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 10%,transparent)}
.cait-proj-status.is-translated{color:var(--dsw-alias-state-business-primary,#4c8dff);border-color:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4c8dff) 35%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4c8dff) 10%,transparent)}
.cait-proj-status.is-incomplete{color:var(--dsw-alias-state-warn-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 35%,transparent);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 10%,transparent)}
.cait-table{width:100%;border-collapse:collapse;font-size:11px;line-height:1.45}
.cait-table th,.cait-table td{padding:5px 8px;border-bottom:1px solid var(--dsw-alias-border-l1);text-align:left;white-space:nowrap}
.cait-table th{font-size:10px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-1)}
.cait-table tbody tr:last-child td{border-bottom:0}
.cait-table tr.is-current td{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 4%,transparent)}
/* 表头保持不换行，正文单元格允许换行；必须写在 .cait-table td 之后才不被覆盖（1.2.42）。 */
.cait-table.cait-proj-table td{white-space:normal;word-break:break-word;text-align:left}
.cait-proj-table .cait-linkbtn{white-space:normal;text-align:left;word-break:break-word}
.cait-checks{display:flex;flex-wrap:wrap;gap:6px 14px}
.cait-check{display:inline-flex;align-items:center;gap:5px;font-size:11px;color:var(--dsw-alias-label-primary)}
.cait-proj-alldocs{display:flex;flex-direction:column;gap:8px;min-width:0}
.cait-proj-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.cait-proj-toolbar .cait-input{max-width:260px;height:26px}
.cait-proj-movesel{height:24px;font-size:10.5px;max-width:130px}
.cait-report-pick{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.cait-proj-addmore{margin:4px 0 0}
.cait-proj-addmore summary{display:flex;align-items:center;gap:5px;cursor:pointer;font-size:13px;font-weight:500;color:var(--dsw-alias-label-primary)}
.cait-check.is-disabled{opacity:.55}
.cait-pick-pair{font-style:normal;font-size:11.5px;opacity:.75}
.cait-pick-pair.is-warn{color:#f0a04b;opacity:1}
.cait-proj-picklist{display:flex;flex-direction:column;gap:4px;max-height:220px;overflow:auto;margin:8px 0}
.cait-section-title{margin:8px 0 2px;font-size:10px;letter-spacing:.05em;text-transform:uppercase;color:var(--dsw-alias-label-secondary)}
.cait-check-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px;max-height:180px;overflow:auto}
.cait-check-list li{display:flex;align-items:center;gap:6px}
.cait-time-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px;max-height:150px;overflow:auto;font-size:11px;color:var(--dsw-alias-label-secondary)}
.cait-time-list li{display:flex;align-items:center;gap:6px;justify-content:space-between}
.cait-field textarea.cait-input{height:auto;min-height:44px;resize:vertical}
.cait-proj-analysis{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:11px;color:var(--dsw-alias-label-secondary)}
.cait-proj-dirty{font-size:10.5px;color:var(--dsw-alias-state-warn-primary)}
/* —— 欢迎页 —— */
button.cait-brand{background:none;border:0;padding:0;cursor:pointer;text-align:left;color:inherit;font:inherit}
button.cait-brand:hover .cait-brand-text strong{color:var(--dsw-alias-state-business-primary,#4c8dff)}
button.cait-brand.active .cait-brand-text strong{color:var(--dsw-alias-state-business-primary,#4c8dff)}
.cait-home{flex:1 1 auto;min-height:0;overflow:auto;padding:22px 26px 30px;display:flex;flex-direction:column;gap:14px;max-width:1080px;width:100%;margin:0 auto}
.cait-home-hero{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap}
.cait-home-herotext{display:flex;flex-direction:column;gap:4px;min-width:0}
.cait-home-title{margin:0;font-size:19px;font-weight:700}
.cait-home-sub{margin:0;font-size:12px;color:var(--dsw-alias-label-secondary)}
.cait-home-stats{display:flex;gap:14px;margin-top:4px;font-size:11px;color:var(--dsw-alias-label-secondary)}
.cait-home-resume{display:inline-flex;align-items:center;gap:6px;max-width:340px;height:30px;padding:0 11px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:11.5px;font-weight:600;cursor:pointer}
.cait-home-resume span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-home-resume:hover:not(:disabled){border-color:var(--dsw-alias-state-business-primary,#4c8dff)}
.cait-home-resume:disabled{opacity:.55;cursor:default}
.cait-home-card{border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);padding:14px 15px;display:flex;flex-direction:column;gap:9px}
.cait-home-cardhead{margin:0;font-size:12.5px;font-weight:600}
.cait-home-starthead{display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:space-between}
.cait-home-textarea{height:132px;resize:vertical;font-family:var(--cait-mono,ui-monospace,monospace);font-size:12px}
.cait-home-drop{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;height:132px;border:1px dashed var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-2);color:inherit;font:inherit;cursor:pointer}
.cait-home-drop.is-over,.cait-home-drop:hover:not(:disabled){border-color:var(--dsw-alias-state-business-primary,#4c8dff);background:var(--dsw-alias-bg-layer-3)}
.cait-home-drop strong{font-size:12.5px;max-width:84%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-home-actions{justify-content:space-between;align-items:center;gap:10px}
.cait-home-extras{display:flex;align-items:center;gap:12px}
.cait-home-work{gap:6px}
.cait-home-workhead{display:flex;align-items:center;gap:8px}
.cait-home-workhead .cait-linkbtn{margin-left:auto}
.cait-home-count{font-size:10.5px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-home-worklist{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:1px}
.cait-home-workrow{display:grid;grid-template-columns:52px minmax(0,1fr) 84px 96px 66px;align-items:center;gap:10px;width:100%;padding:7px 8px;border:0;border-radius:7px;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}
.cait-home-workrow:hover{background:var(--dsw-alias-bg-layer-3)}
.cait-home-kind{display:inline-flex;align-items:center;justify-content:center;height:19px;border-radius:5px;font-size:10px;font-weight:600}
.cait-home-kind.is-project{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 15%,transparent);color:var(--dsw-alias-brand-primary)}
.cait-home-kind.is-doc{background:color-mix(in srgb,var(--dsw-alias-state-business-primary,#4c8dff) 15%,transparent);color:var(--dsw-alias-state-business-primary,#4c8dff)}
.cait-home-workname{font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-home-bar{height:4px;border-radius:999px;background:var(--dsw-alias-bg-layer-3);overflow:hidden}
.cait-home-bar i{display:block;height:100%;border-radius:999px;background:var(--dsw-alias-brand-primary)}
.cait-home-workmeta{font-size:10.5px;color:var(--dsw-alias-label-secondary);text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-home-worktime{font-size:10px;color:var(--dsw-alias-label-secondary);text-align:right;white-space:nowrap}
.cait-field-sm{flex:0 1 108px}
.cait-proj-docactions{display:flex;gap:6px;margin:0 0 6px}
.cait-proj-row{cursor:pointer}
.cait-proj-row:hover{background:var(--dsw-alias-bg-layer-3)}
.cait-proj-updated{font-size:11px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.cait-lib-error{gap:8px;flex-direction:column;align-items:center}
/* —— 渲染出错时的兜底 —— */
.cait-crash{display:flex;flex-direction:column;gap:10px;padding:18px;height:100%;overflow:auto;font-size:12px}
.cait-crash-title{margin:0;font-size:14px;font-weight:700;color:var(--dsw-alias-state-error-primary)}
.cait-crash-hint{margin:0;color:var(--dsw-alias-label-secondary)}
.cait-crash-detail{margin:0;padding:10px;max-height:46vh;overflow:auto;font-family:var(--cait-mono,ui-monospace,monospace);font-size:10.5px;line-height:1.5;white-space:pre-wrap;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-2)}
@media(max-width:1180px){.cait-main{grid-template-columns:minmax(0,1fr) 308px}.cait-body{grid-template-columns:218px minmax(0,1fr)}.cait-editor-col{padding:18px 20px 34px}.cait-actions .cait-btn-label{display:none}.cait-actions .cait-btn{padding:0 8px}.cait-libpage-body{grid-template-columns:196px minmax(0,1fr)}.cait-proj-body{grid-template-columns:180px minmax(0,1fr)}}
@media(max-width:940px){.cait-topbar{flex-wrap:wrap}.cait-body{grid-template-columns:190px minmax(0,1fr)}.cait-main{grid-template-columns:minmax(0,1fr)}.cait-cat{border-left:0;border-top:1px solid var(--dsw-alias-border-l1);max-height:43%;min-height:210px}.cait-features{grid-template-columns:1fr}.cait-docbar{display:flex;order:3;flex:1 1 100%;padding:7px 0 0;border-left:0;border-top:1px solid var(--dsw-alias-border-l1)}}
@media(max-width:700px){.cait-body{grid-template-columns:minmax(0,1fr)}.cait-rail{display:none}.cait-editor-col{padding:14px}.cait-topbar{padding:9px 10px}.cait-export-grid{grid-template-columns:1fr}.cait-home-workrow{grid-template-columns:52px minmax(0,1fr) 66px}.cait-home-bar,.cait-home-workmeta{display:none}}
/* AI 工作区：预翻译 / 重译 / 审校三张卡片 */
.cait-ai-col{display:flex;flex-direction:column;gap:10px;overflow-y:auto}
.cait-ai-card{padding:10px 11px}
.cait-ai-card:not(.is-open) > *:not(.cait-ai-title){display:none}
.cait-card-toggle{display:inline-flex;align-items:center;gap:6px;flex:1;min-width:0;margin:-5px -4px;padding:5px 4px;border:0;border-radius:6px;background:none;text-align:left;user-select:none;color:var(--dsw-alias-label-primary,#e8e8e8);font:inherit;cursor:pointer}
.cait-card-pill{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:14px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary,#e8e8e8);font-size:12.5px;font-weight:700;letter-spacing:.02em;text-transform:none;transition:background .15s ease,border-color .15s ease,box-shadow .15s ease,transform .15s ease}
.cait-card-toggle:hover .cait-card-pill{background:var(--dsw-alias-bg-layer-3);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary,#7aa2f7) 45%,var(--dsw-alias-border-l2))}
.cait-card-toggle:active .cait-card-pill{transform:translateY(1px)}
.cait-card-toggle:focus-visible{outline:none}
.cait-card-toggle:focus-visible .cait-card-pill{outline:2px solid var(--dsw-alias-brand-primary,#7aa2f7);outline-offset:1px}
.cait-caret{display:inline-block;font-size:9px;color:var(--dsw-alias-label-secondary,#9a9a9a);transition:transform .15s ease}
.cait-caret.is-open{transform:rotate(90deg)}
.cait-card-label{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-ai-grow{flex:1}
.cait-ai-tools{display:inline-flex;gap:6px;align-items:center}
.cait-ai-run{width:100%;justify-content:center;margin-top:8px}
.cait-ai-settings{display:flex;flex-direction:column;gap:12px;padding:10px 12px;overflow-y:auto}
.cait-ai-toggle{display:flex;align-items:center;gap:8px;font-size:12px;margin:5px 0}
.cait-ai-context{width:88px}
.cait-ai-foot{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.cait-review-result{display:flex;flex-direction:column;gap:6px;margin-top:8px}
.cait-copy-btn{height:20px;min-width:20px;padding:0 4px}
/* —— 翻译预设对话框：归纳入口与冲突选择 —— */
.cait-preset-learn{display:flex;flex-direction:column;gap:8px;padding:10px 12px;margin-bottom:10px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-1)}
.cait-learn-modes{display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;align-self:flex-start;max-width:100%;box-sizing:border-box;padding:5px;border:1px solid var(--dsw-alias-border-l1);border-radius:26px;background:var(--dsw-alias-bg-base)}
.cait-learn-help-btn{margin-left:auto;height:24px;padding:0 8px;font-size:11.5px;gap:4px}
.cait-learn-help{padding:10px 12px;margin:2px 0 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:9px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:11.5px;line-height:1.7}
.cait-learn-help strong{display:block;margin-bottom:4px;color:var(--dsw-alias-label-primary);font-size:12px}
.cait-learn-help p{margin:0 0 5px}
.cait-learn-help .cait-btn{margin-top:2px}
.cait-learn-title{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;font-size:12px;font-weight:600;color:var(--dsw-alias-label-primary)}
.cait-learn-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.cait-learn-actions .cait-learn-go{margin-left:auto}
.cait-learn-hint{margin:0;line-height:1.45}
.cait-learn-lists{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.cait-learn-lists:has(.cait-learn-side:only-child){grid-template-columns:1fr}
.cait-learn-side{display:flex;flex-direction:column;gap:6px;min-width:0;padding:9px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1)}
.cait-learn-side-label{font-size:11px;font-weight:700;letter-spacing:.02em;color:var(--dsw-alias-label-tertiary)}
.cait-learn-files{display:flex;flex-direction:column;gap:4px;min-width:0}
.cait-learn-file{display:flex;align-items:center;gap:6px;min-width:0;padding:3px 6px;border:1px solid var(--dsw-alias-border-l1);border-radius:7px;background:var(--dsw-alias-bg-layer-2)}
.cait-learn-file-name{min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11.5px;color:var(--dsw-alias-label-secondary)}
.cait-learn-file-x{border:0;background:transparent;color:var(--dsw-alias-label-tertiary);font-size:13px;line-height:1;cursor:pointer;padding:0 2px}
.cait-learn-file-x:hover{color:var(--dsw-alias-state-error-primary)}
.cait-learn-merge{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.cait-learn-side .cait-learn-btn{align-self:flex-start}
.cait-chipbtn{appearance:none;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);border-radius:18px;padding:5px 12px;font-size:11.5px;font-weight:500;line-height:1.3;cursor:pointer;transition:background .15s ease,color .15s ease,border-color .15s ease,box-shadow .15s ease}
.cait-chipbtn:hover:not(:disabled){border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 35%,var(--dsw-alias-border-l2));color:var(--dsw-alias-label-primary)}
.cait-chipbtn.is-active{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 20%,transparent);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 62%,transparent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--dsw-alias-brand-primary) 32%,transparent);color:var(--dsw-alias-brand-primary);font-weight:600}
.cait-chipbtn:disabled{opacity:.55;cursor:not-allowed}
.cait-learn-modes .cait-chipbtn{border-radius:20px}
.cait-preset-conflicts{display:flex;flex-direction:column;gap:6px;padding:10px 12px;margin-bottom:10px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 26%,var(--dsw-alias-border-l1));border-radius:12px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 7%,transparent)}
.cait-conflict-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.cait-conflict-label{min-width:72px;font-weight:600;font-size:11.5px}
.cait-preset-summary{display:flex;flex-direction:column;gap:4px}
.cait-preset-line{font-size:12px;color:var(--dsw-alias-label-secondary)}
.cait-preset-line b{color:var(--dsw-alias-label-primary);font-weight:600;margin-right:4px}
.cait-preset-meta{font-size:11px;color:var(--dsw-alias-label-tertiary)}
.cait-preset-loading{display:flex;flex-direction:column;align-items:center;gap:10px;padding:36px 0 40px}
.cait-conflict-diff{display:flex;flex-direction:column;gap:8px;margin:10px 0 4px;max-height:280px;overflow-y:auto}
.cait-conflict-warn{margin:8px 0 0;padding:8px 10px;border-radius:7px;border:1px solid color-mix(in oklab, var(--dsw-alias-state-error-primary) 34%, transparent);background:color-mix(in oklab, var(--dsw-alias-state-error-primary) 10%, transparent);color:var(--dsw-alias-label-primary);font-size:11.5px;line-height:1.5}
.cait-btn-danger{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in oklab, var(--dsw-alias-state-error-primary) 45%, transparent)}
.cait-btn-danger:hover{background:color-mix(in oklab, var(--dsw-alias-state-error-primary) 14%, transparent);border-color:color-mix(in oklab, var(--dsw-alias-state-error-primary) 60%, transparent)}
.cait-conflict-diffrow{display:grid;grid-template-columns:82px minmax(0,1fr) 18px minmax(0,1fr);gap:8px;align-items:start;font-size:12px}
.cait-conflict-field{color:var(--dsw-alias-label-secondary)}
.cait-conflict-before{color:var(--dsw-alias-label-tertiary);text-decoration:line-through}
.cait-conflict-after{color:var(--dsw-alias-label-primary)}
.cait-conflict-before,.cait-conflict-after{overflow:hidden;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical}
.cait-conflict-arrow{color:var(--dsw-alias-label-tertiary);text-align:center}


.cait-preset-filegroup { display: flex; gap: 8px; flex-wrap: wrap; margin-right: auto; }
.cait-preset-imported { display: flex; flex-direction: column; gap: 2px; margin: 8px 0 2px; }

/* AI 控制台：一个弹窗、两个作用域。表单紧凑，避免在 720px 高的宿主里滚动。 */
.cait-ai-console{display:flex;flex-direction:column;gap:14px}
.cait-ai-tabs{display:flex;gap:6px;flex-wrap:wrap}
.cait-ai-banner{margin:0;font-size:11.5px;line-height:1.6;color:var(--dsw-alias-label-secondary);background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:8px 10px}
.cait-ai-section{display:flex;flex-direction:column;gap:8px}
.cait-ai-section-head{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.cait-ai-section-head strong{font-size:12px;font-weight:600;color:var(--dsw-alias-label-primary)}
.cait-ai-section-head span{font-size:11px;color:var(--dsw-alias-label-tertiary)}
.cait-ai-row{display:grid;grid-template-columns:74px minmax(0,1fr) minmax(0,1fr) 78px auto;gap:8px;align-items:center}
.cait-ai-row.is-locked .cait-ai-label{color:var(--dsw-alias-label-tertiary)}
.cait-ai-row.is-locked .cait-input:disabled{opacity:.55;cursor:not-allowed}
.cait-ai-chip{grid-column:5;justify-self:start;font-size:10.5px;line-height:1;padding:5px 8px;border-radius:999px;border:1px solid var(--dsw-alias-state-warn-primary);color:var(--dsw-alias-state-warn-label);background:var(--dsw-alias-bg-layer-2);white-space:nowrap}
.cait-ai-context-row{grid-template-columns:74px 64px auto 64px auto}
.cait-ai-label{font-size:11.5px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.cait-ai-hint{font-size:11px;color:var(--dsw-alias-label-tertiary);margin:0}
.cait-ai-temp{text-align:center}
.cait-ai-num{width:100%;text-align:center}
.cait-ai-checks{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.cait-ai-check{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;color:var(--dsw-alias-label-secondary);cursor:pointer}
.cait-ai-loading{display:flex;flex-direction:column;align-items:center;gap:10px;padding:36px 0 40px;color:var(--dsw-alias-label-secondary);font-size:12px}
.cait-ai-error{font-size:11.5px;color:var(--dsw-alias-state-error-primary);margin:0}
.cait-ai-preview{display:flex;flex-direction:column;gap:6px}
.cait-ai-preview-meta{font-size:11px;color:var(--dsw-alias-label-tertiary)}
.cait-ai-preview pre{margin:0;max-height:220px;overflow:auto;padding:10px 12px;border-radius:8px;background:var(--dsw-alias-bg-layer-2);border:1px solid var(--dsw-alias-border-l1);font-size:11.5px;line-height:1.6;white-space:pre-wrap;word-break:break-word;color:var(--dsw-alias-label-primary)}

/* 指令条左侧的方框标签，与工具条里的其它方框同高同色。 */
.cait-ai-bar-chip{display:inline-flex;align-items:center;height:22px;padding:0 8px;border-radius:7px;border:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-layer-2);font-size:10.5px;font-weight:600;letter-spacing:.02em;color:var(--dsw-alias-label-primary);white-space:nowrap}
.cait-ai-foot{display:flex;align-items:center;gap:8px;margin-top:10px}
.cait-ai-foot-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:1;justify-content:flex-end}
.cait-ai-foot-spacer{flex:1}
.cait-ai-foot-hint{margin:10px 0 0;font-size:11px;color:var(--dsw-alias-label-secondary)}
.cait-ai-help{display:flex;flex-direction:column;gap:10px;padding:4px 2px 12px}
.cait-ai-help p{margin:0;font-size:12.5px;line-height:1.65;color:var(--dsw-alias-label-secondary)}
.cait-modal-actions.is-wrap{flex-wrap:wrap;gap:8px}

.cait-exit{color:var(--dsw-alias-label-secondary)}
.cait-exit:hover{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in srgb,var(--dsw-alias-state-error-primary) 40%,var(--dsw-alias-border-l1))}

/* 品牌名在句子里单独成节点，字重与颜色和正文区分开。 */
.cait-brand-inline{font-weight:650;letter-spacing:.02em;color:var(--dsw-alias-label-primary)}
/* AI 助理顶部：先说明这次对话围绕哪一句，避免“我读的是第几段”这类误解。 */
.cait-ai-segctx{display:flex;flex-direction:column;gap:4px;margin:0 0 10px;padding:8px 10px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2)}
.cait-ai-segctx-head{font-size:11px;color:var(--dsw-alias-label-tertiary)}
.cait-ai-segctx-src{margin:0;font-size:12.5px;line-height:1.55;color:var(--dsw-alias-label-primary);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.cait-ai-segctx-target{margin:0;font-size:11.5px;line-height:1.55;color:var(--dsw-alias-label-secondary);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cait-ai-segctx-label{margin-right:6px;color:var(--dsw-alias-label-tertiary)}

.cait-tipwrap { position: relative; display: inline-flex; flex-direction: column; align-items: flex-start; gap: 6px; }
.cait-tipbtn {
  display: inline-flex; align-items: center; gap: 5px; height: 24px; padding: 0 9px;
  border-radius: 12px; font-size: 11px; font-weight: 700; cursor: pointer;
  color: color-mix(in oklab, var(--dsw-alias-state-warn-primary) 88%, var(--dsw-alias-label-primary));
  border: 1px solid color-mix(in oklab, var(--dsw-alias-state-warn-primary) 52%, transparent);
  background: color-mix(in oklab, var(--dsw-alias-state-warn-primary) 12%, transparent);
}
.cait-tipbtn:hover, .cait-tipbtn.is-open {
  background: color-mix(in oklab, var(--dsw-alias-state-warn-primary) 20%, transparent);
  border-color: color-mix(in oklab, var(--dsw-alias-state-warn-primary) 70%, transparent);
}
.cait-tipbody {
  max-width: 300px; padding: 9px 11px; border-radius: 9px; font-size: 11.5px; line-height: 1.55;
  color: var(--dsw-alias-label-primary);
  border: 1px solid color-mix(in oklab, var(--dsw-alias-state-warn-primary) 34%, transparent);
  background: var(--dsw-alias-bg-layer-2, #1e1e1e);
  white-space: pre-line;
}
.cait-tipbody p { margin: 0; color: var(--dsw-alias-label-secondary); }
.cait-ai-bar-chip {
  color: color-mix(in oklab, var(--dsw-alias-state-error-primary) 82%, white);
  border-color: color-mix(in oklab, var(--dsw-alias-state-error-primary) 50%, transparent);
  background: color-mix(in oklab, var(--dsw-alias-state-error-primary) 14%, transparent);
}
.cait-ai-bar-open {
  color: color-mix(in oklab, var(--dsw-alias-state-error-primary) 82%, white);
  border-color: color-mix(in oklab, var(--dsw-alias-state-error-primary) 46%, transparent);
}
.cait-ai-bar-open:hover {
  background: color-mix(in oklab, var(--dsw-alias-state-error-primary) 16%, transparent);
  border-color: color-mix(in oklab, var(--dsw-alias-state-error-primary) 66%, transparent);
}
.cait-modal.is-ai .cait-modal-head h3::before {
  content: ''; display: inline-block; width: 8px; height: 8px; margin-right: 7px;
  border-radius: 50%; vertical-align: 1px;
  background: var(--dsw-alias-state-error-primary);
}


.cait-toast-action {
  margin-left: 6px;
  padding: 2px 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 6px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.cait-toast-action:hover { background: var(--dsw-alias-bg-layer-3); }
.cait-backfill p { margin: 0 0 12px; line-height: 1.7; }

.cait-preset-fold {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  margin: 4px 0 8px;
  padding: 7px 10px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}
.cait-preset-fold-meta { margin-left: auto; font-weight: 400; font-size: 11px; color: var(--dsw-alias-label-tertiary); }
.cait-field-card{display:flex;flex-direction:column;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;margin:0 0 8px;overflow:hidden;background:var(--dsw-alias-bg-layer-2)}
.cait-field-head{display:flex;align-items:center;gap:8px;width:100%;padding:8px 10px;background:transparent;border:0;text-align:left;cursor:pointer;color:var(--dsw-alias-label-primary);font-size:12.5px;font-weight:700}
.cait-field-head:hover{background:var(--dsw-alias-bg-layer-3)}
.cait-field-title{white-space:nowrap}
.cait-field-summary{margin-left:auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;font-weight:500;color:var(--dsw-alias-label-tertiary)}
.cait-field-body{padding:0 10px 10px}
.cait-formgrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 10px;margin:10px 0}
.cait-field-check{display:flex;align-items:center;gap:8px;margin:6px 0 2px}
.cait-field-check input{width:14px;height:14px;accent-color:var(--cait-primary,#5b8cff)}
.cait-input-static{display:flex;align-items:center;height:30px;font-size:12px;opacity:.85}
.cait-quote-summary{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px}
.cait-quote-summary > span:first-child{margin-right:auto;font-weight:600}
.cait-quote-pick{display:grid;gap:4px;max-height:220px;overflow:auto;margin:6px 0 10px}
.cait-quote-pickrow{display:flex;align-items:center;gap:8px;font-size:12px}
.cait-quote-pickname{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-quote-pickwords{flex:0 0 auto;color:var(--dsw-alias-label-tertiary);font-variant-numeric:tabular-nums}
.cait-quote-result{margin-top:10px}
.cait-quote-head{margin-bottom:4px;font-size:11px;color:var(--dsw-alias-label-tertiary)}
.cait-quote-rows{display:grid;gap:2px}
.cait-quote-row{display:grid;grid-template-columns:minmax(0,1fr) auto 118px;gap:10px;align-items:center;padding:4px 0;border-bottom:1px dashed var(--dsw-alias-border-l1);font-size:12px}
.cait-quote-rowname{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cait-quote-rowcount{white-space:nowrap;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}
.cait-quote-rowsub{text-align:right;white-space:nowrap;font-weight:600;font-variant-numeric:tabular-nums}
.cait-quote-total{display:flex;justify-content:flex-end;margin-top:8px;font-size:13px;font-weight:600;font-variant-numeric:tabular-nums}
.cait-field-body .cait-textarea{min-height:64px;max-height:180px;overflow:auto;padding:8px 10px;border-radius:8px;font-size:12px;line-height:1.65;resize:vertical}
.cait-preset-conflict-head{display:flex;align-items:flex-start;gap:10px;margin-bottom:2px}
.cait-preset-conflict-head .cait-mt-hint{flex:1 1 auto;margin:0}
.cait-preset-diff-all{flex:none;padding:3px 9px;font-size:11px}
.cait-preset-diff-btn{color:var(--dsw-alias-brand-primary);border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 42%,var(--dsw-alias-border-l2))}
.cait-overlay.is-nested{z-index:60}
.cait-preset-diff-modal .cait-modal-body{display:flex;flex-direction:column;gap:12px}
.cait-preset-diff-group{display:flex;flex-direction:column;gap:6px}
.cait-preset-diff-group-title{font-size:12px;font-weight:700;color:var(--dsw-alias-label-primary)}
.cait-preset-diff-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.cait-preset-diff-pane-wrap{display:flex;flex-direction:column;gap:4px;min-width:0}
.cait-preset-diff-pane-title{font-size:11px;font-weight:600;color:var(--dsw-alias-label-tertiary)}
.cait-preset-diff-pane{max-height:150px;overflow:auto;white-space:pre-wrap;word-break:break-word;padding:8px 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-layer-2);font-size:12px;line-height:1.65}
.cait-preset-diff-list{display:flex;flex-direction:column;gap:4px;max-height:210px;overflow:auto}
.cait-preset-diff-item{display:flex;align-items:flex-start;gap:8px;padding:5px 8px;border-radius:7px;font-size:11.5px;line-height:1.6}
.cait-preset-diff-item.is-before{background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 10%,transparent)}
.cait-preset-diff-item.is-after{background:color-mix(in srgb,var(--dsw-alias-state-success-primary) 12%,transparent)}
.cait-preset-diff-tag{flex:none;font-size:10.5px;font-weight:700;color:var(--dsw-alias-label-tertiary)}
.cait-preset-diff-text{min-width:0;word-break:break-word}
.cait-preset-diff-same{font-size:12px;color:var(--dsw-alias-label-tertiary)}
.cait-preset-clear { display: flex; align-items: center; gap: 8px; margin-top: 6px; }
.cait-preset-clear .cait-clear-warn { color: var(--dsw-alias-state-error-primary); font-size: 11.5px; }

.cait-preset-learn.is-collapsed > *:not(.cait-learn-title) {
  display: none;
}
.cait-learn-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-weight: 650;
  cursor: pointer;
}
.cait-learn-toggle:hover {
  color: var(--dsw-alias-brand-primary);
}

.cait-inbox-intro {
  margin-top: 8px;
  padding: 10px 12px;
  border: 1px solid var(--dsw-alias-state-warn-primary);
  border-radius: 10px;
  background: color-mix(in oklab, var(--dsw-alias-state-warn-primary) 8%, transparent);
  font-size: 12px;
  line-height: 1.6;
}
.cait-inbox-intro p { margin: 0; }
.cait-inbox-can { margin-top: 4px !important; color: var(--dsw-alias-label-primary); }
.cait-inbox-cannot { color: var(--dsw-alias-label-secondary); }
`

// Every fixed pixel length scales through --cait-u; see helpers.js.
const CSS_SCALED = scaleCssLengths(CSS, CAIT_UNIT_VAR)

export { CSS, CSS_SCALED }
