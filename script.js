const toggle=document.querySelector('.menu-toggle');
const nav=document.querySelector('.nav');
const closeMenu=({restoreFocus=false}={})=>{
  if(!toggle||!nav)return;
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-label','Abrir menú');
  if(restoreFocus)toggle.focus();
};
toggle?.addEventListener('click',()=>{
  if(!nav)return;
  const open=nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');
});
nav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>closeMenu()));
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&nav?.classList.contains('open'))closeMenu({restoreFocus:true});
});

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
      const departmentDetails=make("details","dashboard-explainer");
      departmentDetails.append(make("summary","","Cómo leer este porcentaje"));
      departmentDetails.append(make("p","",item.readingGuide||data.methodology||"Cuenta tareas aceptadas del backlog asignado; no mide esfuerzo ni porcentaje del juego."));
      card.append(departmentDetails);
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
      card.append(make("strong","indicator-value",item.displayValue||item.value||"—"));
      if(item.metricScope)card.append(make("span","indicator-scope",item.metricScope));
      if(item.showBar===true)addBar(card,item.percent||0,(item.percent||0)+"% · "+(item.percentMeaning||item.metricType||"indicador")+" · "+(item.title||"indicador"));
      card.append(make("p","indicator-description",item.description||""));
      if(item.showBar===true)card.append(make("span","indicator-percent",String(item.percent??0)+"% "+(item.percentMeaning||"del indicador descrito")));
      const indicatorDetails=make("details","dashboard-explainer");
      indicatorDetails.append(make("summary","","Qué significa esta cifra"));
      indicatorDetails.append(make("p","",item.readingGuide||"Consulta la descripción para conocer el alcance de esta métrica."));
      card.append(indicatorDetails);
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



