/* Habillage des pictogrammes : conserve les libellés, les gestionnaires et le texte d'origine. */
(() => {
  const root = document.documentElement;
  const symbols = {
    "🏀": ["bauble", ""],
    "🎯": ["wreath", ""],
    "🏆": ["gift", "🎁"],
    "📊": ["snowman", "⛄"],
    "🪑": ["elf", "🧝"],
    "✨": ["star", "🌟"],
    "👤": ["santa", "🎅"],
    "📘": ["scroll", "📜"],
    "📱": ["deer", "🦌"]
  };
  const emoji = /([🏀🎯🏆📊🪑✨👤📘📱]\uFE0F?)/gu;
  const excluded = "script,style,input,textarea,select,option,pre,code,svg,template,[contenteditable],.fk7-season-icon";
  function enabled(){ return root.dataset.fk7Theme === "noel"; }
  function decorate(node){
    if (!node.isConnected || !node.parentElement || node.parentElement.closest(excluded)) return;
    const parts = node.data.split(emoji);
    if (parts.length === 1) return;
    const fragment = document.createDocumentFragment();
    for (const part of parts) {
      if (!part) continue;
      const key = part.replace(/\uFE0F/g, "");
      const symbol = Object.hasOwn(symbols, key) ? symbols[key] : null;
      if (!symbol) { fragment.append(document.createTextNode(part)); continue; }
      const span = document.createElement("span");
      span.className = "fk7-season-icon";
      span.dataset.fk7Kind = symbol[0];
      span.dataset.noelIcon = symbol[1];
      const classic = document.createElement("span");
      classic.className = "fk7-icon-classic";
      classic.textContent = part;
      span.append(classic);
      fragment.append(span);
    }
    node.replaceWith(fragment);
  }
  function scan(node){
    if (!enabled() || !node.isConnected) return;
    if (node.nodeType === Node.TEXT_NODE) { decorate(node); return; }
    if (node.nodeType !== Node.ELEMENT_NODE || node.closest(excluded)) return;
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    const nodes=[];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(decorate);
  }
  function start(){
    const body = document.body;
    if (!body) return;
    let active = false;
    const observer = new MutationObserver(records => {
      if (!enabled()) return;
      for (const r of records) {
        if (r.type === "characterData") scan(r.target);
        else r.addedNodes.forEach(scan);
      }
    });
    function refresh(){
      if (enabled() && !active) {
        active = true;
        scan(body);
        observer.observe(body, {childList:true, subtree:true, characterData:true});
      } else if (!enabled() && active) {
        active = false;
        observer.disconnect();
        // Restaure les nœuds texte à l'identique, sans changer les éléments porteurs.
        body.querySelectorAll(".fk7-season-icon").forEach(span => {
          span.replaceWith(document.createTextNode(span.textContent));
        });
      }
    }
    new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:["data-fk7-theme"]});
    refresh();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",start,{once:true});
  else start();
})();
