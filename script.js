const toggle=document.querySelector('.menu-toggle');const nav=document.querySelector('.nav');toggle?.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú')});nav?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle?.setAttribute('aria-expanded','false')}));

async function loadDevelopmentDashboard(){
  const departmentsRoot=document.querySelector("#department-grid");
  const indicatorsRoot=document.querySelector("#indicator-grid");
  if(!departmentsRoot||!indicatorsRoot)return;
  const make=(tag,className,text)=>{
    const node=document.createElement(tag);
    if(className)node.className=className;
    if(text!==undefined)node.textContent=text;
    return node;
  };
  const safeKind=value=>["progress","review","blocked","planning"].includes(value)?value:"planning";
  const addBar=(parent,percent,label)=>{
    const track=make("div","dashboard-track");
    track.setAttribute("role","progressbar");
    track.setAttribute("aria-label",label);
    track.setAttribute("aria-valuemin","0");
    track.setAttribute("aria-valuemax","100");
    track.setAttribute("aria-valuenow",String(Math.max(0,Math.min(100,percent))));
    const fill=make("span","dashboard-fill");
    fill.style.width=Math.max(0,Math.min(100,percent))+"%";
    track.append(fill);
    parent.append(track);
  };
  try{
    const response=await fetch(new URL("data/progress.json",document.baseURI),{cache:"no-store"});
    if(!response.ok)throw new Error("No se pudo leer el archivo de progreso");
    const data=await response.json();
    departmentsRoot.replaceChildren();
    indicatorsRoot.replaceChildren();
    const method=document.querySelector("#department-method");
    if(method)method.textContent=data.methodology||"";
    const updated=document.querySelector("#dashboard-updated");
    if(updated)updated.textContent=data.updatedAt||"Sin fecha";
    (data.departments||[]).forEach(item=>{
      const card=make("article","department-card");
      const top=make("div","department-top");
      top.append(make("span","department-code",item.code||""));
      top.append(make("span","dashboard-state "+safeKind(item.kind),item.status||"Estado no indicado"));
      card.append(top);
      card.append(make("h3","",item.name||"Departamento"));
      const metric=make("div","department-metric");
      metric.append(make("strong","",String(item.percent??0)+"%"));
      metric.append(make("span","",String(item.accepted??0)+" de "+String(item.total??0)+" tareas aceptadas"));
      card.append(metric);
      addBar(card,item.percent||0,"Tareas aceptadas de "+(item.name||"departamento"));
      card.append(make("p","department-summary",item.summary||"Sin detalle disponible."));
      if(item.url){
        const link=make("a","department-link","Consultar entrega ↗");
        link.href=item.url;
        link.target="_blank";
        link.rel="noopener noreferrer";
        card.append(link);
      }
      departmentsRoot.append(card);
    });
    (data.indicators||[]).forEach(item=>{
      const card=make("article","indicator-card");
      const top=make("div","indicator-top");
      top.append(make("span","dashboard-state "+safeKind(item.kind),item.status||"Estado"));
      card.append(top);
      card.append(make("h3","",item.title||"Indicador"));
      card.append(make("strong","indicator-value",item.value||"—"));
      addBar(card,item.percent||0,"Porcentaje medido: "+(item.percent||0)+"% para "+(item.title||"indicador"));
      card.append(make("p","indicator-description",item.description||""));
      card.append(make("span","indicator-percent",String(item.percent??0)+"% "+(item.percentMeaning||"del indicador descrito")));
      indicatorsRoot.append(card);
    });
  }catch(error){
    departmentsRoot.replaceChildren(make("p","dashboard-error","No se ha podido cargar el estado actualizado. Consulta la hoja de ruta general."));
    indicatorsRoot.replaceChildren(make("p","dashboard-error","Los indicadores no están disponibles en este momento."));
  }
}
loadDevelopmentDashboard();