async function loadDevelopmentDiary(){
  const overview=document.querySelector("#devlog-overview");
  const workstreamsRoot=document.querySelector("#devlog-workstreams");
  const entriesRoot=document.querySelector("#devlog-entries");
  const timelineRoot=document.querySelector("#devlog-timeline");
  if(!overview||!workstreamsRoot||!entriesRoot||!timelineRoot)return;
  const make=(tag,className,text)=>{
    const node=document.createElement(tag);
    if(className)node.className=className;
    if(text!==undefined)node.textContent=text;
    return node;
  };
  const safeKind=value=>["accepted","active","review","blocked","planned","done","current"].includes(value)?value:"review";
  try{
    const response=await fetch(new URL("data/devlog.json",document.baseURI),{cache:"no-store"});
    if(!response.ok)throw new Error("No se pudo leer el diario");
    const data=await response.json();
    const phase=data.phase||{};
    const base=data.base||{};
    const target=data.target||{};
    overview.replaceChildren();
    const main=make("article","devlog-overview-main");
    const top=make("div","devlog-overview-top");
    top.append(make("span","","FASE ACTUAL"));
    top.append(make("span","devlog-state active",(phase.code||"")+" · "+(phase.status||"En curso").toUpperCase()));
    main.append(top);
    main.append(make("h3","",phase.title||"Fase actual"));
    main.append(make("p","",phase.summary||"Sin descripción disponible."));
    const scope=make("div","devlog-scope");
    (Array.isArray(data.scope)?data.scope:[]).forEach(item=>scope.append(make("span","",item)));
    main.append(scope);
    const side=make("article","devlog-overview-side");
    const baseBlock=make("div","");
    baseBlock.append(make("small","","BASE ESTABLE"));
    baseBlock.append(make("strong","",base.name||"—"));
    baseBlock.append(make("p","",base.status||"Estado no indicado"));
    baseBlock.append(make("p","devlog-base-note",base.summary||""));
    side.append(baseBlock);
    const targetBlock=make("div","devlog-target");
    targetBlock.append(make("small","",target.status||"OBJETIVO DE PLANIFICACIÓN"));
    targetBlock.append(make("strong","",target.date||"—"));
    targetBlock.append(make("span","",target.summary||""));
    side.append(targetBlock);
    overview.append(main,side);

    workstreamsRoot.replaceChildren();
    (Array.isArray(data.workstreams)?data.workstreams:[]).forEach(item=>{
      const card=make("article","devlog-work-card");
      const topRow=make("div","devlog-work-top");
      topRow.append(make("span","devlog-work-code",item.code||""));
      topRow.append(make("span","devlog-state "+safeKind(item.kind),item.status||"Estado no indicado"));
      card.append(topRow);
      card.append(make("h4","",item.title||"Entrega"));
      card.append(make("p","",item.summary||"Sin detalle disponible."));
      workstreamsRoot.append(card);
    });
    if(!workstreamsRoot.childElementCount)workstreamsRoot.append(make("p","devlog-loading","No hay entregas registradas."));

    entriesRoot.replaceChildren();
    (Array.isArray(data.entries)?data.entries:[]).forEach(item=>{
      const card=make("article","devlog-entry");
      const meta=make("div","devlog-entry-meta");
      meta.append(make("span","",item.date||""));
      meta.append(make("span","",item.tag||"ACTUALIZACIÓN"));
      card.append(meta);
      card.append(make("h4","",item.title||"Actualización"));
      card.append(make("p","",item.summary||""));
      entriesRoot.append(card);
    });
    if(!entriesRoot.childElementCount)entriesRoot.append(make("p","devlog-loading","No hay actualizaciones registradas."));

    timelineRoot.replaceChildren();
    (Array.isArray(data.milestones)?data.milestones:[]).forEach(item=>{
      const kind=safeKind(item.kind);
      const className=kind==="done"?"completed":kind==="current"?"current":"planned";
      const card=make("div","timeline-item "+className);
      card.append(make("span","timeline-dot"));
      card.append(make("div","timeline-meta",(item.code||"")+" · "+(item.date||"")));
      card.append(make("h3","",item.title||"Hito"));
      card.append(make("p","",item.description||""));
      const status=make("span","state "+(kind==="planned"?"muted":kind==="done"?"done":""),item.status||"Estado no indicado");
      card.append(status);
      timelineRoot.append(card);
    });
    if(!timelineRoot.childElementCount)timelineRoot.append(make("p","devlog-loading","No hay hitos registrados."));
    const updated=document.querySelector("#devlog-updated");
    if(updated)updated.textContent=data.updatedAt||"Sin fecha";
  }catch(error){
    workstreamsRoot.replaceChildren(make("p","devlog-loading","No se ha podido cargar el estado de las entregas. La cronología básica sigue disponible."));
    entriesRoot.replaceChildren(make("p","devlog-loading","Las actualizaciones no están disponibles en este momento."));
  }
}
loadDevelopmentDiary();


