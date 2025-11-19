
(function(){
  'use strict'

  // Mock JSON dataset
  const campaigns = [
    { id:'c1', campaignName:'D2C CTO Automation', persona:'CTO', industry:'D2C', subject:'Cut cart abandonment by 23% — quick audit', openRate:28, sqlRate:3, dropOffReason:'Low trust at technical stage — heavy buzzwords, light proof', messageSummary:'Technical automation pitch, lacking concrete case proofs', tags:['Authority','Social Proof'] },
    { id:'c2', campaignName:'Pharma COO Compliance', persona:'COO', industry:'Pharma', subject:'Reduce deviation risk — free deviation checklist', openRate:22, sqlRate:2, dropOffReason:'Overloaded messaging — too dense', messageSummary:'Full-technical whitepaper ask, needs simplification', tags:['Reciprocity'] },
    { id:'c3', campaignName:'Construction MSME Outreach', persona:'CEO', industry:'Construction', subject:'5-minute site productivity wins', openRate:31, sqlRate:7, dropOffReason:'Weak CTA — generic next-step', messageSummary:'Practical wins but unclear next step', tags:['Scarcity'] }
  ]

  // Cached DOM
  const personaFilter = document.getElementById('personaFilter')
  const industryFilter = document.getElementById('industryFilter')
  const campaignList = document.getElementById('campaignList')
  const searchInput = document.getElementById('searchInput')
  const modal = document.getElementById('modal')
  const modalTitle = document.getElementById('modalTitle')
  const modalBody = document.getElementById('modalBody')
  const modalClose = document.getElementById('modalClose')
  const auditBtn = document.getElementById('auditBtn')
  const mobileNavBtn = document.getElementById('mobileNavBtn')
  const mobileNav = document.getElementById('mobileNav')

  // Utilities
  const el = (tag, attrs={}, children=[]) => { const $=document.createElement(tag); Object.entries(attrs).forEach(([k,v])=>{ if(k==='class') $.className=v; else if(k.startsWith('data-')) $.setAttribute(k,v); else if(k==='html') $.innerHTML=v; else $.setAttribute(k,v)}); if(typeof children==='string') $.textContent=children; else (children||[]).forEach(c=>$.appendChild(c)); return $ }
  const escapeHtml = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')

  // Populate filters
  const personas = Array.from(new Set(campaigns.map(c=>c.persona)))
  const industries = Array.from(new Set(campaigns.map(c=>c.industry)))
  personas.forEach(p=> personaFilter.appendChild(el('option',{value:p},[document.createTextNode(p)])))
  industries.forEach(i=> industryFilter.appendChild(el('option',{value:i},[document.createTextNode(i)])))

  // Render function
  function render(list){
    campaignList.innerHTML=''
    if(list.length===0){ campaignList.appendChild(el('p',{class:'muted'},['No campaigns match the filters.'])); return }
    list.forEach(c=>{
      const card = el('article',{class:'campaign-card', 'aria-label':c.campaignName})
      card.appendChild(el('h4',{},[document.createTextNode(c.campaignName)]))
      const meta = el('div',{class:'card-meta'})
      meta.innerHTML = `<span class="pill">${escapeHtml(c.persona)}</span><span class="pill">${escapeHtml(c.industry)}</span>`
      card.appendChild(meta)
      card.appendChild(el('p',{class:'headline'},[document.createTextNode(c.subject)]))
      card.appendChild(el('p',{class:'muted'},[document.createTextNode(c.messageSummary)]))
      card.appendChild(el('p',{class:'card-meta'},[document.createTextNode(`Open: ${c.openRate}%  •  SQL: ${c.sqlRate}%`)]))

      const actions = el('div',{class:'card-actions'})
      const detBtn = el('button',{class:'btn small', 'data-id':c.id, 'aria-label':'Details'},['Details'])
      const fixBtn = el('button',{class:'btn small btn-primary', 'data-action':'audit','data-id':c.id},['Suggest Fix'])
      actions.appendChild(detBtn); actions.appendChild(fixBtn)
      card.appendChild(actions)
      campaignList.appendChild(card)
    })
  }

  // Initial render
  render(campaigns)

  // Filters
  function applyFilters(){
    const p = personaFilter.value, i = industryFilter.value, q = searchInput.value.trim().toLowerCase()
    let out = campaigns.slice()
    if(p!=='all') out = out.filter(x=>x.persona===p)
    if(i!=='all') out = out.filter(x=>x.industry===i)
    if(q) out = out.filter(x=> x.subject.toLowerCase().includes(q) || x.messageSummary.toLowerCase().includes(q))
    render(out)
  }
  personaFilter.addEventListener('change', applyFilters)
  industryFilter.addEventListener('change', applyFilters)
  searchInput.addEventListener('input', debounce(applyFilters, 180))

  // Debounce utility
  function debounce(fn, wait){ let t; return function(...a){ clearTimeout(t); t=setTimeout(()=>fn.apply(this,a), wait) }}

  // Event delegation for campaign actions
  campaignList.addEventListener('click', (e)=>{
    const btn = e.target.closest('button'); if(!btn) return
    const id = btn.dataset.id
    if(btn.dataset.action==='audit'){
      const c = campaigns.find(x=>x.id===id); showAudit(c); return
    }
    const c = campaigns.find(x=>x.id===id); showDetails(c)
  })

  // Modal handlers
  function openModal(title, bodyHtml){ modalTitle.textContent=title; modalBody.innerHTML=bodyHtml; modal.setAttribute('aria-hidden','false'); modal.style.display='grid'; document.body.style.overflow='hidden'; }
  function closeModal(){ modal.setAttribute('aria-hidden','true'); modal.style.display='none'; modalTitle.textContent=''; modalBody.innerHTML=''; document.body.style.overflow=''; }
  modalClose.addEventListener('click', closeModal)
  window.addEventListener('keydown', (e)=>{ if(e.key==='Escape' && modal.getAttribute('aria-hidden')==='false') closeModal() })

  function showDetails(c){ const html = `<p><strong>Subject:</strong> ${escapeHtml(c.subject)}</p><p><strong>Drop-off:</strong> ${escapeHtml(c.dropOffReason)}</p><p><strong>Tags:</strong> ${c.tags.join(', ')}</p>`; openModal(c.campaignName, html) }

  function showAudit(c){ const fix = generateFixPrompt(c); openModal('Suggested Fix — '+c.campaignName, `<pre style="white-space:pre-wrap">${escapeHtml(fix)}</pre>`)}

  function generateFixPrompt(c){
    if(c.persona==='CTO') return `AIDCA Target: Conviction
Cialdini: Authority + Social Proof
Prompt: Rewrite subject & body to include a 1-line technical case (metric), short author line (ex: "Built automation for X, CTO"), and replace jargon with concrete outcomes. Negative: avoid vague buzzwords.
Justification: Anchors trust at SQL stage.`
    if(c.industry==='Pharma') return `AIDCA Target: Interest & Desire
Cialdini: Reciprocity
Prompt: Simplify message, add a 1-paragraph checklist excerpt to the body, use bullets. Negative: avoid regulatory promises.
Justification: Reduces cognitive load and increases response quality.`
    return `AIDCA Target: Action
Cialdini: Scarcity + Commitment
Prompt: Tighten CTA with 8 limited audit slots and one-click calendar link. Negative: avoid multi-step CTAs.
Justification: Removes friction at booking.`
  }

  // Quick audit button
  auditBtn.addEventListener('click', ()=>{ const avgOpen = Math.round(campaigns.reduce((s,c)=>s+c.openRate,0)/campaigns.length); alert(`${campaigns.length} campaigns loaded. Avg open rate: ${avgOpen}%`); })

  // Mobile nav
  mobileNavBtn.addEventListener('click', ()=>{
    const open = mobileNavBtn.getAttribute('aria-expanded') === 'true'
    mobileNavBtn.setAttribute('aria-expanded', String(!open))
    if(open){ mobileNav.hidden=true; mobileNav.innerHTML=''; } else { mobileNav.hidden=false; mobileNav.innerHTML = `<nav><a href="#features">Why</a><a href="#campaigns">Campaigns</a><a href="#submit">Submit</a></nav>` }
  })

  // Initialize accessible modal as hidden
  modal.setAttribute('aria-hidden','true'); modal.style.display='none'

})();

