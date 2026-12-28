(()=>{"use strict";
const KEY="vendora.demo.store.v1";
const seed=[
{product_id:"VD-1001",sku:"VD-1001-BLS-M",product_name:"Pastel embroidered kurta",category:"Ethnic wear",price:2999,size:"M",colour:"Blush",fit:"Relaxed",style_tags:"Classic|Fusion",occasion_tags:"Wedding|Sangeet|Festive",image_url:"",branch:"Sample flagship",stock_qty:"8",updated_at:new Date(Date.now()-2*3600000).toISOString(),floor:"Level 01",zone:"B03",aisle:"Aisle 04",bay:"Bay B",rack:"Rack 03"},
{product_id:"VD-1002",sku:"VD-1002-OLV-M",product_name:"Earth-tone co-ord set",category:"Co-ord sets",price:4499,size:"M",colour:"Olive",fit:"Regular",style_tags:"Minimal|Fusion",occasion_tags:"Everyday|Travel|Party",image_url:"",branch:"Sample flagship",stock_qty:"2",updated_at:new Date(Date.now()-5*3600000).toISOString(),floor:"Level 01",zone:"A02",aisle:"Aisle 02",bay:"Bay A",rack:"Rack 02"},
{product_id:"VD-1003",sku:"VD-1003-CLY-S",product_name:"Soft-drape festive dress",category:"Dresses",price:5499,size:"S",colour:"Clay",fit:"Relaxed",style_tags:"Classic|Statement",occasion_tags:"Wedding|Sangeet|Party",image_url:"",branch:"Sample flagship",stock_qty:"0",updated_at:new Date(Date.now()-30*3600000).toISOString(),floor:"Level 01",zone:"C01",aisle:"Aisle 01",bay:"Bay C",rack:"Rack 01"},
{product_id:"VD-1004",sku:"VD-1004-CRM-L",product_name:"Linen relaxed shirt",category:"Shirts & tops",price:2199,size:"L",colour:"Cream",fit:"Relaxed",style_tags:"Minimal|Classic",occasion_tags:"Everyday|Work|Travel",image_url:"",branch:"Sample flagship",stock_qty:"5",updated_at:new Date(Date.now()-90*60000).toISOString(),floor:"Level 02",zone:"D02",aisle:"Aisle 03",bay:"Bay D",rack:"Rack 04"},
{product_id:"VD-1005",sku:"VD-1005-INK-XL",product_name:"Structured evening jacket",category:"Outerwear",price:6999,size:"XL",colour:"Ink",fit:"Slim",style_tags:"Statement|Minimal",occasion_tags:"Party|Work|Evening",image_url:"",branch:"Sample flagship",stock_qty:"",updated_at:"",floor:"",zone:"",aisle:"",bay:"",rack:""},
{product_id:"VD-1006",sku:"VD-1006-SND-M",product_name:"Soft cotton kurta set",category:"Ethnic wear",price:3799,size:"M",colour:"Sand",fit:"Regular",style_tags:"Classic|Minimal",occasion_tags:"Everyday|Festive",image_url:"",branch:"Sample flagship",stock_qty:"3",updated_at:new Date(Date.now()-55*3600000).toISOString(),floor:"Level 01",zone:"B04",aisle:"Aisle 04",bay:"Bay B",rack:"Rack 05"}
];
function clone(v){return JSON.parse(JSON.stringify(v))}
function read(){try{const v=JSON.parse(localStorage.getItem(KEY));if(Array.isArray(v)&&v.every(x=>x&&x.sku))return v;}catch(e){}return clone(seed)}
function write(rows){if(!Array.isArray(rows))throw new TypeError("Records must be an array");localStorage.setItem(KEY,JSON.stringify(rows));window.dispatchEvent(new CustomEvent("vendora:data-change",{detail:{count:rows.length}}));return rows}
const EVENT_KEY=KEY+".events";const SHORTLIST_KEY=KEY+".shortlist";
function getEvents(){try{const v=JSON.parse(localStorage.getItem(EVENT_KEY));return Array.isArray(v)?v:[]}catch(e){return []}}
function trackEvent(type,detail){const events=getEvents();events.push({id:(Date.now().toString(36)+Math.random().toString(36).slice(2,8)),type,at:new Date().toISOString(),detail:detail||{}});localStorage.setItem(EVENT_KEY,JSON.stringify(events.slice(-1000)));return events.length}
function getShortlist(){try{const v=JSON.parse(localStorage.getItem(SHORTLIST_KEY));return Array.isArray(v)?v:[]}catch(e){return []}}
function saveShortlist(items){localStorage.setItem(SHORTLIST_KEY,JSON.stringify(items));return getShortlist()}
function reset(){localStorage.removeItem(EVENT_KEY);localStorage.removeItem(SHORTLIST_KEY);return write(clone(seed))}
window.VendoraData={key:KEY,eventKey:EVENT_KEY,seed:clone(seed),getRecords:()=>clone(read()),saveRecords:rows=>write(clone(rows)),getEvents,trackEvent,getShortlist,saveShortlist,reset};
})();