async function loadNews(){
  const featureRoot=document.querySelector("#news-feature");
  const filtersRoot=document.querySelector("#news-filters");
  const listRoot=document.querySelector("#news-list");
  const count=document.querySelector("#news-count");
  const empty=document.querySelector("#news-empty");
  if(!featureRoot||!filtersRoot||!listRoot||!count||!empty)return;

  const make=(tag,className,text)=>{
    const node=document.createElement(tag);
    if(className)node.className=className;
    if(text!==undefined)node.textContent=text;
    return node;
  };
  let entries=[];
  let categories=[];
  let activeCategory="all";

  const ordered=items=>items.slice().sort((a,b)=>{
    const dateOrder=String(b.date||"").localeCompare(String(a.date||""));
    return dateOrder||Number(b.order||0)-Number(a.order||0);
  });
  const dateNode=item=>{
    const date=make("div","news-date");
    const parts=String(item.dateLabel||"").trim().split(" ").filter(Boolean);
    date.append(make("b","",parts.shift()||"—"));
    date.append(make("span","",parts.join(" ")||"FECHA NO INDICADA"));
    return date;
  };
  const safeHref=value=>{
    const href=String(value||"");
    return href.startsWith("#")||href.startsWith("https://")?href:null;
  };
  const addNewsLink=(parent,item,featured)=>{
    const href=safeHref(item.link);
    if(!href)return;
    const link=make("a",featured?"news-featured-link":"news-arrow");
    link.href=href;
    link.setAttribute("aria-label",(item.linkLabel||"Consultar noticia")+": "+(item.title||""));
    if(href.startsWith("https://")){
      link.target="_blank";
      link.rel="noopener noreferrer";
    }
    link.append(document.createTextNode(item.linkLabel||"Leer noticia"));
    link.append(make("span","", "↗"));
    link.lastElementChild.setAttribute("aria-hidden","true");
    parent.append(link);
  };
  const createFeature=item=>{
    const card=make("article","news-featured");
    card.append(dateNode(item));
    const body=make("div","news-featured-body");
    body.append(make("span","news-featured-label","ÚLTIMA ACTUALIZACIÓN"));
    body.append(make("span","tag",item.categoryLabel||"NOTICIA"));
    body.append(make("h3","",item.title||"Actualización"));
    body.append(make("p","",item.summary||""));
    addNewsLink(body,item,true);
    card.append(body);
    return card;
  };
  const createCard=item=>{
    const card=make("article","news-card");
    card.append(dateNode(item));
    const body=make("div","news-body");
    body.append(make("span","tag",item.categoryLabel||"NOTICIA"));
    body.append(make("h3","",item.title||"Actualización"));
    body.append(make("p","",item.summary||""));
    card.append(body);
    addNewsLink(card,item,false);
    return card;
  };
  const renderFilters=()=>{
    filtersRoot.replaceChildren();
    categories.forEach(category=>{
      const button=make("button","news-filter",category.label||category.id);
      button.type="button";
      button.setAttribute("aria-pressed",String(activeCategory===category.id));
      button.addEventListener("click",()=>{
        activeCategory=category.id;
        renderFilters();
        renderNews();
      });
      filtersRoot.append(button);
    });
    filtersRoot.hidden=false;
  };
  const renderNews=()=>{
    const visible=ordered(entries.filter(item=>activeCategory==="all"||item.category===activeCategory));
    featureRoot.replaceChildren();
    listRoot.replaceChildren();
    empty.hidden=visible.length!==0;
    if(visible.length){
      featureRoot.append(createFeature(visible[0]));
      visible.slice(1).forEach(item=>listRoot.append(createCard(item)));
    }
    count.textContent=visible.length+" "+(visible.length===1?"publicación":"publicaciones")+" · ordenadas de más reciente a más antigua";
  };

  try{
    const response=await fetch(new URL("data/news.json",document.baseURI),{cache:"no-store"});
    if(!response.ok)throw new Error("No se pudo cargar el archivo de noticias");
    const data=await response.json();
    if(!Array.isArray(data.items))throw new Error("El archivo de noticias no contiene una lista válida");
    entries=data.items.filter(item=>item&&item.id&&item.date&&item.title);
    const available=new Set(entries.map(item=>item.category).filter(Boolean));
    const configured=Array.isArray(data.categories)?data.categories:[];
    categories=configured.filter(item=>item.id==="all"||available.has(item.id));
    if(!categories.some(item=>item.id==="all"))categories.unshift({id:"all",label:"Todas"});
    const updated=document.querySelector("#news-updated");
    if(updated)updated.textContent=data.updatedAt||"Sin fecha";
    renderFilters();
    renderNews();
  }catch(error){
    count.textContent="No se ha podido actualizar el archivo completo. Se muestran las últimas noticias guardadas.";
  }
}
loadNews();


