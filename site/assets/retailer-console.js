
(function(){
'use strict';
var seed=window.VendoraData.seed,rows=window.VendoraData.getRecords(),editing=-1,lastEditTrigger=null,activeZoneKey='',activeRackKey='';
var fields=['product_id','sku','product_name','category','price','size','colour','fit','style_tags','occasion_tags','image_url','branch','stock_qty','updated_at','floor','zone','aisle','bay','rack'];
var $=function(id){return document.getElementById(id)};
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function toast(msg){var t=$('toast');t.textContent=msg;t.classList.add('show');setTimeout(function(){t.classList.remove('show')},2400)}
function age(r){if(!r.updated_at)return 'unknown';var t=Date.parse(r.updated_at);if(!Number.isFinite(t))return 'unknown';return Date.now()-t>86400000?'stale':'fresh'}
function stock(r){if(r.stock_qty===''||r.stock_qty==null)return 'unknown';var n=Number(r.stock_qty);if(!Number.isFinite(n))return 'unknown';if(n<=0)return 'out';if(n<=2)return 'low';return 'available'}
function mapped(r){return !!(r.floor&&r.zone&&r.aisle&&r.bay&&r.rack)}
function badge(s){var cls=s==='fresh'||s==='available'?'good':s==='stale'||s==='low'?'stale':s==='out'?'low':'unknown';return '<span class="status '+cls+'">'+esc(s.toUpperCase())+'</span>'}
function pct(n,d){return d?Math.round(n/d*100):0}
function location(r){return mapped(r)?[r.floor,r.zone,r.aisle,r.bay,r.rack].join(' / '):'Not fully mapped'}
function renderOverview(){
var total=rows.length,positive=rows.filter(function(r){return stock(r)==='available'||stock(r)==='low'}).length,map=rows.filter(mapped).length,attention=rows.filter(function(r){return age(r)!=='fresh'||stock(r)==='unknown'||!mapped(r)}).length;
$('m-products').textContent=total;$('m-stock').textContent=pct(rows.filter(function(r){return stock(r)==='available'||stock(r)==='low'}).length,total)+'%';$('m-mapped').textContent=pct(map,total)+'%';$('m-attention').textContent=attention;
var cat=pct(rows.filter(function(r){return r.product_id&&r.product_name&&r.category}).length,total),variants=pct(rows.filter(function(r){return r.sku&&r.size&&r.colour}).length,total),st=pct(rows.filter(function(r){return r.stock_qty!==''&&r.stock_qty!=null}).length,total),mp=pct(map,total);
[['catalogue',cat],['variants',variants],['stock',st],['mapping',mp]].forEach(function(x){$('bar-'+x[0]).style.width=x[1]+'%';$('bar-'+x[0]+'-n').textContent=x[1]+'%'});
var signals=[];if(rows.some(function(r){return age(r)==='stale'}))signals.push(['Inventory feed is stale','At least one record has not refreshed within 24 hours.','Review the source refresh schedule.']);if(rows.some(function(r){return !mapped(r)}))signals.push(['Some products have no rack destination','A product can be matched but cannot be guided to a verified physical location.','Complete and validate the rack map.']);if(rows.some(function(r){return stock(r)==='out'}))signals.push(['Unavailable variants exist','Some mapped products currently have zero reported stock.','Keep unavailable variants out of confident results.']);if(rows.some(function(r){return stock(r)==='unknown'}))signals.push(['Stock quantity is unknown','Missing quantity must not be presented as in stock.','Resolve missing or untrusted inventory fields.']);
$('overview-signals').innerHTML=signals.length?signals.map(function(s){return '<div class="signal"><i></i><div><b>'+esc(s[0])+'</b><small>'+esc(s[1])+' '+esc(s[2])+'</small></div><em>REVIEW</em></div>'}).join(''):'<div class="signal"><i></i><div><b>No sample issues detected</b><small>Check the source and physical store anyway before a pilot.</small></div></div>';
}
function renderCatalogue(){
var q=($('catalogue-search').value||'').toLowerCase(),cat=$('category-filter').value,st=$('stock-filter').value;
var cats=Array.from(new Set(rows.map(function(r){return r.category}).filter(Boolean))).sort(),select=$('category-filter'),old=select.value;select.innerHTML='<option value="">All categories</option>'+cats.map(function(c){return '<option>'+esc(c)+'</option>'}).join('');select.value=cats.indexOf(old)>=0?old:'';
var list=rows.filter(function(r){var hay=[r.product_id,r.sku,r.product_name,r.category,r.colour,r.rack,r.zone].join(' ').toLowerCase();return (!q||hay.indexOf(q)>=0)&&(!cat||r.category===cat)&&(!st||stock(r)===st)});
$('catalogue-body').innerHTML=list.map(function(r){var i=rows.indexOf(r);return '<tr><td><b>'+esc(r.product_name)+'</b><small>'+esc(r.sku)+' · '+esc(r.product_id)+'</small></td><td>'+esc(r.category)+'</td><td>'+esc(r.colour)+' / '+esc(r.size)+' / '+esc(r.fit||'Fit not supplied')+'</td><td>₹'+Number(r.price||0).toLocaleString('en-IN')+'</td><td>'+badge(stock(r))+' '+esc(r.stock_qty===''?'—':r.stock_qty)+'</td><td>'+esc(location(r))+'</td><td>'+badge(age(r))+'</td><td><button class="rowbtn" data-edit="'+i+'">Edit mapping</button></td></tr>'}).join('');
$('catalogue-empty').hidden=!!list.length;bindEdit();
}
function renderInventory(){
var selector=$('inventory-branch-filter'),old=selector.value,branches=Array.from(new Set(rows.map(function(r){return r.branch}).filter(Boolean))).sort();selector.innerHTML='<option value="">All branches</option>'+branches.map(function(b){return '<option>'+esc(b)+'</option>'}).join('');selector.value=branches.indexOf(old)>=0?old:'';
var list=rows.filter(function(r){return !selector.value||r.branch===selector.value});$('i-positive').textContent=list.filter(function(r){return Number(r.stock_qty)>0}).length;$('i-low').textContent=list.filter(function(r){return stock(r)==='low'}).length;$('i-stale').textContent=list.filter(function(r){return age(r)==='stale'}).length;$('i-unknown').textContent=list.filter(function(r){return stock(r)==='unknown'}).length;
$('inventory-body').innerHTML=list.map(function(r,i){return '<tr><td><b>'+esc(r.sku)+'</b></td><td>'+esc(r.product_name)+'</td><td>'+esc(r.branch)+'</td><td>'+esc(r.stock_qty===''?'—':r.stock_qty)+'</td><td>'+badge(stock(r))+'</td><td>'+esc(r.updated_at?new Date(r.updated_at).toLocaleString():'Not supplied')+'</td><td>'+badge(age(r))+'</td><td><button class="rowbtn" data-edit="'+rows.indexOf(r)+'">Edit</button></td></tr>'}).join('');bindEdit();
}


function renderSpatialMap(branchValue,floorValue){
var branchRows=rows.filter(function(r){return !branchValue||(branchValue==='__unassigned__'?!r.branch:r.branch===branchValue)});
var floorRows=branchRows.filter(function(r){return !floorValue||(floorValue==='__unassigned__'?!r.floor:r.floor===floorValue)});
var groups={};
floorRows.forEach(function(r){
 var key=JSON.stringify([r.branch||'',r.floor||'',r.zone||'']);
 if(!groups[key])groups[key]={key:key,branch:r.branch||'Branch not assigned',floor:r.floor||'Floor not assigned',zone:r.zone||'Zone not assigned',records:[]};
 groups[key].records.push(r);
});
var keys=Object.keys(groups).sort(function(a,b){var x=groups[a],y=groups[b];return (x.branch+' '+x.floor+' '+x.zone).localeCompare(y.branch+' '+y.floor+' '+y.zone)});
var html=keys.map(function(key){
 var group=groups[key],rackGroups={},incomplete=[];
 group.records.forEach(function(r){
  if(!mapped(r)){incomplete.push(r);return}
  var rackKey=JSON.stringify([r.branch||'',r.floor||'',r.zone||'',r.aisle||'',r.bay||'',r.rack||'']);
  if(!rackGroups[rackKey])rackGroups[rackKey]={key:rackKey,rack:r.rack,bay:r.bay,aisle:r.aisle,records:[]};
  rackGroups[rackKey].records.push(r);
 });
 var rackKeys=Object.keys(rackGroups).sort(function(a,b){return (rackGroups[a].aisle+' '+rackGroups[a].bay+' '+rackGroups[a].rack).localeCompare(rackGroups[b].aisle+' '+rackGroups[b].bay+' '+rackGroups[b].rack)});
 var rackHtml=rackKeys.map(function(rackKey){
  var rack=rackGroups[rackKey],fresh=rack.records.filter(function(r){return age(r)==='fresh'}).length;
  var hasAttention=rack.records.some(function(r){return age(r)!=='fresh'||stock(r)==='unknown'||stock(r)==='out'});
  var hasLow=rack.records.some(function(r){return stock(r)==='low'});
  var state=hasAttention?'location-attention':hasLow?'location-low':'location-ready';
  var label=hasAttention?'REVIEW FEED':hasLow?'LOW STOCK':'FRESH FEED';
  return '<button type="button" class="rack-node '+state+'" data-rack-key="'+encodeURIComponent(rack.key)+'" aria-pressed="'+String(activeRackKey===rack.key)+'" aria-label="Filter '+esc(rack.rack)+', '+esc(rack.bay)+', '+esc(rack.aisle)+', '+rack.records.length+' variants at '+esc(group.branch)+'"><strong>'+esc(rack.rack)+' <span>· '+esc(rack.bay)+'</span></strong><small>'+esc(rack.aisle)+' / '+rack.records.length+' variants</small><span class="rack-state">'+label+'</span><small>'+fresh+'/'+rack.records.length+' fresh feed records</small></button>';
 }).join('');
 if(incomplete.length){
  var incompleteKey=JSON.stringify(['__incomplete__',group.records[0].branch||'',group.records[0].floor||'',group.records[0].zone||'']);
  rackHtml+='<button type="button" class="rack-node location-incomplete" data-rack-key="'+encodeURIComponent(incompleteKey)+'" aria-pressed="'+String(activeRackKey===incompleteKey)+'" aria-label="Filter '+incomplete.length+' records with incomplete destinations at '+esc(group.branch)+'"><strong>Needs mapping</strong><small>'+incomplete.length+' incomplete destinations</small><span class="rack-state">LOCATION REVIEW</span><small>Floor / zone / aisle / bay / rack</small></button>';
 }
 return '<article class="spatial-zone-card '+(activeZoneKey===group.key?'is-active':'')+'"><div class="spatial-zone-top"><div><strong>'+esc(group.zone)+'</strong><small>'+esc(group.branch)+' · '+esc(group.floor)+' · '+group.records.length+' variants · '+rackKeys.length+' rack IDs</small></div><button type="button" class="spatial-zone-filter" data-zone-key="'+encodeURIComponent(group.key)+'" aria-pressed="'+String(activeZoneKey===group.key)+'">'+(activeZoneKey===group.key?'Selected':'View zone')+'</button></div><div class="spatial-rack-grid">'+(rackHtml||'<div class="spatial-zone-empty">No rack records are assigned to this zone yet.</div>')+'</div></article>';
}).join('');
$('spatial-map').innerHTML=html||'<div class="spatial-zone-empty">No location records are available for this selection.</div>';
$('spatial-map-summary').textContent=floorRows.length+' sample variants across '+keys.length+' branch-specific location groups'+(branchValue?' in '+(branchValue==='__unassigned__'?'unassigned branch':branchValue):'')+(floorValue?' on '+(floorValue==='__unassigned__'?'unassigned floor':floorValue):'')+'. Rack labels and stock freshness come from the current records; physical placement still requires an in-store check.';
}
function renderMapping(){
$('mapping-summary').innerHTML=[['Fully mapped',rows.filter(mapped).length],['Needs mapping',rows.filter(function(r){return !mapped(r)}).length],['Distinct branches',new Set(rows.map(function(r){return r.branch}).filter(Boolean)).size],['Distinct rack IDs',new Set(rows.map(function(r){return r.rack}).filter(Boolean)).size]].map(function(x){return '<div class="freshrow"><span>'+esc(x[0])+'</span><b>'+x[1]+'</b></div>'}).join('');
var branchSelector=$('map-branch-filter'),oldBranch=branchSelector.value;
var branches=Array.from(new Set(rows.map(function(r){return r.branch||'__unassigned__'}))).sort();
branchSelector.innerHTML='<option value="">All branches</option>'+branches.map(function(b){return '<option value="'+esc(b)+'">'+esc(b==='__unassigned__'?'Branch not assigned':b)+'</option>'}).join('');
branchSelector.value=branches.indexOf(oldBranch)>=0?oldBranch:'';
var branchValue=branchSelector.value,branchRows=rows.filter(function(r){return !branchValue||(branchValue==='__unassigned__'?!r.branch:r.branch===branchValue)});
var floorSelector=$('map-floor-filter'),oldFloor=floorSelector.value;
var floors=Array.from(new Set(branchRows.map(function(r){return r.floor||'__unassigned__'}))).sort();
floorSelector.innerHTML='<option value="">All floors</option>'+floors.map(function(f){return '<option value="'+esc(f)+'">'+esc(f==='__unassigned__'?'Floor not assigned':f)+'</option>'}).join('');
floorSelector.value=floors.indexOf(oldFloor)>=0?oldFloor:'';
var floorValue=floorSelector.value;renderSpatialMap(branchValue,floorValue);
var q=($('mapping-search').value||'').toLowerCase(),rackFilter=null;
if(activeRackKey){try{rackFilter=JSON.parse(activeRackKey)}catch(e){rackFilter=null}}
var list=rows.filter(function(r){
 if(branchValue&&(branchValue==='__unassigned__'?!!r.branch:r.branch!==branchValue))return false;
 if(floorValue&&(floorValue==='__unassigned__'?!!r.floor:r.floor!==floorValue))return false;
 if(activeZoneKey&&JSON.stringify([r.branch||'',r.floor||'',r.zone||''])!==activeZoneKey)return false;
 if(rackFilter){
  if(rackFilter[0]==='__incomplete__'){if(mapped(r)||(r.branch||'')!==rackFilter[1]||(r.floor||'')!==rackFilter[2]||(r.zone||'')!==rackFilter[3])return false}
  else if(JSON.stringify([r.branch||'',r.floor||'',r.zone||'',r.aisle||'',r.bay||'',r.rack||''])!==activeRackKey)return false;
 }
 var hay=[r.sku,r.product_name,r.branch,r.floor,r.zone,r.aisle,r.bay,r.rack].join(' ').toLowerCase();
 return !q||hay.indexOf(q)>=0;
});
$('mapping-body').innerHTML=list.length?list.map(function(r){var i=rows.indexOf(r);return '<tr><td>'+esc(r.sku)+'</td><td><b>'+esc(r.product_name)+'</b></td><td>'+esc(r.branch)+'</td><td>'+esc(r.floor)+'</td><td>'+esc(r.zone)+'</td><td>'+esc(r.aisle)+'</td><td>'+esc(r.bay)+'</td><td>'+esc(r.rack)+'</td><td><button class="rowbtn" data-edit="'+i+'">Edit</button></td></tr>'}).join(''):'<tr><td colspan="9" class="empty">No location records match this selection.</td></tr>';
bindEdit();
}
function renderDemand(){
var events=window.VendoraData.getEvents().sort(function(a,b){return Date.parse(a.at)-Date.parse(b.at)});
var count=function(type){return events.filter(function(e){return e.type===type}).length};
var searches=events.filter(function(e){return e.type==='discovery_search'});
var handoffs=events.filter(function(e){return e.type==='locate_handoff'});
var durations=handoffs.map(function(h){var t=h.detail&&h.detail.search_at;return t?(Date.parse(h.at)-Date.parse(t))/1000:null}).filter(function(n){return Number.isFinite(n)&&n>=0});
var avg=durations.length?Math.round(durations.reduce(function(a,b){return a+b},0)/durations.length):null;
var retrievalAttempts=count('associate_retrieval_attempt');var retrievalFound=count('associate_retrieval_found');var retrievalExceptions=count('associate_retrieval_not_found')+count('associate_location_mismatch')+count('associate_stock_mismatch');var reportedFoundRate=retrievalAttempts?Math.round(retrievalFound/retrievalAttempts*100):null;
var selectedSearches=new Set(events.filter(function(e){return e.type==='product_selected'&&e.detail&&e.detail.search_at}).map(function(e){return e.detail.search_at}));
var selectionRate=searches.length?Math.round(selectedSearches.size/searches.length*100):null;
var out=[
{k:'Shopper searches',v:'Local demo events',n:'Preference briefs submitted in this browser.',value:count('discovery_search')},
{k:'Product selections',v:'Interaction events',n:'Sample products selected from ranked results.',value:count('product_selected')},
{k:'Searches with a selection',v:'Observed demo sessions',n:'Share of searches followed by a product selection; not a relevance ground-truth score.',value:selectionRate===null?'—':selectionRate+'%'},
{k:'No-result searches',v:'Observed demo sessions',n:'Search briefs with no eligible in-stock size and branch variant.',value:count('no_match')},
{k:'Comparisons & styling',v:'Interaction events',n:'Compare selections and Style Together opens.',value:count('compare_selection')+count('style_together_opened')},
{k:'Locate handoffs',v:'Journey events',n:'Location copy or share actions initiated.',value:count('locate_handoff')},
{k:'Search-to-locate time',v:'Observed demo sessions',n:'Average elapsed time from a recorded search to the next location handoff.',value:avg===null?'—':avg+' sec'},
{k:'Associate retrieval attempts',v:'Local associate events',n:'Sample retrieval tasks started by the associate workflow.',value:retrievalAttempts},
{k:'Reported found rate',v:'Associate-reported outcome',n:'Found outcomes divided by started retrieval attempts. Not independently verified physical accuracy.',value:reportedFoundRate===null?'—':reportedFoundRate+'%'},
{k:'Retrieval exceptions',v:'Local associate events',n:'Not found, moved/location mismatch and stock mismatch outcomes.',value:retrievalExceptions},
{k:'Reported found outcomes',v:'Local associate events',n:'Associate-reported found outcomes; not proof of ongoing stock or rack accuracy.',value:retrievalFound}
];
$('demand-cards').innerHTML=out.map(function(x){return '<article class="signalcard"><small>'+esc(x.v.toUpperCase())+'</small><h3>'+esc(x.k)+'</h3><p>'+esc(x.n)+'</p><strong>'+esc(x.value)+'</strong></article>'}).join('');
var recent=events.slice(-12).reverse();
$('events-body').innerHTML=recent.length?recent.map(function(e){var detail=e.detail||{};var summary=detail.product_name||detail.name||detail.sku||detail.query||detail.branch||'—';return '<tr><td>'+esc(new Date(e.at).toLocaleString())+'</td><td>'+esc(e.type.replace(/_/g,' '))+'</td><td>'+esc(summary)+'</td><td>Local demo</td></tr>'}).join(''):'<tr><td colspan="4">No events yet. Complete a shopper or associate demo journey to populate these measurements.</td></tr>';
}
function render(){window.VendoraData.saveRecords(rows);renderOverview();renderCatalogue();renderInventory();renderMapping();renderDemand()}
function bindEdit(){document.querySelectorAll('[data-edit]').forEach(function(b){b.addEventListener('click',function(){openEdit(Number(b.dataset.edit),b)})})}
var editFields=['product_id','sku','product_name','category','price','size','colour','fit','style_tags','occasion_tags','image_url','branch','floor','zone','aisle','bay','rack','stock_qty','updated_at'];

function openEdit(i,trigger){
if(!rows[i])return;
editing=i;lastEditTrigger=trigger||document.activeElement;var r=rows[i];
$('edit-fields').innerHTML=editFields.map(function(k){return '<div class="field"><label for="edit-'+k+'">'+k.replace('_',' ').toUpperCase()+'</label><input id="edit-'+k+'" value="'+esc(r[k])+'"></div>'}).join('');
$('edit-modal').classList.add('open');
window.requestAnimationFrame(function(){var first=$('edit-product_id');if(first)first.focus()});
}
function closeEdit(restoreFocus){
if(restoreFocus===undefined)restoreFocus=true;
var oldIndex=editing,trigger=lastEditTrigger;
$('edit-modal').classList.remove('open');lastEditTrigger=null;editing=-1;
if(restoreFocus){var target=trigger&&document.contains(trigger)?trigger:document.querySelector('[data-edit="'+oldIndex+'"]');if(target)target.focus();}
}
$('modal-close').onclick=closeEdit;$('modal-cancel').onclick=closeEdit;
$('edit-modal').addEventListener('click',function(event){if(event.target===$('edit-modal'))closeEdit()});
document.addEventListener('keydown',function(event){
var modal=$('edit-modal');if(!modal.classList.contains('open'))return;
if(event.key==='Escape'){event.preventDefault();closeEdit();return}
if(event.key==='Tab'){
 var focusable=Array.prototype.slice.call(modal.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')).filter(function(el){return el.offsetParent!==null});
 if(!focusable.length)return;
 var first=focusable[0],last=focusable[focusable.length-1];
 if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
 else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
}
});
$('modal-save').onclick=function(){
if(editing<0)return;
var next={};editFields.forEach(function(k){next[k]=$('edit-'+k).value.trim()});
if(!next.product_id||!next.sku||!next.product_name){toast('Product ID, SKU and product name are required.');return}
var price=Number(next.price);if(next.price!==''&&(!Number.isFinite(price)||price<0)){toast('Enter a valid non-negative price.');return}
if(next.stock_qty!==''&&!/^\d+$/.test(next.stock_qty)){toast('Stock must be a non-negative whole number or blank for unknown.');return}
if(rows.some(function(r,i){return i!==editing&&r.sku===next.sku&&r.branch===next.branch})){toast('That SKU already exists for this branch.');return}
next.price=next.price===''?'':price;var savedIndex=editing;Object.assign(rows[editing],next);closeEdit(false);render();toast('Shared shopper and retailer record updated.');
var focusTarget=document.querySelector('[data-edit="'+savedIndex+'"]');if(focusTarget)focusTarget.focus();
};
function csvParse(text){var out=[],row=[],cell='',quoted=false;for(var i=0;i<text.length;i++){var c=text[i],n=text[i+1];if(quoted){if(c==='"'&&n==='"'){cell+='"';i++}else if(c==='"')quoted=false;else cell+=c}else if(c==='"')quoted=true;else if(c===','){row.push(cell);cell=''}else if(c==='\n'){row.push(cell);out.push(row);row=[];cell=''}else if(c!=='\r')cell+=c}row.push(cell);if(row.some(function(v){return v!==''}))out.push(row);return out}
function importCsv(file){var reader=new FileReader();reader.onload=function(){try{var parsed=csvParse(String(reader.result||''));if(parsed.length<2)throw Error('The CSV has no data rows.');var headers=parsed.shift().map(function(x){return x.trim().toLowerCase()});var missing=['product_id','sku','product_name'].filter(function(k){return headers.indexOf(k)<0});if(missing.length)throw Error('Missing required columns: '+missing.join(', '));var imported=parsed.filter(function(r){return r.some(function(x){return x.trim()})}).map(function(r){var o={};fields.forEach(function(k){var j=headers.indexOf(k);o[k]=j<0?'':(r[j]||'').trim()});return o});if(!imported.length)throw Error('No usable product rows found.');var seen=new Set(rows.map(function(r){return r.sku+'|'+r.branch}));imported.forEach(function(r,index){if(!r.product_id||!r.sku||!r.product_name)throw Error('Row '+(index+2)+': product_id, sku and product_name are required.');var skuBranch=r.sku+'|'+r.branch;if(seen.has(skuBranch))throw Error('Duplicate SKU and branch: '+r.sku+' / '+(r.branch||'Unassigned'));seen.add(skuBranch);if(r.price!==''&&(!Number.isFinite(Number(r.price))||Number(r.price)<0))throw Error('Invalid price for SKU '+r.sku);if(r.stock_qty!==''&&!/^\d+$/.test(r.stock_qty))throw Error('Stock must be a non-negative whole number for SKU '+r.sku);if(r.updated_at&&Number.isNaN(Date.parse(r.updated_at)))throw Error('Invalid updated_at timestamp for SKU '+r.sku);r.price=r.price===''?'':Number(r.price)});rows=rows.concat(imported);render();$('import-status').textContent='Imported '+imported.length+' records into the shared demo store. Review stock freshness and rack mapping before using them.';toast(imported.length+' records imported to shared demo data.')}catch(e){$('import-status').textContent='Import not completed: '+e.message;toast('CSV could not be imported.')}};reader.onerror=function(){$('import-status').textContent='The selected file could not be read.'};reader.readAsText(file)}
$('csv-file').addEventListener('change',function(e){if(e.target.files&&e.target.files[0])importCsv(e.target.files[0]);e.target.value=''});
function csvEscape(v){var s=String(v==null?'':v);if(/^[\s]*[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
function download(name,data){var blob=new Blob([data],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(url)},1000)}
function exportRows(list,name){var csv=[fields.join(',')].concat(list.map(function(r){return fields.map(function(k){return csvEscape(r[k])}).join(',')})).join('\r\n');download(name,csv)}
$('template').onclick=function(){download('vendora-catalogue-template.csv',fields.join(',')+'\r\n'+fields.map(function(){return ''}).join(','))};
$('export-catalogue').onclick=function(){exportRows(rows,'vendora-catalogue-export.csv')};$('export-inventory').onclick=function(){exportRows(rows,'vendora-inventory-export.csv')};$('export-mapping').onclick=function(){exportRows(rows,'vendora-rack-map-export.csv')};$('export-signals').onclick=function(){var events=window.VendoraData.getEvents();var cols=['at','type','detail'];var csv=[cols.join(',')].concat(events.map(function(e){return [e.at,e.type,JSON.stringify(e.detail||{})].map(csvEscape).join(',')})).join('\r\n');download('vendora-demo-events.csv',csv)};
$('add-sample').onclick=function(){rows=rows.concat(seed.slice(0,2).map(function(r){var x=Object.assign({},r);x.sku+='-COPY';x.product_id+='-COPY';return x}));render();toast('Two sample records added.')};
$('backup-workspace').onclick=function(){var blob=new Blob([JSON.stringify(window.VendoraData.exportSnapshot(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='vendora-workspace-backup.json';a.click();setTimeout(function(){URL.revokeObjectURL(url)},1000);toast('Workspace backup downloaded.')};
$('restore-workspace-file').addEventListener('change',function(e){var file=e.target.files&&e.target.files[0];if(!file)return;if(file.size>5*1024*1024){toast('Backup must be 5 MB or smaller.');e.target.value='';return}var reader=new FileReader();reader.onload=function(){try{var count=window.VendoraData.restoreSnapshot(JSON.parse(String(reader.result||'')));rows=window.VendoraData.getRecords();render();toast(count+' records restored.')}catch(err){toast('Backup restore failed: '+err.message)}e.target.value=''};reader.onerror=function(){toast('Backup file could not be read.');e.target.value=''};reader.readAsText(file)});
$('reset').onclick=function(){rows=window.VendoraData.reset();render();toast('Shared sample workspace reset.')};
$('catalogue-search').addEventListener('input',renderCatalogue);$('category-filter').addEventListener('change',renderCatalogue);$('stock-filter').addEventListener('change',renderCatalogue);$('inventory-branch-filter').addEventListener('change',renderInventory);$('mapping-search').addEventListener('input',renderMapping);
$('map-branch-filter').addEventListener('change',function(){activeZoneKey='';activeRackKey='';renderMapping()});
$('map-floor-filter').addEventListener('change',function(){activeZoneKey='';activeRackKey='';renderMapping()});
$('clear-map-selection').onclick=function(){activeZoneKey='';activeRackKey='';renderMapping()};
$('spatial-map').addEventListener('click',function(event){
 var rack=event.target.closest('[data-rack-key]');
 if(rack){
  var decoded;try{decoded=JSON.parse(decodeURIComponent(rack.dataset.rackKey))}catch(e){return}
  var nextKey=JSON.stringify(decoded);
  activeZoneKey=decoded[0]==='__incomplete__'?JSON.stringify([decoded[1],decoded[2],decoded[3]]):JSON.stringify([decoded[0],decoded[1],decoded[2]]);
  activeRackKey=activeRackKey===nextKey?'':nextKey;renderMapping();return;
 }
 var zone=event.target.closest('[data-zone-key]');
 if(zone){
  var zoneKey;try{zoneKey=JSON.parse(decodeURIComponent(zone.dataset.zoneKey))}catch(e){return}
  var nextZone=JSON.stringify(zoneKey);activeZoneKey=activeZoneKey===nextZone?'':nextZone;activeRackKey='';renderMapping();
 }
});

document.querySelectorAll('[data-view]').forEach(function(b){b.addEventListener('click',function(){document.querySelectorAll('[data-view]').forEach(function(x){x.classList.toggle('active',x===b)});document.querySelectorAll('.view').forEach(function(x){x.classList.toggle('active',x.id==='view-'+b.dataset.view)});window.scrollTo({top:0,behavior:'smooth'})})});
document.querySelectorAll('[data-jump]').forEach(function(b){b.addEventListener('click',function(){document.querySelector('[data-view="'+b.dataset.jump+'"]').click()})});
render();
window.addEventListener("storage",function(e){if(e.key===window.VendoraData.key){rows=window.VendoraData.getRecords();render()}else if(e.key===window.VendoraData.eventKey){renderDemand()}});
})();
