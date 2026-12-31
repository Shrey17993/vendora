(() => {
  "use strict";

  const products = [
    {
      id:"VD-1001",name:"Pastel embroidered kurta",category:"Ethnic wear",price:2999,colour:"Blush",tone:"#c9a5a0",description:"Soft blush tone · relaxed fit",
      variants:{
        S:{flagship:{qty:5,ageHours:3,location:{floor:"Level 01",zone:"B03",aisle:"Aisle 04",bay:"Bay B",rack:"Rack 03"}},city:{qty:2,ageHours:2,location:{floor:"Ground",zone:"A01",aisle:"Aisle 02",bay:"Bay A",rack:"Rack 01"}}},
        M:{flagship:{qty:8,ageHours:2,location:{floor:"Level 01",zone:"B03",aisle:"Aisle 04",bay:"Bay B",rack:"Rack 03"}},city:{qty:3,ageHours:2,location:{floor:"Ground",zone:"A01",aisle:"Aisle 02",bay:"Bay A",rack:"Rack 01"}}},
        L:{flagship:{qty:4,ageHours:4,location:{floor:"Level 01",zone:"B03",aisle:"Aisle 04",bay:"Bay B",rack:"Rack 03"}},city:{qty:0,ageHours:28,location:{floor:"Ground",zone:"A01",aisle:"Aisle 02",bay:"Bay A",rack:"Rack 01"}}}
      }
    },
    {
      id:"VD-1002",name:"Earth-tone co-ord set",category:"Co-ord sets",price:4499,colour:"Olive",tone:"#8b9179",description:"Muted olive · regular fit",
      variants:{
        S:{flagship:{qty:4,ageHours:3,location:{floor:"Level 01",zone:"A02",aisle:"Aisle 02",bay:"Bay A",rack:"Rack 02"}},city:{qty:1,ageHours:8,location:{floor:"Level 01",zone:"A02",aisle:"Aisle 02",bay:"Bay A",rack:"Rack 02"}}},
        M:{flagship:{qty:2,ageHours:5,location:{floor:"Level 01",zone:"A02",aisle:"Aisle 02",bay:"Bay A",rack:"Rack 02"}},city:{qty:1,ageHours:27,location:{floor:"Level 01",zone:"A02",aisle:"Aisle 02",bay:"Bay A",rack:"Rack 02"}}},
        L:{flagship:{qty:3,ageHours:6,location:{floor:"Level 01",zone:"A02",aisle:"Aisle 02",bay:"Bay A",rack:"Rack 02"}},city:{qty:0,ageHours:30,location:{floor:"Level 01",zone:"A02",aisle:"Aisle 02",bay:"Bay A",rack:"Rack 02"}}}
      }
    },
    {
      id:"VD-1003",name:"Soft-drape festive dress",category:"Dresses",price:5499,colour:"Clay",tone:"#b78368",description:"Clay colour · relaxed fit",
      variants:{
        S:{flagship:{qty:0,ageHours:30,location:{floor:"Level 01",zone:"C01",aisle:"Aisle 01",bay:"Bay C",rack:"Rack 01"}},city:{qty:1,ageHours:29,location:{floor:"Ground",zone:"C01",aisle:"Aisle 01",bay:"Bay C",rack:"Rack 01"}}},
        M:{flagship:{qty:2,ageHours:2,location:{floor:"Level 01",zone:"C01",aisle:"Aisle 01",bay:"Bay C",rack:"Rack 01"}},city:{qty:1,ageHours:3,location:{floor:"Ground",zone:"C01",aisle:"Aisle 01",bay:"Bay C",rack:"Rack 01"}}},
        L:{flagship:{qty:3,ageHours:4,location:{floor:"Level 01",zone:"C01",aisle:"Aisle 01",bay:"Bay C",rack:"Rack 01"}},city:{qty:null,ageHours:null,location:null}}
      }
    },
    {
      id:"VD-1004",name:"Linen relaxed shirt",category:"Shirts & tops",price:2199,colour:"Cream",tone:"#d8ccb7",description:"Natural linen · relaxed fit",
      variants:{
        S:{flagship:{qty:6,ageHours:1,location:{floor:"Level 02",zone:"D02",aisle:"Aisle 03",bay:"Bay D",rack:"Rack 04"}},city:{qty:3,ageHours:3,location:{floor:"Level 02",zone:"E01",aisle:"Aisle 01",bay:"Bay E",rack:"Rack 02"}}},
        M:{flagship:{qty:4,ageHours:2,location:{floor:"Level 02",zone:"D02",aisle:"Aisle 03",bay:"Bay D",rack:"Rack 04"}},city:{qty:2,ageHours:3,location:{floor:"Level 02",zone:"E01",aisle:"Aisle 01",bay:"Bay E",rack:"Rack 02"}}},
        L:{flagship:{qty:0,ageHours:26,location:{floor:"Level 02",zone:"D02",aisle:"Aisle 03",bay:"Bay D",rack:"Rack 04"}},city:{qty:1,ageHours:7,location:{floor:"Level 02",zone:"E01",aisle:"Aisle 01",bay:"Bay E",rack:"Rack 02"}}}
      }
    },
    {
      id:"VD-1005",name:"Structured evening jacket",category:"Outerwear",price:6999,colour:"Ink",tone:"#55595c",description:"Deep ink · tailored silhouette",
      variants:{
        S:{flagship:{qty:null,ageHours:null,location:null},city:{qty:null,ageHours:null,location:null}},
        M:{flagship:{qty:1,ageHours:45,location:{floor:"Level 02",zone:"E01",aisle:"Aisle 01",bay:"Bay E",rack:"Rack 02"}},city:{qty:null,ageHours:null,location:null}},
        L:{flagship:{qty:2,ageHours:7,location:{floor:"Level 02",zone:"E01",aisle:"Aisle 01",bay:"Bay E",rack:"Rack 02"}},city:{qty:1,ageHours:3,location:{floor:"Level 02",zone:"A03",aisle:"Aisle 01",bay:"Bay E",rack:"Rack 03"}}},
        XL:{flagship:{qty:2,ageHours:2,location:{floor:"Level 02",zone:"E01",aisle:"Aisle 01",bay:"Bay E",rack:"Rack 02"}},city:{qty:1,ageHours:3,location:{floor:"Level 02",zone:"A03",aisle:"Aisle 01",bay:"Bay E",rack:"Rack 03"}}}
      }
    }
  ];

  const zones = {
    A01:{label:"Front ethnic edit",x:132,y:97,world:[-4.8,-2.7]},
    A02:{label:"Co-ord display",x:298,y:97,world:[-1.6,-2.7]},
    A03:{label:"Tailored edit",x:464,y:97,world:[1.6,-2.7]},
    D02:{label:"Linen & shirts",x:464,y:203,world:[4.8,-2.7]},
    B03:{label:"Festive rack",x:132,y:203,world:[-4.8,1.3]},
    B04:{label:"Everyday ethnic",x:298,y:203,world:[-1.6,1.3]},
    C01:{label:"Dresses",x:132,y:299,world:[1.6,1.3]},
    E01:{label:"Outerwear",x:298,y:299,world:[4.8,1.3]}
  };
  const state = {productId:"VD-1001",size:"M",branch:"flagship",step:0,mode:"journey",exploreZone:"B03",category:"All",cameraView:"wide",outcome:null,outcomeAt:""};
  const $ = (selector,root=document)=>root.querySelector(selector);
  const $$ = (selector,root=document)=>Array.from(root.querySelectorAll(selector));
  const product = ()=>products.find(item=>item.id===state.productId)||products[0];
  const variant = ()=>product().variants[state.size]||Object.values(product().variants)[0];
  const observation = ()=>variant()?.[state.branch]||{qty:null,ageHours:null,location:null};
  const rupees = value=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(value);
  const ageLabel = hours=>hours===null||hours===undefined?"No timestamp supplied":hours<1?"Less than 1 hour ago":hours<24?hours+" hours ago":Math.floor(hours/24)+" day(s) ago";
  const stockSummary = record=>{
    if(record.qty===null||record.qty===undefined)return {title:"No quantity supplied",detail:"Sample record has no stock quantity.",freshness:"UNKNOWN / NO SIGNAL",state:"unknown"};
    const freshness=record.ageHours===null||record.ageHours===undefined?"Timestamp unknown":record.ageHours<=4?"Recent sample observation":record.ageHours<=24?"Older sample observation":"Stale sample observation";
    const stateName=record.ageHours===null||record.ageHours===undefined?"unknown":record.ageHours<=4?"fresh":record.ageHours<=24?"aging":"stale";
    return {title:record.qty+" unit"+(record.qty===1?"":"s")+" observed",detail:"Sample feed · "+ageLabel(record.ageHours),freshness:freshness.toUpperCase(),state:record.qty===0?"zero":stateName};
  };
  const stageCopy = [
    ["STEP 01 / SHOPPER INTENT","Start with the piece.","Choose a garment from the synthetic catalogue. The journey begins with a product brief, not a shelf number."],
    ["STEP 02 / PRODUCT IDENTITY","Resolve one product identity.","Keep the selected catalogue product distinct from its size and branch-level observations."],
    ["STEP 03 / EXACT VARIANT","Lock the exact variant.","Choose the size. The selected SKU and its physical destination can change with the variant."],
    ["STEP 04 / BRANCH OBSERVATION","Read a specific branch signal.","Switch branches to inspect quantity and freshness. An old or missing observation is not a reliable promise."],
    ["STEP 05 / PHYSICAL LOCATION","Follow the mapped destination.","The floor, zone, aisle, bay and rack form a separate location record. Explore another zone without changing the SKU."],
    ["STEP 06 / ASSOCIATE RETRIEVAL","Close the loop with an outcome.","Record found or not found as a simulated associate event. In a real pilot this would require an authenticated operational workflow."]
  ];

  let sceneController=null,threeModulePromise=null,spatialObserver=null,spatialLoading=false;
  function setStep(next){
    state.step=Math.max(0,Math.min(5,next));
    const copy=stageCopy[state.step];
    $("[data-step-count]").textContent=String(state.step+1).padStart(2,"0")+" / 06";
    $("[data-step-kicker]").textContent=copy[0];
    $("[data-step-title]").textContent=copy[1];
    $("[data-step-description]").textContent=copy[2];
    $$("[data-step]").forEach(button=>{
      if(Number(button.dataset.step)===state.step)button.setAttribute("aria-current","step");
      else button.removeAttribute("aria-current");
    });
    $("[data-step-prev]").disabled=state.step===0;
    $("[data-step-next]").innerHTML=state.step===5?'Restart journey <span aria-hidden="true">↺</span>':'Continue <span aria-hidden="true">→</span>';
  }

  function renderProducts(){
    const query=($("[data-product-search]")?.value||"").trim().toLowerCase();
    const list=$("[data-product-list]");
    list.replaceChildren();
    const filtered=products.filter(item=>(state.category==="All"||item.category===state.category)&&(item.name+" "+item.id+" "+item.category).toLowerCase().includes(query));
    const count=$("[data-product-count]");
    if(count)count.textContent=filtered.length+" of "+products.length+" sample products";
    $("[data-category-filter]").forEach(button=>{
      const active=button.dataset.categoryFilter===state.category;
      button.classList.toggle("is-active",active);
      button.setAttribute("aria-pressed",String(active));
    });
    if(!filtered.length){
      const empty=document.createElement("div");empty.className="sw-no-results";empty.textContent="No sample products match that search. Try a product name, category or SKU.";
      list.append(empty);return;
    }
    filtered.forEach(item=>{
      const button=document.createElement("button");button.type="button";button.className="sw-product-card";button.dataset.productId=item.id;button.setAttribute("aria-pressed",String(item.id===state.productId));
      const art=document.createElement("span");art.className="sw-product-thumb";art.style.setProperty("--sw-garment",item.tone);
      const shape=document.createElement("i");art.append(shape);
      const copy=document.createElement("span");copy.className="sw-product-copy";
      const name=document.createElement("strong");name.textContent=item.name;
      const meta=document.createElement("small");meta.textContent=item.id+" · "+item.category.toUpperCase();
      copy.append(name,meta);
      const price=document.createElement("em");price.textContent=rupees(item.price);
      button.append(art,copy,price);list.append(button);
    });
  }

  function renderBranchComparison(item){
    const wrap=$("[data-branch-comparison]");
    if(!wrap)return;
    wrap.replaceChildren();
    [["flagship","Sample flagship"],["city","Sample city store"]].forEach(([key,label])=>{
      const record=item.variants[state.size]?.[key]||{qty:null,ageHours:null,location:null};
      const stock=stockSummary(record);
      const article=document.createElement("article");
      article.className="sw-branch-card";
      article.dataset.active=String(state.branch===key);
      const head=document.createElement("div");head.className="sw-branch-card-head";
      const name=document.createElement("strong");name.textContent=label;
      const active=document.createElement("small");active.textContent=state.branch===key?"CURRENT BRANCH":"COMPARE";
      head.append(name,active);
      const quantity=document.createElement("b");quantity.className="sw-branch-quantity";quantity.textContent=stock.title;
      const freshness=document.createElement("p");freshness.className="sw-branch-freshness";freshness.textContent=stock.detail+" · "+stock.freshness;
      const location=document.createElement("p");location.className="sw-branch-location";
      location.textContent=record.location?record.location.zone+" · "+record.location.aisle+" · "+record.location.rack:"No mapped rack record";
      const use=document.createElement("button");use.type="button";use.className="sw-branch-use";
      use.textContent=state.branch===key?"Selected":"Use this branch";use.disabled=state.branch===key;
      use.addEventListener("click",()=>{
        state.branch=key;
        state.mode="journey";
        state.exploreZone=record.location?.zone||state.exploreZone;
        state.outcome=null;
        state.step=Math.max(state.step,3);
        const select=$("[data-branch-select]");if(select)select.value=key;
        render();
      });
      article.append(head,quantity,freshness,location,use);
      wrap.append(article);
    });
  }

  function renderLineage(item,record,location){
    const values={
      product:item.id,
      variant:item.id+"-"+state.size,
      branch:state.branch==="flagship"?"SAMPLE FLAGSHIP":"SAMPLE CITY",
      location:location?location.zone+" / "+location.rack:"No map record",
      retrieval:state.outcome?(state.outcome.includes("Found at")?"Found":"Exception"):"Not recorded"
    };
    const status={
      product:"ready",
      variant:"ready",
      branch:record.qty===null||record.qty===undefined?"unknown":"observed",
      location:location?"mapped":"missing",
      retrieval:state.outcome?"complete":"waiting"
    };
    $("[data-lineage-node]").forEach(node=>{
      const key=node.dataset.lineageNode;
      const value=$("[data-lineage-value='"+key+"']");
      if(value)value.textContent=values[key];
      node.dataset.state=status[key];
    });
  }

  function classifyReadiness(record){
    const hasQuantity=record.qty!==null&&record.qty!==undefined;
    const hasTimestamp=record.ageHours!==null&&record.ageHours!==undefined;
    const hasLocation=Boolean(record.location);
    const positive=hasQuantity&&record.qty>0;
    const inventoryText=hasQuantity?record.qty+" unit"+(record.qty===1?"":"s")+" · "+ageLabel(record.ageHours):"No quantity supplied";
    const locationText=hasLocation?[record.location.floor,record.location.zone,record.location.aisle,record.location.bay,record.location.rack].filter(Boolean).join(" · "):"No rack map record";

    if(!hasQuantity){
      return {group:"unknown",label:"Unknown stock signal",inventoryText,locationText,action:hasLocation?"Resolve stock source":"Resolve stock + rack",reason:hasLocation?"A location record exists, but no branch quantity was supplied.":"Neither a usable quantity nor a rack destination is recorded."};
    }
    if(record.qty===0){
      return {group:"zero",label:"Zero quantity observed",inventoryText,locationText,action:"Check another branch",reason:"This branch has no positive quantity in the sample observation."};
    }
    if(!hasLocation){
      const stale=hasTimestamp&&record.ageHours>4;
      return {group:"attention",label:"Positive · no rack map",inventoryText,locationText,action:stale?"Refresh signal + map rack":hasTimestamp?"Add rack mapping":"Add timestamp + rack map",reason:stale?"The positive quantity is older than four hours and has no mapped destination.":"A positive quantity does not provide a physical rack address."};
    }
    if(!hasTimestamp){
      return {group:"attention",label:"Positive · age unknown",inventoryText,locationText,action:"Add observation timestamp",reason:"The quantity and map record exist, but freshness cannot be assessed."};
    }
    if(record.ageHours>4){
      return {group:"attention",label:record.ageHours>24?"Positive · stale":"Positive · aging",inventoryText,locationText,action:"Refresh stock signal",reason:"The sample observation is older than the four-hour candidate window."};
    }
    return {group:"candidate",label:"Associate-check candidate",inventoryText,locationText,action:"Associate check",reason:"Recent positive sample quantity + mapped rack. Physical presence still needs confirmation."};
  }

  function renderReadinessLedger(){
    const host=$("[data-ledger-rows]");
    if(!host)return;
    const search=($("[data-ledger-search]")?.value||"").trim().toLowerCase();
    const decisionFilter=$("[data-ledger-state-filter]")?.value||"all";
    const branchFilter=$("[data-ledger-branch-filter]")?.value||"all";
    const entries=[];
    products.forEach(item=>{
      Object.keys(item.variants).forEach(size=>{
        ["flagship","city"].forEach(branch=>{
          const record=item.variants[size]?.[branch]||{qty:null,ageHours:null,location:null};
          entries.push({item,size,branch,record,decision:classifyReadiness(record)});
        });
      });
    });
    const counts={candidate:0,attention:0,zero:0,unknown:0};
    entries.forEach(entry=>counts[entry.decision.group]++);
    $("[data-ledger-total]").textContent=String(entries.length);
    $("[data-ledger-candidates]").textContent=String(counts.candidate);
    $("[data-ledger-review]").textContent=String(entries.length-counts.candidate);
    $("[data-ledger-unknown]").textContent=String(counts.unknown);

    const filtered=entries.filter(entry=>{
      const branchName=entry.branch==="flagship"?"Sample flagship":"Sample city store";
      const searchable=[entry.item.name,entry.item.id,entry.size,branchName,entry.decision.inventoryText,entry.decision.locationText].join(" ").toLowerCase();
      const matchesSearch=!search||searchable.includes(search);
      const matchesBranch=branchFilter==="all"||entry.branch===branchFilter;
      const group=entry.decision.group;
      const matchesDecision=decisionFilter==="all"||
        (decisionFilter==="review"&&group!=="candidate")||
        group===decisionFilter;
      return matchesSearch&&matchesBranch&&matchesDecision;
    });
    host.replaceChildren();
    if(!filtered.length){
      const row=document.createElement("tr"),cell=document.createElement("td");
      cell.colSpan=6;cell.className="sw-ledger-empty";cell.textContent="No sample observations match these filters. Clear the search or choose another decision state.";
      row.append(cell);host.append(row);
    }
    filtered.forEach(entry=>{
      const {item,size,branch,record,decision}=entry;
      const row=document.createElement("tr");
      row.dataset.readiness=decision.group;
      row.dataset.selected=String(item.id===state.productId&&size===state.size&&branch===state.branch);
      const productCell=document.createElement("td"),productName=document.createElement("strong"),productMeta=document.createElement("small");
      productName.textContent=item.name;productMeta.textContent=item.id+" · SIZE "+size;productCell.className="sw-ledger-product";productCell.append(productName,productMeta);
      const branchCell=document.createElement("td");branchCell.textContent=branch==="flagship"?"Sample flagship":"Sample city store";
      const inventoryCell=document.createElement("td"),signal=document.createElement("span"),inventoryMeta=document.createElement("small");
      signal.className="sw-ledger-signal";signal.dataset.state=decision.group;signal.textContent=decision.label;
      inventoryMeta.textContent=decision.inventoryText;inventoryCell.append(signal,inventoryMeta);
      const locationCell=document.createElement("td"),locationText=document.createElement("span"),locationMeta=document.createElement("small");
      locationText.className="sw-ledger-location";locationText.textContent=record.location?record.location.zone+" · "+record.location.rack:"No map record";
      locationMeta.textContent=record.location?record.location.floor+" · "+record.location.aisle+" · "+record.location.bay:"LOCATION NOT MAPPED";
      locationCell.append(locationText,locationMeta);
      const actionCell=document.createElement("td"),action=document.createElement("strong"),reason=document.createElement("small");
      action.className="sw-ledger-action";action.textContent=decision.action;reason.textContent=decision.reason;actionCell.append(action,reason);
      const inspectCell=document.createElement("td"),inspect=document.createElement("button");
      inspect.type="button";inspect.className="sw-ledger-inspect";inspect.textContent="Inspect";
      inspect.setAttribute("aria-label","Inspect "+item.name+", size "+size+", "+(branch==="flagship"?"sample flagship":"sample city store"));
      inspect.addEventListener("click",()=>{
        state.productId=item.id;state.size=size;state.branch=branch;state.mode="journey";
        state.exploreZone=record.location?.zone||state.exploreZone;state.outcome=null;state.step=3;
        const branchSelect=$("[data-branch-select]");if(branchSelect)branchSelect.value=branch;
        render();
        const motionReduced=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches||false;
        $(".sw-workbench")?.scrollIntoView({block:"start",behavior:motionReduced?"auto":"smooth"});
      });
      inspectCell.append(inspect);row.append(productCell,branchCell,inventoryCell,locationCell,actionCell,inspectCell);host.append(row);
    });
    const visible=$("[data-ledger-visible]");
    if(visible)visible.textContent="Showing "+filtered.length+" of "+entries.length+" sample observations";
  }

  function render(){
    const item=product(),record=observation(),stock=stockSummary(record),location=record.location;
    $("[data-selected-name]").textContent=item.name;
    $("[data-selected-price]").textContent=rupees(item.price);
    $("[data-selected-sku]").textContent=item.id+"-"+state.size;
    $("[data-selected-category]").textContent=item.category.toUpperCase();
    $("[data-selected-colour]").textContent=item.colour.toUpperCase();
    $("[data-stock-status]").textContent=stock.title;
    $("[data-stock-detail]").textContent=stock.detail;
    $("[data-stock-age]").textContent=stock.freshness;
    $("[data-stock-age]").dataset.state=stock.state;
    const locStatus=location?"Map record present":"No map entry";
    $("[data-location-status]").textContent=locStatus;
    $("[data-location-detail]").textContent=location?location.floor+" · "+location.aisle+" · "+location.bay+" · "+location.rack:"No floor, aisle or rack supplied for this sample variant.";
    $("[data-location-age]").textContent=location?"NOT PHYSICALLY VERIFIED HERE":"LOCATION NOT MAPPED";
    $("[data-destination-chip]").textContent=location?"MAPPED RECORD":"UNMAPPED";
    $("[data-destination-chip]").dataset.state=location?"mapped":"unmapped";
    $("[data-destination-title]").textContent=location?location.rack:"No rack record";
    $("[data-floor]").textContent=location?location.floor:"—";
    $("[data-zone]").textContent=location?location.zone:"—";
    $("[data-aisle]").textContent=location?location.aisle:"—";
    $("[data-rack]").textContent=location?location.rack:"—";
    $("[data-destination-note]").textContent=location?"Map record present in sample data. No physical rack audit is represented.":"This sample variant has no mapped physical destination. A stock quantity, if present, would not supply a rack address.";
    const selectedDestination=state.mode==="journey"?(location?location.zone:null):state.exploreZone;
    $("[data-scene-target]").textContent=selectedDestination?(state.mode==="journey"?"SKU DESTINATION / "+selectedDestination:"EXPLORING ZONE / "+selectedDestination):"NO MAPPED SKU DESTINATION";
    $("[data-map-heading]").textContent=state.mode==="journey"?(location?"Route to the selected rack":"No rack route for this variant"):"Explore a sample rack zone";
    $("[data-map-mode-label]").textContent=state.mode==="journey"?"SKU destination":"Zone exploration";
    $$("[data-mode]").forEach(button=>{const active=button.dataset.mode===state.mode;button.classList.toggle("is-active",active);button.setAttribute("aria-pressed",String(active));});
    renderProducts();
    renderSizes();
    renderBranchComparison(item);
    renderLineage(item,record,location);
    renderReadinessLedger();
    renderMap(selectedDestination,location?.zone||null);
    sceneController?.setTarget(selectedDestination);
    sceneController?.setProductTone(item.tone);
    $("[data-camera-view]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.cameraView===state.cameraView)));
    const canRecord=Boolean(location);
    $$("[data-associate-outcome]").forEach(button=>button.disabled=!canRecord);
    if(state.outcome){
      $("[data-associate-result]").textContent=state.outcome+" · "+state.outcomeAt+" · local simulated event only.";
    }else{
      $("[data-associate-result]").textContent=canRecord?"No sample retrieval outcome recorded yet.":"A location map entry is required before this demo can simulate a rack check.";
    }
    setStep(state.step);
  }

  function renderSizes(){
    const wrap=$("[data-size-options]");wrap.replaceChildren();
    Object.keys(product().variants).forEach(size=>{
      const button=document.createElement("button");button.type="button";button.dataset.size=size;button.textContent=size;button.setAttribute("aria-pressed",String(size===state.size));
      button.addEventListener("click",()=>{state.size=size;state.outcome=null;state.mode="journey";state.exploreZone=observation().location?.zone||state.exploreZone;state.step=Math.max(state.step,2);render();});
      wrap.append(button);
    });
  }

  function renderMap(targetZone,skuZone){
    const path=$("[data-map-route]");
    const target=targetZone?zones[targetZone]:null;
    if(!target){path.setAttribute("d","");}
    else{
      const {x,y}=target;
      const approachY=y>250?258:257;
      const routeStart="M 54 323 L 54 270 L 55 257 L "+Math.max(55,x-55)+" 257";
      path.setAttribute("d",routeStart+" L "+x+" "+(y+39)+" L "+x+" "+y);
    }
    $$("[data-map-zone]").forEach(group=>{
      const id=group.dataset.mapZone;
      group.classList.toggle("is-active",id===targetZone);
      group.classList.toggle("is-destination",Boolean(skuZone)&&id===skuZone);
      group.setAttribute("aria-label",(id===skuZone?"Selected SKU destination: ":"Explore zone ")+id);
    });
  }

  function chooseProduct(id){
    const chosen=products.find(item=>item.id===id);if(!chosen)return;
    state.productId=chosen.id;state.size=Object.keys(chosen.variants).includes("M")?"M":Object.keys(chosen.variants)[0];
    state.mode="journey";state.exploreZone=chosen.variants[state.size][state.branch]?.location?.zone||state.exploreZone;
    state.outcome=null;state.step=1;render();
  }
  function chooseExploreZone(id){
    if(!zones[id])return;
    state.mode="explore";state.exploreZone=id;state.step=Math.max(state.step,4);render();
  }

  function initUI(){
    $("[data-product-search]")?.addEventListener("input",renderProducts);
    $("[data-ledger-search]")?.addEventListener("input",renderReadinessLedger);
    $("[data-ledger-state-filter]")?.addEventListener("change",renderReadinessLedger);
    $("[data-ledger-branch-filter]")?.addEventListener("change",renderReadinessLedger);
    $("[data-product-list]")?.addEventListener("click",event=>{
      const button=event.target.closest("[data-product-id]");if(button)chooseProduct(button.dataset.productId);
    });
    $("[data-branch-select]")?.addEventListener("change",event=>{
      state.branch=event.target.value;state.mode="journey";state.exploreZone=observation().location?.zone||state.exploreZone;state.outcome=null;state.step=Math.max(state.step,3);render();
    });
    $$("[data-step]").forEach(button=>button.addEventListener("click",()=>setStep(Number(button.dataset.step))));
    $("[data-step-prev]")?.addEventListener("click",()=>setStep(state.step-1));
    $("[data-step-next]")?.addEventListener("click",()=>setStep(state.step===5?0:state.step+1));
    $("[data-mode]").forEach(button=>button.addEventListener("click",()=>{
      state.mode=button.dataset.mode;
      if(state.mode==="explore")state.exploreZone=observation().location?.zone||state.exploreZone;
      render();
    }));
    $("[data-category-filter]").forEach(button=>button.addEventListener("click",()=>{
      state.category=button.dataset.categoryFilter||"All";
      renderProducts();
    }));
    $("[data-camera-view]").forEach(button=>button.addEventListener("click",()=>{
      state.cameraView=button.dataset.cameraView;
      sceneController?.setCameraView(state.cameraView);
      $("[data-camera-view]").forEach(control=>control.setAttribute("aria-pressed",String(control===button)));
    }));
    document.addEventListener("keydown",event=>{
      if(event.defaultPrevented||event.metaKey||event.ctrlKey||event.altKey)return;
      const target=event.target;
      const typing=target instanceof HTMLElement&&target.matches("input,textarea,select,[contenteditable='true']");
      if(typing)return;
      if(event.key==="/"){
        event.preventDefault();
        const search=$("[data-product-search]");
        search?.focus();
        search?.scrollIntoView({block:"nearest",behavior:window.matchMedia?.("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
      }else if(/^[1-6]$/.test(event.key)){
        setStep(Number(event.key)-1);
      }
    });
    $("[data-floor-map]")?.addEventListener("click",event=>{
      const group=event.target.closest("[data-map-zone]");if(group)chooseExploreZone(group.dataset.mapZone);
    });
    $("[data-floor-map]")?.addEventListener("keydown",event=>{
      if((event.key==="Enter"||event.key===" ")&&event.target.matches("[data-map-zone]")){event.preventDefault();chooseExploreZone(event.target.dataset.mapZone);}
    });
    $$("[data-associate-outcome]").forEach(button=>button.addEventListener("click",()=>{
      if(!observation().location)return;
      state.outcome=button.dataset.associateOutcome==="found"?"Found at mapped rack (simulated)":"Not found — exception flagged (simulated)";
      state.outcomeAt=new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"});
      state.step=5;render();
    }));
    $$("[data-zoom]").forEach(button=>button.addEventListener("click",()=>sceneController?.zoom(button.dataset.zoom==="in"?-1:1)));
    $("[data-reset-view]")?.addEventListener("click",()=>sceneController?.reset());
    $("[data-motion-toggle]")?.addEventListener("click",event=>{
      const paused=event.currentTarget.getAttribute("aria-pressed")!=="true";
      event.currentTarget.setAttribute("aria-pressed",String(paused));
      event.currentTarget.textContent=paused?"Resume motion":"Pause motion";
      sceneController?.pause(paused);
    });
    render();
  }

  function fallbackScene(message){
    const fallback=$("[data-scene-fallback]");
    if(fallback){fallback.hidden=false;fallback.textContent=message;}
  }

  function initThree(THREE){
    const host=$("[data-scene-host]");
    if(!host)return;
    const reduced=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches||false;
    const mobile=window.matchMedia?.("(max-width: 760px)").matches||false;
    let renderer;
    try{
      renderer=new THREE.WebGLRenderer({alpha:true,antialias:!mobile,powerPreference:"low-power"});
    }catch(error){
      fallbackScene("3D rendering is unavailable on this device. The interactive floor map and product journey remain fully usable.");
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,mobile?1:1.45));
    renderer.setClearColor(0x000000,0);
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.12;
    renderer.domElement.setAttribute("aria-hidden","true");
    host.prepend(renderer.domElement);
    const scene=new THREE.Scene();
    scene.fog=new THREE.Fog(0x302b25,18,34);
    const camera=new THREE.PerspectiveCamera(38,1,.1,80);
    const target=new THREE.Vector3(0,.45,0);
    let radius=18,yaw=.74,pitch=.53,width=1,height=1,visible=false,paused=reduced,raf=0,disposed=false,routeCurve=null;
    const clock=new THREE.Clock();
    const racks=new Map();
    const raycaster=new THREE.Raycaster();
    const pointer=new THREE.Vector2();
    const rayMeshes=[];
    const materials=[];
    const box=(w,h,d,material,x,y,z,parent=scene)=>{
      const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);
      mesh.position.set(x,y,z);mesh.castShadow=false;mesh.receiveShadow=false;parent.add(mesh);return mesh;
    };
    const cylinder=(radiusTop,radiusBottom,length,material,x,y,z,rotationZ=0,parent=scene)=>{
      const mesh=new THREE.Mesh(new THREE.CylinderGeometry(radiusTop,radiusBottom,length,14),material);
      mesh.position.set(x,y,z);mesh.rotation.z=rotationZ;parent.add(mesh);return mesh;
    };
    const makeMaterial=(color,roughness=.58,metalness=.08)=>{
      const material=new THREE.MeshStandardMaterial({color,roughness,metalness});materials.push(material);return material;
    };
    scene.add(new THREE.HemisphereLight(0xf6efe3,0x5e5245,2.15));
    const ambient=new THREE.AmbientLight(0xffffff,.45);scene.add(ambient);
    const keyLight=new THREE.DirectionalLight(0xfff2de,2.1);keyLight.position.set(-5,10,7);scene.add(keyLight);
    const fillLight=new THREE.PointLight(0xcab393,22,22,2);fillLight.position.set(5,6,-4);scene.add(fillLight);

    const floor= new THREE.Mesh(new THREE.PlaneGeometry(16,12),makeMaterial(0xcfc6b9,.88,.02));
    floor.rotation.x=-Math.PI/2;floor.position.y=-.04;scene.add(floor);
    const grid=new THREE.GridHelper(16,16,0xb6aa99,0xc1b6a8);grid.position.y=-.025;
    grid.material.transparent=true;grid.material.opacity=.24;scene.add(grid);
    const backWall=box(16,.18,.22,makeMaterial(0x8c8174),0,2.0,-5.85);
    const leftWall=box(.18,2.0,11.8,makeMaterial(0x94887b),-7.9,1,-.1);
    box(15.8,.16,.5,makeMaterial(0xb2a28e),0,.12,-5.55);
    box(.7,2.1,.18,makeMaterial(0xb2a28e),-5.9,1,-5.65);

    const makeGarment=(color)=>{
      const shape=new THREE.Shape();
      shape.moveTo(-.25,.62);shape.lineTo(-.12,.78);shape.lineTo(-.05,.73);shape.lineTo(0,.66);
      shape.lineTo(.05,.73);shape.lineTo(.12,.78);shape.lineTo(.25,.62);shape.lineTo(.46,.39);
      shape.lineTo(.34,.22);shape.lineTo(.25,.31);shape.lineTo(.25,-.57);shape.lineTo(-.25,-.57);
      shape.lineTo(-.25,.31);shape.lineTo(-.34,.22);shape.lineTo(-.46,.39);shape.closePath();
      const geo=new THREE.ExtrudeGeometry(shape,{depth:.07,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.025,bevelThickness:.02,curveSegments:8});
      const mesh=new THREE.Mesh(geo,makeMaterial(color,.52,.03));mesh.castShadow=true;return mesh;
    };
    const zonePositions=Object.entries(zones);
    zonePositions.forEach(([id,zone],index)=>{
      const group=new THREE.Group();group.position.set(zone.world[0],0,zone.world[1]);scene.add(group);
      const highlight=new THREE.Mesh(new THREE.RingGeometry(.92,1.08,52),new THREE.MeshBasicMaterial({color:0x604840,transparent:true,opacity:.78,side:THREE.DoubleSide}));
      highlight.rotation.x=-Math.PI/2;highlight.position.y=.085;highlight.visible=false;group.add(highlight);
      highlightRings.set(id,highlight);
      const wood=makeMaterial(0x766858,.65,.12);
      const rail=makeMaterial(0xb6a58f,.3,.68);
      const base=box(2.05,.12,1.2,wood,0,.1,0,group);
      base.userData.zoneId=id;rayMeshes.push(base);
      cylinder(.035,.035,2.12,rail,-.9,1.85,0,0,group);
      cylinder(.035,.035,2.12,rail,.9,1.85,0,0,group);
      cylinder(.04,.04,1.9,rail,0,2.17,0,Math.PI/2,group);
      for(let garmentIndex=0;garmentIndex<4;garmentIndex++){
        const tones=[0xc8b9a4,0x9d8b78,0x6f665d,0xb4a28a];
        const garment=makeGarment(tones[(index+garmentIndex)%tones.length]);
        garment.position.set(-.66+garmentIndex*.44,.82,0.04);
        group.add(garment);
        const hanger=cylinder(.012,.012,.27,rail,-.66+garmentIndex*.44,1.54,.04,Math.PI/2,group);
        hanger.userData.zoneId=id;rayMeshes.push(hanger);
      }
      const shelf=box(1.65,.07,.62,makeMaterial(0x9e8e79),0,.43,-.24,group);
      shelf.userData.zoneId=id;rayMeshes.push(shelf);
      const labelCanvas=document.createElement("canvas");labelCanvas.width=256;labelCanvas.height=96;
      const context=labelCanvas.getContext("2d");
      context.fillStyle="#302b25";context.fillRect(0,0,256,96);
      context.strokeStyle="#b79c7d";context.lineWidth=4;context.strokeRect(3,3,250,90);
      context.fillStyle="#f3f0e9";context.font="bold 36px Arial";context.textAlign="center";context.textBaseline="middle";context.fillText(id,128,48);
      const texture=new THREE.CanvasTexture(labelCanvas);
      const label=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false}));
      label.position.set(0,2.64,.06);label.scale.set(1.08,.4,1);group.add(label);
      group.traverse(object=>{if(object.isMesh)object.userData.zoneId=id;});
      racks.set(id,{group,position:zone.world});
    });

    // Entrance marker and a small centre display give the floor plan a readable spatial frame.
    const entry= new THREE.Mesh(new THREE.CylinderGeometry(.28,.36,.08,28),makeMaterial(0x9a8061,.35,.5));
    entry.position.set(-6.45,.03,4.65);scene.add(entry);
    const entryRing=new THREE.Mesh(new THREE.TorusGeometry(.43,.018,8,44),new THREE.MeshBasicMaterial({color:0xc4a783,transparent:true,opacity:.8}));
    entryRing.rotation.x=Math.PI/2;entryRing.position.set(-6.45,.1,4.65);scene.add(entryRing);
    const display=box(1.45,.74,1.05,makeMaterial(0x9e8f7d,.7,.12),0,.37,.0);
    box(1.52,.06,1.12,makeMaterial(0xc8b69c,.45,.18),0,.78,.0);
    const displayGarment=makeGarment(0xb9968b);displayGarment.position.set(0,.86,.56);displayGarment.scale.setScalar(.65);scene.add(displayGarment);

    const markerGeometry=new THREE.RingGeometry(.92,1.02,56);markerGeometry.rotateX(-Math.PI/2);
    const markerMaterial=new THREE.MeshBasicMaterial({color:0x604840,transparent:true,opacity:.92,side:THREE.DoubleSide});
    const targetMarker=new THREE.Mesh(markerGeometry,markerMaterial);targetMarker.position.y=.08;targetMarker.visible=false;scene.add(targetMarker);
    const pulse=new THREE.Mesh(new THREE.SphereGeometry(.075,16,12),new THREE.MeshBasicMaterial({color:0xe6d6c1}));
    pulse.visible=false;scene.add(pulse);
    const routeMaterial=new THREE.MeshBasicMaterial({color:0x80614d,transparent:true,opacity:.86});
    const highlightRings=new Map();
    let routeMesh=null;
    const render=()=>renderer.render(scene,camera);
    const updateCamera=()=>{
      const horizontal=radius*Math.cos(pitch);
      camera.position.set(target.x+horizontal*Math.sin(yaw),target.y+radius*Math.sin(pitch),target.z+horizontal*Math.cos(yaw));
      camera.lookAt(target);render();
    };
    const setCameraView=view=>{
      state.cameraView=["wide","overhead","rack"].includes(view)?view:"wide";
      if(state.cameraView==="wide"){
        radius=18;yaw=.74;pitch=.53;target.set(0,.45,0);
      }else if(state.cameraView==="overhead"){
        radius=21;yaw=0;pitch=1.08;target.set(0,.2,0);
      }else{
        const id=state.mode==="journey"?observation().location?.zone:state.exploreZone;
        const zone=id?zones[id]:null;
        radius=13;yaw=.68;pitch=.43;target.set(zone?.world[0]||0,.62,zone?.world[1]||0);
      }
      updateCamera();
      $("[data-camera-view]").forEach(button=>button.setAttribute("aria-pressed",String(button.dataset.cameraView===state.cameraView)));
    };
    const setTarget=id=>{
      const zone=id?zones[id]:null;
      if(routeMesh){scene.remove(routeMesh);routeMesh.geometry.dispose();routeMesh=null;}
      if(!zone){targetMarker.visible=false;pulse.visible=false;routeCurve=null;highlightRings.forEach(ring=>ring.visible=false);render();return;}
      targetMarker.visible=true;targetMarker.position.set(zone.world[0],.09,zone.world[1]);
      highlightRings.forEach((ring,zoneId)=>{ring.visible=zoneId===id;});
      const start=new THREE.Vector3(-6.45,.14,4.65);
      const points=[start,new THREE.Vector3(-6.1,.14,2.5),new THREE.Vector3(-.1,.14,2.5),new THREE.Vector3(zone.world[0],.14,zone.world[1]+1.35),new THREE.Vector3(zone.world[0],.14,zone.world[1])];
      routeCurve=new THREE.CatmullRomCurve3(points);
      routeMesh=new THREE.Mesh(new THREE.TubeGeometry(routeCurve,100,.025,7,false),routeMaterial);scene.add(routeMesh);
      pulse.visible=true;pulse.position.copy(routeCurve.getPointAt(.03));
      if(state.cameraView==="rack")setCameraView("rack");
      render();
    };
    const resize=()=>{
      const rect=host.getBoundingClientRect();width=Math.max(1,rect.width);height=Math.max(1,rect.height);
      renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();updateCamera();
    };
    const updateAnimation=()=>{
      if(disposed||raf||paused||!visible||document.hidden)return;
      const tick=()=>{
        if(disposed||paused||!visible||document.hidden){raf=0;return;}
        const t=clock.getElapsedTime();
        if(routeCurve){pulse.position.copy(routeCurve.getPointAt((t*.09)%1));pulse.scale.setScalar(.82+Math.sin(t*3)*.13);}
        entryRing.rotation.z+=.001;
        render();raf=requestAnimationFrame(tick);
      };
      raf=requestAnimationFrame(tick);
    };
    const stopAnimation=()=>{if(raf){cancelAnimationFrame(raf);raf=0;}};
    const setPaused=value=>{paused=value||reduced;if(paused)stopAnimation();else updateAnimation();render();};
    const observer=("IntersectionObserver" in window)?new IntersectionObserver(entries=>{
      visible=entries.some(entry=>entry.isIntersecting);if(visible)updateAnimation();else stopAnimation();
    },{rootMargin:"120px"}):null;
    if(observer){observer.observe(host);visible=true;}else visible=true;
    const resizeObserver=("ResizeObserver" in window)?new ResizeObserver(resize):null;
    if(resizeObserver)resizeObserver.observe(host);else window.addEventListener("resize",resize,{passive:true});
    resize();

    let dragging=false,startX=0,startY=0,lastX=0,lastY=0,moved=false,pointerId=null;
    host.addEventListener("pointerdown",event=>{
      if(event.pointerType==="mouse"&&event.button!==0)return;
      dragging=true;moved=false;pointerId=event.pointerId;startX=lastX=event.clientX;startY=lastY=event.clientY;
      try{host.setPointerCapture(event.pointerId);}catch(_error){}
    },{passive:true});
    host.addEventListener("pointermove",event=>{
      if(!dragging||event.pointerId!==pointerId)return;
      const dx=event.clientX-lastX,dy=event.clientY-lastY;
      if(Math.abs(event.clientX-startX)+Math.abs(event.clientY-startY)>5)moved=true;
      yaw-=dx*.008;pitch=Math.max(.2,Math.min(1.05,pitch+dy*.006));lastX=event.clientX;lastY=event.clientY;updateCamera();
    },{passive:true});
    const finishPointer=event=>{
      if(!dragging||event?.pointerId!==undefined&&event.pointerId!==pointerId)return;
      dragging=false;pointerId=null;
      if(!moved&&event){
        const rect=renderer.domElement.getBoundingClientRect();
        pointer.x=((event.clientX-rect.left)/rect.width)*2-1;
        pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;
        raycaster.setFromCamera(pointer,camera);
        const hit=raycaster.intersectObjects(rayMeshes,false)[0];
        const id=hit?.object?.userData?.zoneId;
        if(id)chooseExploreZone(id);
      }
    };
    host.addEventListener("pointerup",finishPointer,{passive:true});
    host.addEventListener("pointercancel",finishPointer,{passive:true});
    host.addEventListener("lostpointercapture",finishPointer,{passive:true});
    const reset=()=>setCameraView("wide");
    sceneController={
      setTarget,
      setCameraView,
      setProductTone:tone=>{if(displayGarment?.material?.color)displayGarment.material.color.set(tone);render();},
      zoom:delta=>{radius=Math.max(12,Math.min(24,radius+delta));updateCamera();},
      reset,
      pause:setPaused
    };
    if(!reduced)updateAnimation();
    setTarget(state.mode==="journey"?observation().location?.zone:state.exploreZone);
    setCameraView(state.cameraView||"wide");
    if(displayGarment?.material?.color)displayGarment.material.color.set(product().tone);
    const fallback=$("[data-scene-fallback]");if(fallback)fallback.hidden=true;
    host.dataset.webgl="ready";
    host.addEventListener("webglcontextlost",event=>{event.preventDefault();setPaused(true);fallbackScene("The 3D graphics context was interrupted. Use the interactive floor map below to continue.");});
    document.addEventListener("visibilitychange",()=>{if(document.hidden)stopAnimation();else updateAnimation();});
    return sceneController;
  }

  function setSpatialControlsEnabled(enabled){
    $$("[data-camera-view],[data-zoom],[data-reset-view],[data-motion-toggle]").forEach(button=>{button.disabled=!enabled;});
  }
  async function loadThreeScene(){
    if(sceneController||spatialLoading||window.VENDORAExperience?.getEffectiveMode?.()==="lightweight")return;
    spatialLoading=true;
    try{
      if(!threeModulePromise)threeModulePromise=import("https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js");
      const THREE=await threeModulePromise;
      if(window.VENDORAExperience?.getEffectiveMode?.()==="lightweight")return;
      sceneController=initThree(THREE)||null;setSpatialControlsEnabled(Boolean(sceneController));
      sceneController?.setTarget(state.mode==="journey"?observation().location?.zone:state.exploreZone);
    }catch(error){
      threeModulePromise=null;console.warn("VENDORA Store World WebGL module unavailable:",error);
      fallbackScene("The 3D module could not load in this browser. The interactive floor map and product journey remain available.");setSpatialControlsEnabled(false);
    }finally{spatialLoading=false;}
  }
  function watchSceneUntilVisible(){
    const host=$("[data-scene-host]");
    if(!host||window.VENDORAExperience?.getEffectiveMode?.()==="lightweight")return;
    spatialObserver?.disconnect();
    if("IntersectionObserver"in window){
      spatialObserver=new IntersectionObserver(entries=>{
        if(entries.some(entry=>entry.isIntersecting)){spatialObserver?.disconnect();loadThreeScene();}
      },{rootMargin:"280px 0px"});
      spatialObserver.observe(host);
    }else loadThreeScene();
  }
  function syncSpatialMode(effective){
    if(effective==="lightweight"){
      spatialObserver?.disconnect();sceneController?.pause(true);setSpatialControlsEnabled(false);
      fallbackScene("Lightweight mode is active. The 3D scene is off; the interactive floor map and product journey remain fully usable.");
    }else if(sceneController){sceneController.pause(false);setSpatialControlsEnabled(true);}
    else{setSpatialControlsEnabled(false);fallbackScene("Preparing the 3D store. The interactive floor map below remains available without WebGL.");watchSceneUntilVisible();}
  }
  initUI();setSpatialControlsEnabled(false);
  syncSpatialMode(window.VENDORAExperience?.getEffectiveMode?.()||"immersive");
  window.addEventListener("vendora:experience-mode-change",event=>syncSpatialMode(event.detail?.effective||window.VENDORAExperience?.getEffectiveMode?.()||"immersive"));
})();