async function loadRoadmapCatalog(){
  const grid=document.querySelector("#roadmap-catalog-grid");
  const filtersRoot=document.querySelector("#roadmap-filters");
  const search=document.querySelector("#roadmap-search");
  const count=document.querySelector("#roadmap-results");
  if(!grid||!filtersRoot||!search||!count)return;

  const make=(tag,className,text)=>{
    const node=document.createElement(tag);
    if(className)node.className=className;
    if(text!==undefined)node.textContent=text;
    return node;
  };
  const safeKind=value=>["active","review","planned","future"].includes(value)?value:"planned";
  let entries=[];
  let filters=[];
  let activeFilter="all";
  let searchTerm="";
  let updatedAt="sin fecha";

  const renderFilters=()=>{
    filtersRoot.replaceChildren();
    filters.forEach(filter=>{
      const button=make("button","roadmap-filter",filter.label||filter.id);
      button.type="button";
      button.setAttribute("data-roadmap-filter",filter.id);
      button.setAttribute("aria-pressed",String(activeFilter===filter.id));
      button.addEventListener("click",()=>{
        activeFilter=filter.id;
        renderFilters();
        renderCatalog();
      });
      filtersRoot.append(button);
    });
    filtersRoot.hidden=false;
  };

  const createCard=item=>{
    const card=make("article","roadmap-catalog-card");
    const top=make("div","roadmap-catalog-card-top");
    top.append(make("span","roadmap-catalog-phase",item.phase||""));
    if(item.window)top.append(make("span","roadmap-catalog-window",item.window));
    top.append(make("span","roadmap-catalog-state "+safeKind(item.statusGroup),item.status||"Estado no indicado"));
    card.append(top);
    card.append(make("h4","",item.title||"Implementación sin título"));
    card.append(make("p","",item.summary||"Sin descripción disponible."));
    if(item.category)card.append(make("span","roadmap-catalog-category",item.category));
    if(Array.isArray(item.details)&&item.details.length){
      const list=make("ul","roadmap-catalog-details");
      item.details.forEach(detail=>list.append(make("li","",detail)));
      card.append(list);
    }
    if(item.caution)card.append(make("p","roadmap-catalog-caution",item.caution));
    return card;
  };

  const renderCatalog=()=>{
    const normalized=searchTerm.trim().toLocaleLowerCase("es");
    const visible=entries.filter(item=>{
      const statusMatches=activeFilter==="all"||item.statusGroup===activeFilter;
      const searchable=[item.phase,item.window,item.title,item.category,item.status,item.summary,...(item.details||[]),item.caution].join(" ").toLocaleLowerCase("es");
      return statusMatches&&(!normalized||searchable.includes(normalized));
    });
    grid.replaceChildren();
    if(visible.length){
      visible.forEach(item=>grid.append(createCard(item)));
    }else{
      grid.append(make("p","roadmap-empty","No hay implementaciones que coincidan con ese filtro o búsqueda."));
    }
    count.textContent=visible.length+" de "+entries.length+" implementaciones · actualizado "+updatedAt;
  };

  try{
    const response=await fetch(new URL("data/roadmap.json",document.baseURI),{cache:"no-store"});
    if(!response.ok)throw new Error("No se pudo cargar el catálogo de implementaciones");
    const data=await response.json();
    if(!Array.isArray(data.items)||!Array.isArray(data.filters))throw new Error("El catálogo no tiene una estructura válida");
    entries=data.items.filter(item=>item&&item.id&&item.title&&item.statusGroup);
    filters=data.filters.filter(item=>item&&item.id&&item.label);
    if(!filters.some(item=>item.id==="all"))filters.unshift({id:"all",label:"Todas"});
    updatedAt=data.updatedAt||"sin fecha";
    renderFilters();
    renderCatalog();
    search.disabled=false;
    search.addEventListener("input",()=>{
      searchTerm=search.value;
      renderCatalog();
    });
  }catch(error){
    filtersRoot.replaceChildren();
    filtersRoot.hidden=true;
    search.disabled=true;
    count.textContent="No se ha podido cargar el catálogo. La hoja de ruta general sigue disponible.";
    grid.replaceChildren(make("p","roadmap-empty","El catálogo detallado no está disponible en este momento."));
  }
}
loadRoadmapCatalog();