async function loadEncyclopedia(){
  const grid=document.querySelector("#encyclopedia-grid");
  const filtersRoot=document.querySelector("#encyclopedia-filters");
  const search=document.querySelector("#encyclopedia-search");
  const count=document.querySelector("#encyclopedia-count");
  if(!grid||!filtersRoot||!search||!count)return;

  const make=(tag,className,text)=>{
    const node=document.createElement(tag);
    if(className)node.className=className;
    if(text!==undefined)node.textContent=text;
    return node;
  };
  const safeKind=value=>["approved","idea","design","pending"].includes(value)?value:"idea";
  const symbols={
    "Criaturas":"✦",
    "Jefes y élites":"♜",
    "Mundos y biomas":"◇",
    "Compañeros":"❋",
    "Habilidades":"✧"
  };
  let entries=[];
  let activeCategory="Todas";
  let searchTerm="";
  let updatedAt="sin fecha";

  const render=()=>{
    const normalized=searchTerm.trim().toLocaleLowerCase("es");
    const visible=entries.filter(entry=>{
      const categoryMatches=activeCategory==="Todas"||entry.category===activeCategory;
      const dossier=entry.dossier||{};
      const factText=(dossier.facts||[]).flatMap(fact=>[fact.label,fact.value]);
      const pendingText=dossier.pending||[];
      const searchable=[entry.title,entry.summary,entry.type,entry.category,...(entry.terms||[]),...factText,...pendingText].join(" ").toLocaleLowerCase("es");
      return categoryMatches&&(!normalized||searchable.includes(normalized));
    });
    count.textContent=visible.length+" de "+entries.length+" entradas · Actualizado "+(updatedAt||"sin fecha");
    grid.replaceChildren();
    if(!visible.length){
      grid.append(make("p","encyclopedia-empty","No hay entradas que coincidan con tu búsqueda. Prueba con otro término o categoría."));
      return;
    }
    visible.forEach(entry=>{
      const card=make("article","encyclopedia-card");
      card.id="ficha-"+entry.id;
      const top=make("div","encyclopedia-card-top");
      const symbol=make("span","encyclopedia-symbol",symbols[entry.category]||"✧");
      symbol.setAttribute("aria-hidden","true");
      top.append(symbol);
      top.append(make("span","encyclopedia-type",entry.type||entry.category));
      const status=make("span","encyclopedia-status status-"+safeKind(entry.statusKind),entry.status||"En desarrollo");
      top.append(status);
      card.append(top);
      card.append(make("h3","",entry.title||"Entrada sin título"));
      card.append(make("p","encyclopedia-summary",entry.summary||"Descripción pendiente."));
      if(Array.isArray(entry.terms)&&entry.terms.length){
        const tags=make("div","encyclopedia-tags");
        entry.terms.forEach(term=>tags.append(make("span","encyclopedia-tag",term)));
        card.append(tags);
      }

      const dossier=entry.dossier||{};
      const dossierDetails=make("details","encyclopedia-dossier");
      const dossierSummary=make("summary","","Consultar ficha de desarrollo");
      dossierDetails.append(dossierSummary);
      const dossierBody=make("div","encyclopedia-dossier-body");

      const facts=Array.isArray(dossier.facts)?dossier.facts:[];
      const factsSection=make("section","dossier-section");
      factsSection.append(make("h4","","Datos registrados"));
      if(facts.length){
        const factsList=make("dl","dossier-facts");
        facts.forEach(fact=>{
          factsList.append(make("dt","",fact.label||"Dato"));
          factsList.append(make("dd","",fact.value||"Sin detalle registrado."));
        });
        factsSection.append(factsList);
      }else{
        factsSection.append(make("p","dossier-muted","Todavía no hay datos específicos registrados."));
      }
      dossierBody.append(factsSection);

      const pending=Array.isArray(dossier.pending)?dossier.pending:[];
      const pendingSection=make("section","dossier-section");
      pendingSection.append(make("h4","","Pendiente de definir"));
      const pendingList=make("ul","dossier-pending");
      pending.forEach(item=>pendingList.append(make("li","",item)));
      pendingSection.append(pendingList);
      dossierBody.append(pendingSection);

      const related=Array.isArray(dossier.related)?dossier.related:[];
      if(related.length){
        const relatedSection=make("section","dossier-section");
        relatedSection.append(make("h4","","Entradas relacionadas"));
        const relatedList=make("div","dossier-related");
        related.forEach(relation=>{
          const link=make("a","dossier-related-link",relation.label||relation.id||"Consultar entrada");
          link.href="#ficha-"+relation.id;
          link.addEventListener("click",event=>{
            event.preventDefault();
            const targetId="ficha-"+relation.id;
            let target=document.getElementById(targetId);
            if(!target){
              activeCategory="Todas";
              searchTerm="";
              search.value="";
              filtersRoot.querySelectorAll("button").forEach(item=>item.setAttribute("aria-pressed",String(item.textContent==="Todo")));
              render();
              target=document.getElementById(targetId);
            }
            const targetDetails=target?.querySelector(".encyclopedia-dossier");
            if(targetDetails)targetDetails.open=true;
            target?.scrollIntoView({behavior:"smooth",block:"start"});
          });
          relatedList.append(link);
        });
        relatedSection.append(relatedList);
        dossierBody.append(relatedSection);
      }

      dossierBody.append(make("p","dossier-illustration",dossier.illustration||"Ilustración pendiente de revisión."));
      dossierDetails.append(dossierBody);
      card.append(dossierDetails);
      grid.append(card);
    });
  };

  try{
    const response=await fetch(new URL("data/encyclopedia.json",document.baseURI),{cache:"no-store"});
    if(!response.ok)throw new Error("No se pudo leer el códice");
    const data=await response.json();
    entries=Array.isArray(data.entries)?data.entries:[];
    updatedAt=data.updatedAt||"sin fecha";
    filtersRoot.replaceChildren();
    ["Todas",...(Array.isArray(data.categories)?data.categories:[])].forEach(category=>{
      const button=make("button","encyclopedia-filter",category==="Todas"?"Todo":category);
      button.type="button";
      button.setAttribute("aria-pressed",String(category===activeCategory));
      button.addEventListener("click",()=>{
        activeCategory=category;
        filtersRoot.querySelectorAll("button").forEach(item=>item.setAttribute("aria-pressed",String(item===button)));
        render();
      });
      filtersRoot.append(button);
    });
    search.addEventListener("input",()=>{
      searchTerm=search.value||"";
      render();
    });
    const notice=document.querySelector("#encyclopedia-editorial-note");
    if(notice&&data.editorialNote)notice.textContent=data.editorialNote;
    render();
  }catch(error){
    count.textContent="No se ha podido cargar la enciclopedia.";
    grid.replaceChildren(make("p","encyclopedia-empty","El códice no está disponible en este momento. Vuelve a intentarlo más tarde."));
  }
}
loadEncyclopedia();
