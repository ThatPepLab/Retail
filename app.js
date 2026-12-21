const ageGate=document.querySelector("#age-gate"),ageYes=document.querySelector("#age-yes"),ageNo=document.querySelector("#age-no"),accessGate=document.querySelector("#access-gate");
function unlockSite(){accessGate.hidden=true;document.body.classList.remove("site-locked")}
function confirmRetailAge(){sessionStorage.setItem("tplRetailAge21V1","confirmed");ageGate.hidden=true;window.RetailCaptcha?.show?.()}
if(sessionStorage.getItem("tplRetailAge21V1")==="confirmed")ageGate.hidden=true;
ageYes.addEventListener("click",confirmRetailAge);
ageNo.addEventListener("click",()=>window.location.assign("https://www.google.com/"));

const state={products:[],catalogProducts:[],selectedProduct:null,selectedStrength:"",purchaseMode:"expert",protocolMode:"starter",selectedProtocolDose:0,cart:[],bacQuantity:0,preparationService:"none",inventory:new Map(),incoming:new Map(),listedInventory:new Map(),catalogLoaded:false,inventoryLoaded:false,quickListDismissed:false};
state.shoppingMode="expert";
state.shoppingModeChosen=true;
state.purchaseMode="expert";
const $=selector=>document.querySelector(selector);
const search=$("#search"),suggestions=$("#suggestions"),categorySelect=$("#category"),catalogGroups=$("#catalog-groups"),selection=$("#selection"),selectedName=$("#selected-name"),productInfo=$("#product-info"),productEducation=$("#product-education"),downloadProductPdf=$("#download-product-pdf"),strengthSelect=$("#strength"),protocolDoseChoice=$("#protocol-dose-choice"),protocolDoseList=$("#protocol-dose-list"),protocolDoseNote=$("#protocol-dose-note"),prices=$("#prices"),cartCount=$("#cart-count"),orderForm=$("#order-form"),grandTotal=$("#grand-total"),submitOrder=$("#submit-order"),formStatus=$("#form-status"),cartContainer=$("#order-cart"),cartTotals=$("#order-totals"),downloadCartPdf=$("#download-cart-pdf"),changeProduct=$("#change-product"),quickListModal=$("#quick-list-modal"),quickListGrid=$("#quick-list-grid"),quickListEmpty=$("#quick-list-empty"),quickListClose=$("#quick-list-close");
catalogGroups.before(selection);
const money=new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",minimumFractionDigits:0,maximumFractionDigits:2});
const escapeHtml=value=>String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const wolverineParts=name=>{const value=String(name||"").trim();if(/^(glow|klow)$/i.test(value))return null;if(/^wolverine$/i.test(value))return[];const parts=value.split(/\s*\+\s*/).map(part=>part.trim()).filter(Boolean),isBpc=part=>/^bpc[-\s]?157(?:\b|$)/i.test(part),isTb=part=>/^tb[-\s]?500(?:\b|$)/i.test(part);if(!parts.some(isBpc)||!parts.some(isTb))return null;return parts.filter(part=>!isBpc(part)&&!isTb(part))};
const displayProductName=name=>{const value=String(name||"").trim();if(/^glow$/i.test(value))return"GLOW";if(/^klow$/i.test(value))return"KLOW";const wolverine=wolverineParts(value);if(wolverine)return wolverine.length?"Wolverine + "+wolverine.join(" + "):"Wolverine";if(/^hgh\s*191aa$/i.test(value))return"191AA";if(/^glp-?3rt$/i.test(value))return"GLP-3RT";if(/^tirzepatide$/i.test(value))return"GLP-2TR";if(/^semaglutide$/i.test(value))return"Semaglutide (GLP-1)";return value};
const COA_IMAGES=[{product:"NAD+",strength:1000,path:"assets/nad-1000mg-coa.png",label:"NAD+ 1000mg"},{product:"TESAMORELIN",strength:10,path:"assets/tesamorelin-10mg-coa.png",label:"Tesamorelin 10mg"},{product:"GHK-CU",strength:100,path:"assets/ghk-cu-100mg-coa.png",label:"GHK-Cu 100mg"}];function coaMarkup(productName,strength){const live=window.COARegistry?.markup(productName,strength)||"";if(live)return live;const product=String(productName||"").trim().toUpperCase(),amount=Number.parseFloat(strength),coa=COA_IMAGES.find(item=>item.product===product&&item.strength===amount);if(!coa)return"";return`<span class="coa-hover"><a class="coa-link" href="${coa.path}" target="_blank" rel="noopener" aria-label="Open ${escapeHtml(coa.label)} certificate of analysis">View COA</a><img class="coa-preview" src="${coa.path}" alt="Certificate of analysis for ${escapeHtml(coa.label)}"></span>`}
const strengthNumber=value=>Number.parseFloat(value)||0;
const retailPackTiers={
  one:{vials:1,label:"1 vial",discount:"Regular MSRP",discountRate:0},
  three:{vials:3,label:"3 vials",discount:"15% off",discountRate:0.15},
  five:{vials:5,label:"5 vials",discount:"30% off",discountRate:0.30}
};

// Reject package settings that reverse totals or remove the per-vial savings.
function validRetailPackTiers(tiers){
  const sorted=Object.values(tiers).sort((a,b)=>a.vials-b.vials);
  return sorted.every((tier,index)=>{
    if(!Number.isFinite(tier.vials)||tier.vials<=0||!Number.isFinite(tier.discountRate)||tier.discountRate<0||tier.discountRate>=1)return false;
    if(!index)return true;
    const previous=sorted[index-1];
    return tier.vials>previous.vials
      && tier.vials*(1-tier.discountRate)>previous.vials*(1-previous.discountRate)
      && tier.discountRate>previous.discountRate;
  });
}
if(!validRetailPackTiers(retailPackTiers)){
  console.error("Invalid retail package discounts; restoring 1/3/5-vial defaults.");
  Object.assign(retailPackTiers,{
    one:{vials:1,label:"1 vial",discount:"Regular MSRP",discountRate:0},
    three:{vials:3,label:"3 vials",discount:"15% off",discountRate:0.15},
    five:{vials:5,label:"5 vials",discount:"30% off",discountRate:0.30}
  });
}

const tabletTierInfo={one:{vials:100,label:"100 tablets",discount:"One sealed package",discountRate:0}};
const AUTO_BAC_PRICE=10;
const PREMIXED_PRICE=10;
const PEN_READY_PRICE=20;
const isNasalPreparation=name=>/semax|selank/i.test(String(name||"").trim());
const OIL_BASED_PRODUCT_PATTERN=/^(nandrolone decanoate|boldenone undecylenate|nandrolone phenylpropionate|methenolone enanthate|testosterone cypionate|testosterone enanthate|testosterone propionate|trenbolone acetate|trenbolone enanthate|drostanolone propionate|drostanolone enanthate|testosterone blend)$/i;
const TABLET_PRODUCT_PATTERN=/^(anadrol|anavar 10|arimidex|aromasin|cialis|clenbuterol|clomid|dianabol 20|nolva|proviron|t3|turanabol|viagra|winstrol 10|winstrol 50)$/i;
const RETAIL_RESTOCK_TABLET_PATTERN=TABLET_PRODUCT_PATTERN;
const isOilBasedProduct=name=>OIL_BASED_PRODUCT_PATTERN.test(String(name||"").trim());
const isRetailRestockTablet=name=>TABLET_PRODUCT_PATTERN.test(String(name||"").trim());
const isSpecialOrderProduct=name=>isOilBasedProduct(name)||isRetailRestockTablet(name);
const supportsPreparation=name=>!/^bac water$/i.test(String(name||"").trim())&&!isSpecialOrderProduct(name);
function preparationServiceFee(){return state.preparationService==="premixed"?PREMIXED_PRICE:state.preparationService==="pen"?PEN_READY_PRICE:0}
function preparationServiceLabel(){return state.preparationService==="premixed"?"Pre-mixed before delivery":state.preparationService==="pen"?"Pre-mixed & ready — Disposable Research Pen":"Original sealed / unprepared"}
function cartHasPreparableProducts(){return state.cart.some(item=>item.preparable)}
const CART_QR={supplies:"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAM0AAADNAQAAAAAzx8nEAAAB+0lEQVR42u1YMW7kMBDjrBaQO/kH8kdi7bcCOLGSzb9i331E+sG4kwHbvGIv16W1isuUnoYgKQ5oIb6Z9YJv52f1n6wWEbksMYPtR5bQ7iIi8XyEIzm5K1aTo7dzjp7UCkTt0gDPnfv0L91yASCXanp9eEjm7A4XK9pmYVpesYcltLXca1iAN7HvMKn5rQCPGjDeRG4YfAPsnZ2WmEXak2GAf+dOe7jNF/n6UCqwIe3erSbbZCcgN1hq5EayVDODfpWG7f54tWeLogMg3MADg7ezGtq5higAd7n61aiZ15uLWG9niwJSR9pZRyLo4EtQQ4Sz2QDJOxHIZGeS6F30pcd4PozNF+HmS+/uqQRGbw9XgQ3SkveEwA0IChSpIIoaFtEBJO+Jk7snSz1fFB18CWQqcEz2cBFFasAYUxE1qQjv5EwmO7kqudE8+ZfOHkBu+iVivVVJUW8njLSTY4KoYeldDYsmewBA4OZ5uOhZyaIABlgqPEQNgSreyKTCA25D6d0GSI5VLiwcE3oMnhOAWin6MMjkIkrQkXY6+6Z8tTYA6yvgwXbvAFfl0HNWwM46pgKMRJWbMsDOavi4tUEBBB1rpCiAIa9BIppfMKxY9vfOTu6aS+9WKad7419rAyB5e7Dh3mu1Nnf16w0APyXm8nR2a5OfX3A/q2/mD0d+fuO8hiSrAAAAAElFTkSuQmCC",reorder:"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAM0AAADNAQAAAAAzx8nEAAACAElEQVR42u2YMZLbMAxFH0zP0B19A/oiK2bv5Ym0cZFL5CTbRHIuQp8gVEfPSP4pnCLNtmKRRcUZNH/+Bz4Amvgg7js+jM/Uf5KazWw37+E6728HHVczs2F7hL00huVmX8MQ+XUbolQ2ZmMPrObfWZNk/KjMYPa7lV7f88FKP9muadnMA3M6rql2zWA4VTjDFZcP1zCgRwsYb2ZfWE9hKuvJj/NwMztuDAP9G0ushL/vujWMAQgX0eGkMSh7lX57GMpexYlUzkBYqNYCxiVX6LMmLZFUnPzUSJRUiBrpM6aLaMFG6eUnLfiRc6ypuExqw4YeYcFPkgBi7WjABmClz3RBuaYC/hEasHFR7cKCH8MASQPVWohyydUKkSRljeHSyDeWSBcGMF2yf4ShgW/sYB5u/htO9eW4pvqruBx+xmHzmVKA9GySM16lzxDaNOxIn6uVPmPFqXYNYBSipAUIS9QjLFFq4qJZk5SrSXqa+eai7IA18XJcT/7B26l28wK29WaOVM5gWmIFJ420clHpOd9UXK6p9PIjDXzDzHZwq4R7Qsf1BKHR1caamI5u4orL99eta2MHrHYAoJuHSCpvRjcPra62yV7Lejpccdr+XHp2ip+Kkx+Dck1aqJtvX3vAiSvc7n2Bg+F0eG/BBmCSakefNeKyNvcN+/yC+0x9EH8Aif+dviZfEBkAAAAASUVORK5CYII="};
const CART_QR_URLS={supplies:"https://thatpeplab.github.io/Supplies/",reorder:"https://thatpeplab.github.io/Retail/"};
const isBacWater=name=>/^bac water$/i.test(String(name||"").trim());
const categories=[
  {name:"Weight Loss",test:/semaglutide|tirzepatide|trizepatide|glp-?3rt|cagrilintide|cagilintide|mazdutide|survodutide|eloralintide|adipotide|aod-?9604|hgh fragment|lemon bottle|lipo lab|lipo-[bc]|lipo-c|fat blaster|5-amino/i},
  {name:"Oil Based",test:OIL_BASED_PRODUCT_PATTERN},
  {name:"Tablets",test:TABLET_PRODUCT_PATTERN},
  {name:"Energy & Metabolic",test:/mots|ss-?31|nad\+|aicar|slu-?pp|l-carnitine|lc120|lc216|mic\b|superhuman|humanin|vitamin b12/i},
  {name:"Recovery & Repair",test:/bpc|tb500|tb-?500|glow|klow|kpv|ll-?37|ara-?290|cartalax|bronchogen|cardiogen|vesugen|lysine-proline-valine/i},
  {name:"Growth & Performance",test:/hgh|cjc|ghrp|ipamorelin|tesamorelin|sermorelin|igf|mgf|follistatin|ace-?031|gdf-?8|mk677|epo\b/i},
  {name:"Cognitive & Mood",test:/semax|selank|dihexa|dsip|pe-?22|pinealon|cerebrolysin|cortagen|adamax|melatonin|relaxation/i},
  {name:"Sexual & Hormone",test:/pt-?141|oxytocin|hcg\b|hmg\b|kisspeptin|gonadorelin|alprostadil|testagen|testosterone/i},
  {name:"Skin, Hair & Beauty",test:/melanotan|snap-?8|matrixyl|ahk-?cu|ghk-?cu|healthy hair|botulinum|hyaluronic/i},
  {name:"Immune & Wellness",test:/thym|epithalon|glutathione|foxo|pnc|vilon|crystagen|vip\b|vasoactive|dermorphin/i},
  {name:"Supplies",test:/water|saline|phosphate buffered|acetic acid/i}
];
function categoryFor(name){return categories.find(category=>category.test.test(name))?.name||"Other"}
function visibleRetailProduct(product){const name=String(product?.name||"").trim();const category=categoryFor(name);if(category==="Other")return false;if(category==="Supplies")return isBacWater(name);return true}
const normalizeName=value=>String(value||"").toLowerCase().replace(/thymosin beta-?4/g,"tb500").replace(/wolverine/g,"").replace(/[^a-z0-9]+/g,"");
const protocolEntries=Array.isArray(window.PROTOCOL_DATA)?window.PROTOCOL_DATA:[];
const protocolDisplay=window.PROTOCOL_DISPLAY_DATA||{};
function protocolFor(name){const key=normalizeName(name);return protocolEntries.find(entry=>normalizeName(entry.name)===key)||protocolEntries.find(entry=>normalizeName(entry.protocolName)===key)||null}
const overviewOverrides=new Map([
  ["bpc157tb500","BPC-157 is a synthetic gastric peptide fragment studied mainly in preclinical models for repair-related signaling. TB-500 is related to thymosin beta-4 and is studied for cell migration, actin regulation, angiogenesis, and tissue repair. This blend combines both research compounds in one vial; published human evidence remains limited."],
]);
function displayFor(entry){return entry?protocolDisplay[normalizeName(entry.name)]||null:null}
function conciseDescription(entry){if(!entry?.overview)return"";const shared=displayFor(entry)?.overview;if(shared)return shared;const override=overviewOverrides.get(normalizeName(entry.name));if(override)return override;const clean=entry.overview.replace(/\s+/g," ").trim(),sentences=clean.match(/[^.!?]+[.!?]+/g)||[clean];let result="";for(const sentence of sentences){if(/\b(you|your|yours|i|me|my|we|our|ours)\b/i.test(sentence))continue;if((result+sentence).length>520&&result)break;result+=sentence.trim()+" ";if((result.match(/[.!?]/g)||[]).length>=3)break}return result.trim()||sentences[0].trim()}
const wikiAliases=new Map([["nacemaxamidate","n-acetyl-semax-amidate"],["nasemaxamidate","n-acetyl-semax-amidate"],["thymosinalpha1","thymosin-alpha-1"],["hghfragment176191","hgh-fragment-176-191"],["cjc1295nodac","cjc-1295"],["cjc1295withdac","cjc-1295"],["ghkcu","ghk-cu"],["ahkcu","ahk-cu"],["igf1lr3","igf-1-lr3"],["igfdes","igf-1-des"],["ll37","ll-37"],["pt141","pt-141"],["ss31","ss-31"],["tb500","tb-500"],["aod9604","aod-9604"],["ara290","ara-290"],["5amino1mq","5-amino-1mq"],["pe2228","pe-22-28"],["slu-pp-332","slu-pp-332"]]);
function wikiUrl(entry){
  if(!entry)return"";
  const name=String(entry.protocolName||entry.name||"").trim(),key=normalizeName(name);
  if(/[+\/]|\bblend\b|\bstack\b/i.test(name)||/water|saline|syringe|phosphate buffered|custom tag/i.test(name))return"";
  const slug=wikiAliases.get(key)||name.toLowerCase().replace(/\bacetate\b/g,"").replace(/\b(?:with|no)\s+dac\b/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
  return slug?`https://peptides.wiki/peptides/${slug}/`:"";
}
const canonicalStockProduct=product=>{const value=String(product||"").trim(),cleanExtras=parts=>parts.map(part=>part.toLowerCase().replace(/[^a-z0-9]+/g,"")).filter(Boolean).sort();if(/^wolverine$/i.test(value))return"wolverine";const named=value.match(/^wolverine\s*\+\s*(.+)$/i);if(named)return"wolverine+"+cleanExtras(named[1].split(/\s*\+\s*/)).join("+");const extra=wolverineParts(value);if(extra)return extra.length?"wolverine+"+cleanExtras(extra).join("+"):"wolverine";return value.toLowerCase()};
const stockKey=(product,strength)=>`${canonicalStockProduct(product)}|${String(strength).trim().toLowerCase()}`;
function stockQuantity(product,strength){return state.inventory.get(stockKey(product,strength))||0}
function incomingInventory(product,strength){return state.incoming.get(stockKey(product,strength))||null}
function listedInventory(product,strength){return state.listedInventory.get(stockKey(product,strength))||null}
function productItems(product){if(Array.isArray(product?.items))return product.items;return[...(Array.isArray(product?.china)?product.china:[]),...(Array.isArray(product?.usa)?product.usa:[])]}
function productInStock(product){return productStrengths(product).some(strength=>stockQuantity(product.name,strength)>0)}
function retailStrengthAllowed(productName,strength){const name=String(productName||"").trim(),amount=strengthNumber(strength);if(/^glp-?3rt$|^retatrutide$/i.test(name))return amount<=40;if(/^glp-?2(?:tr|tz)?$|^tirzepatide$|^trizepatide$/i.test(name))return amount<=60;return true}
function productStrengths(product){if(isBacWater(product?.name))return["Choose quantity in cart"];return[...new Set(productItems(product).map(item=>item.strength).filter(strength=>strength&&retailStrengthAllowed(product?.name,strength)))].sort((a,b)=>strengthNumber(a)-strengthNumber(b))}
function carriedStrengths(product){return productStrengths(product).filter(strength=>strength!=="Choose quantity in cart"&&listedInventory(product.name,strength))}
function inStockStrengths(product){return carriedStrengths(product).filter(strength=>stockQuantity(product.name,strength)>0)}
function retailAvailability(product,strength){
  const quantity=stockQuantity(product,strength),incoming=incomingInventory(product,strength),incomingQuantity=Math.max(0,Number(incoming?.incomingQuantity)||0);
  if(quantity>0&&incoming){
    const inboundLabel=incoming?.expectedArrival?"ON THE WAY":"COMING SOON";
    return{state:"available",label:`${quantity} AVAILABLE · ${incomingQuantity?incomingQuantity+" ":""}${inboundLabel}`,quantity,incoming};
  }
  if(quantity>0)return{state:"available",label:`${quantity} AVAILABLE`,quantity,incoming:null};
  if(incoming?.expectedArrival)return{state:"on-the-way",label:`${incomingQuantity?incomingQuantity+" ":""}ON THE WAY`,quantity:0,incoming};
  if(incoming)return{state:"coming-soon",label:`${incomingQuantity?incomingQuantity+" ":""}COMING SOON`,quantity:0,incoming};
  return{state:"request",label:"REQUEST",quantity:0,incoming:null};
}
function unadjustedPriceItem(product,strength){
  const prices=listedInventory(product.name,strength)?.retailPrices;
  if(prices)return{strength,retail:prices,inventoryPriced:true};
  const candidates=productItems(product).filter(item=>item.strength===strength);
  if(!candidates.length)return null;
  const one=Math.max(...candidates.map(item=>Number(item.retail?.one)||0));
  return {strength,restocksQuickly:candidates.some(item=>item.restocksQuickly),retail:{one}};
}
// Each higher listed strength must be at least $10 above the previous one.
const RETAIL_STRENGTH_PRICE_STEP=10;
function highestPriceItem(product,strength){
  const selected=unadjustedPriceItem(product,strength);
  if(!selected)return null;
  const targetAmount=strengthNumber(strength);
  if(!targetAmount||isBacWater(product.name)||isSpecialOrderProduct(product.name))return selected;
  const strengths=[...new Set([...carriedStrengths(product),strength])]
    .filter(value=>strengthNumber(value)>0&&strengthNumber(value)<=targetAmount)
    .sort((a,b)=>strengthNumber(a)-strengthNumber(b));
  let previousPrice=null,previousAmount=null;
  for(const value of strengths){
    const item=unadjustedPriceItem(product,value);
    if(!item)continue;
    const rawPrice=item.inventoryPriced?Number(item.retail.one):roundRetailPrice(item.retail.one);
    if(!Number.isFinite(rawPrice)||rawPrice<=0)continue;
    const amount=strengthNumber(value);
    const minimum=previousPrice===null?rawPrice:previousPrice+(amount>previousAmount?RETAIL_STRENGTH_PRICE_STEP:0);
    const one=Math.round(Math.max(rawPrice,minimum)*100)/100;
    if(value===strength)return {...selected,retail:{...selected.retail,one},inventoryPriced:true};
    previousPrice=one;
    previousAmount=amount;
  }
  return selected;
}
function productAvailableInShoppingMode(product){return carriedStrengths(product).length>0}
function shoppingProducts(){return state.products.filter(productAvailableInShoppingMode)}
function matchingProducts(){const query=search.value.trim().toLowerCase();return query?shoppingProducts().filter(product=>product.name.toLowerCase().includes(query)||displayProductName(product.name).toLowerCase().includes(query)).slice(0,12):[]}
function stockChip(product){return productInStock(product)?'<span class="stock-chip">IN STOCK</span>':""}
function productHasAvailable(product){return carriedStrengths(product).some(strength=>retailAvailability(product.name,strength).state==="available")}
function productAvailabilityRank(product){return productHasAvailable(product)?0:1}
function categoryHasAvailable(name,groups){return (groups.get(name)||[]).some(productHasAvailable)}
function categoryAvailabilityRank(name,groups){
  if(name==="Weight Loss")return-1;
  return categoryHasAvailable(name,groups)?0:1;
}
const catalogUseDescriptions=[
  [/pt-?141/i,"Commonly known as an arousal peptide and discussed for sexual interest and response."],
  [/alprostadil/i,"Commonly discussed for supporting erectile response and sexual function."],
  [/oxytocin/i,"Often called the bonding hormone and discussed for intimacy, connection, and social comfort."],
  [/kisspeptin/i,"Commonly discussed for reproductive-hormone signaling, fertility, and libido support."],
  [/\bhcg\b|\bhmg\b|gonadorelin/i,"Commonly discussed for fertility and natural reproductive-hormone signaling."],
  [/testosterone/i,"Commonly discussed for strength, energy, libido, and hormone support."],
  [/glp-?3rt|retatrutide/i,"Commonly discussed for appetite control, weight management, and metabolic support."],
  [/tirzepatide|trizepatide/i,"Commonly discussed for appetite control, weight management, and blood-sugar support."],
  [/semaglutide/i,"Commonly discussed for appetite control, portion control, and weight management."],
  [/cagrilintide|mazdutide|survodutide|eloralintide/i,"Commonly discussed for appetite reduction, weight management, and metabolic support."],
  [/adipotide|aod-?9604|hgh fragment/i,"Commonly discussed for fat-loss and body-composition research."],
  [/5-amino-1mq|slu-?pp|aicar/i,"Commonly discussed for metabolism, energy use, and body-composition support."],
  [/mots-?c|humanin/i,"Commonly discussed for energy, exercise endurance, and healthy metabolic function."],
  [/ss-?31/i,"Commonly discussed for mitochondrial energy, stamina, and recovery support."],
  [/nad\+/i,"Commonly discussed for cellular energy, mental clarity, and healthy-aging support."],
  [/l-carnitine|lipo|mic\b|superhuman|shred blend|lemon bottle/i,"Commonly discussed for energy, fat metabolism, and body-composition support."],
  [/bpc-?157.*tb500.*kpv/i,"Commonly called a recovery blend and discussed for injury, gut, and inflammation support."],
  [/bpc-?157.*tb500|wolverine/i,"Commonly known as Wolverine and discussed for injury recovery, joints, tendons, and soft tissue."],
  [/\bbpc-?157\b/i,"Commonly discussed for gut comfort and recovery of tendons, joints, and soft tissue."],
  [/tb-?500/i,"Commonly discussed for mobility, soft-tissue recovery, and exercise recovery."],
  [/\bkpv\b/i,"Commonly discussed for gut, skin, and inflammation support."],
  [/ghk-?cu.*glutathione.*nadh/i,"Commonly discussed as a beauty, antioxidant, energy, and healthy-aging blend."],
  [/ghk-?cu.*kpv|glow|klow/i,"Commonly discussed as a skin, hair, healing, and beauty-support blend."],
  [/ghk-?cu|ahk-?cu|healthy hair|matrixyl|snap-?8/i,"Commonly discussed for healthier-looking skin, hair, collagen, and cosmetic support."],
  [/melanotan-?1/i,"Commonly discussed for tanning and skin-pigmentation support."],
  [/melanotan-?2/i,"Commonly discussed for tanning, skin pigmentation, and increased libido."],
  [/botulinum/i,"Commonly discussed for softening the appearance of expression lines and wrinkles."],
  [/tesamorelin/i,"Commonly discussed for growth-hormone support, recovery, and reducing abdominal fat."],
  [/cjc-?1295.*ipamorelin/i,"Commonly discussed as a growth-hormone blend for sleep, recovery, and body composition."],
  [/cjc-?1295|ipamorelin|sermorelin|ghrp|mk677/i,"Commonly discussed for natural growth-hormone support, sleep, recovery, and body composition."],
  [/igf|mgf|follistatin|ace-?031|gdf-?8/i,"Commonly discussed for muscle growth, strength, and exercise recovery."],
  [/semax.*selank/i,"Commonly discussed as a focus-and-calm combination for mood and mental clarity."],
  [/semax|adamax|dihexa|cerebro|pinealon|cortagen|pe-?22/i,"Commonly discussed for focus, memory, mental clarity, and cognitive support."],
  [/selank/i,"Commonly discussed for calm, stress relief, and mood support without heavy sedation."],
  [/dsip|relaxation pm|melatonin/i,"Commonly discussed for relaxation and better sleep quality."],
  [/epithalon/i,"Commonly discussed for sleep, healthy aging, and longevity research."],
  [/glutathione/i,"Commonly known as a master antioxidant and discussed for detox, wellness, and recovery support."],
  [/thymosin alpha|thymalin|vilon|crystagen|immunological/i,"Commonly discussed for immune-system and healthy-aging support."],
  [/ll-?37/i,"Commonly discussed for immune defense and antimicrobial support."],
  [/ara-?290/i,"Commonly discussed for nerve comfort, inflammation, and tissue-repair support."],
  [/cartalax/i,"Commonly discussed for cartilage, joint comfort, and mobility support."],
  [/cardiogen|vesugen|lysine-proline-valine/i,"Commonly discussed for cardiovascular and blood-vessel support."],
  [/bronchogen|vip\b|vasoactive/i,"Commonly discussed for breathing, inflammation, and respiratory support."],
  [/foxo4|pnc-?27/i,"Commonly discussed in experimental healthy-aging and cellular research."],
  [/dermorphin/i,"Commonly discussed in pain-response research."],
  [/vitamin b12/i,"Commonly used for energy, red-blood-cell support, and general wellness."],
  [/water|saline|acetic acid/i,"A preparation supply used for research products."]
];
const catalogFallbacks={
  "Weight Loss":"Commonly discussed for appetite, weight-management, and metabolic support.",
  "Energy & Metabolic":"Commonly discussed for energy, stamina, and metabolic support.",
  "Recovery & Repair":"Commonly discussed for recovery, comfort, mobility, and tissue support.",
  "Growth & Performance":"Commonly discussed for strength, recovery, sleep, and performance support.",
  "Cognitive & Mood":"Commonly discussed for focus, mood, calm, memory, or sleep support.",
  "Sexual & Hormone":"Commonly discussed for libido, sexual wellness, fertility, or hormone support.",
  "Skin, Hair & Beauty":"Commonly discussed for skin, hair, collagen, tanning, or cosmetic support.",
  "Immune & Wellness":"Commonly discussed for immune support, antioxidants, and healthy aging.",
  "Supplies":"A supporting preparation supply for research products."
};
function catalogDescription(product){
  return catalogUseDescriptions.find(([pattern])=>pattern.test(product.name))?.[1]||catalogFallbacks[categoryFor(product.name)]||"A research product available in multiple strength options.";
}
function catalogCoaMarkup(product){
  const strengths=[...inStockStrengths(product),...carriedStrengths(product).filter(strength=>stockQuantity(product.name,strength)<=0)];
  for(const strength of strengths){const markup=window.COARegistry?.markup(product.name,strength)||"";if(markup)return `<div class="catalog-coa"><span>${escapeHtml(strength)}</span>${markup}</div>`}
  return "";
}
function catalogInventoryMarkup(product){
  return carriedStrengths(product).map(strength=>{
    const status=retailAvailability(product.name,strength),detail=status.incoming?.expectedArrival?`<small>${escapeHtml(formatArrival(status.incoming.expectedArrival))}</small>`:"";
    return `<div class="catalog-inventory-row is-${status.state}"><span>${escapeHtml(strength)}</span><strong>${status.label}</strong>${detail}</div>`;
  }).join("");
}
function catalogCard(product){
  const name=displayProductName(product.name),statuses=carriedStrengths(product).map(strength=>retailAvailability(product.name,strength).state),inStock=statuses.includes("available"),onWay=statuses.includes("on-the-way"),comingSoon=statuses.includes("coming-soon"),longName=name.length>18?" long-name":"";
  return `<article class="catalog-product-card ${inStock?"in-stock":onWay?"on-the-way":comingSoon?"coming-soon":"request-only"}">
    <button type="button" class="catalog-card-main" data-product="${escapeHtml(product.name)}">
      <div class="catalog-vial">
        <img src="assets/retail-vial-template.webp" alt="${escapeHtml(name)} branded research vial" loading="lazy" width="500" height="500">
        <span class="${longName.trim()}">${escapeHtml(name)}</span>
      </div>
      <div class="catalog-card-copy"><h4>${escapeHtml(name)}</h4><p>${escapeHtml(catalogDescription(product))}</p></div>
    </button>
    <div class="catalog-inventory-list" aria-label="${escapeHtml(name)} inventory">${catalogInventoryMarkup(product)}</div>
    <div class="catalog-card-status">${catalogCoaMarkup(product)}</div>
    <button type="button" class="catalog-view-options" data-product="${escapeHtml(product.name)}">View Options <span aria-hidden="true">›</span></button>
  </article>`;
}
function renderSuggestions(){const matches=matchingProducts();suggestions.hidden=!matches.length;suggestions.innerHTML=matches.map(product=>`<button type="button" class="${productInStock(product)?"in-stock":""}" data-product="${escapeHtml(product.name)}">${escapeHtml(displayProductName(product.name))}${stockChip(product)}</button>`).join("")}
function formatArrival(value){if(!value)return"Arrival date pending";const date=new Date(`${value}T12:00:00`);return Number.isNaN(date.getTime())?String(value):`Expected ${new Intl.DateTimeFormat("en-US",{month:"short",day:"numeric",year:"numeric"}).format(date)}`}
function retailCategoryNames(){return categories.filter(item=>item.name!=="Supplies").map(item=>item.name)}
function refreshShoppingCategories(){const previous=categorySelect.value,names=retailCategoryNames();categorySelect.innerHTML='<option value="all">All categories</option>'+names.map(name=>`<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join("");categorySelect.value=names.includes(previous)?previous:"all"}
function renderCatalog(){
  const selected=categorySelect.value,groups=new Map();
  shoppingProducts().forEach(product=>{const category=categoryFor(product.name);if(!groups.has(category))groups.set(category,[]);groups.get(category).push(product)});
  const visibleCategories=retailCategoryNames().filter(name=>selected==="all"||name===selected);
  const ordered=[
    ...visibleCategories.filter(name=>name==="Weight Loss"),
    ...visibleCategories.filter(name=>name!=="Weight Loss"&&categoryHasAvailable(name,groups)),
    ...visibleCategories.filter(name=>name!=="Weight Loss"&&!categoryHasAvailable(name,groups))
  ];
  catalogGroups.innerHTML=ordered.map(name=>{
    const products=(groups.get(name)||[]).sort((a,b)=>productAvailabilityRank(a)-productAvailabilityRank(b)||displayProductName(a.name).localeCompare(displayProductName(b.name),undefined,{numeric:true}));
    const body=products.length?`<div class="product-buttons">${products.map(catalogCard).join("")}</div>`:`<div class="catalog-empty-category"><strong>No featured item in this category right now.</strong><span>Looking for something specific?</span><button type="button" data-go-request>Request a peptide or strength</button></div>`;
    return`<section class="catalog-group catalog-group-visible${name==="Weight Loss"?" weight-loss-first":""}" data-category="${escapeHtml(name)}" aria-labelledby="category-${escapeHtml(name).replace(/[^a-z0-9]+/gi,"-").toLowerCase()}"><div class="catalog-category-heading"><span class="category-icon" aria-hidden="true">◇</span><span class="category-copy"><strong id="category-${escapeHtml(name).replace(/[^a-z0-9]+/gi,"-").toLowerCase()}">${escapeHtml(name)}</strong><small>${products.length?products.length+" featured product"+(products.length===1?"":"s"):"Request available"}</small></span></div>${body}</section>`;
  }).join("");
}
function setShoppingMode(){state.shoppingMode="expert";state.shoppingModeChosen=true;state.purchaseMode="expert"}
const strengthOptions=$('#strength-options');
function renderStrengthCards(){
  if(!strengthOptions||!state.selectedProduct)return;
  const strengths=carriedStrengths(state.selectedProduct);
  strengthOptions.innerHTML=strengths.length?strengths.map(strength=>{
    const status=retailAvailability(state.selectedProduct.name,strength);
    return `<label class="strength-option"><input type="radio" name="retail-strength" value="${escapeHtml(strength)}" aria-controls="prices" ${strength===state.selectedStrength?'checked':''}><span class="strength-option-copy"><strong>${escapeHtml(strength)}</strong><span class="strength-option-stock">${escapeHtml(status.label.toLowerCase())}</span><span class="strength-option-selected">✓ Selected</span></span></label>`;
  }).join(''):'<p class="strength-options-empty">No active strength listed.</p>';
}
strengthOptions?.addEventListener('change',event=>{
  const input=event.target.closest('input[name="retail-strength"]');
  if(!input||!input.checked)return;
  strengthSelect.value=input.value;
  strengthSelect.dispatchEvent(new Event('change',{bubbles:true}));
});
function renderStrengths(){
  if(!state.selectedProduct)return;
  const strengthField=strengthSelect.closest(".strength-field"),strengths=carriedStrengths(state.selectedProduct);
  strengthField?.classList.remove("recommended-strength");
  const fieldLabel=strengthField?.querySelector("span");
  if(fieldLabel)fieldLabel.textContent="Choose strength";
  if(!strengths.length){
    strengthSelect.innerHTML='<option value="">No active strength listed</option>';
    strengthSelect.disabled=true;
    state.selectedStrength="";
    renderStrengthCards();
    return;
  }
  strengthSelect.disabled=false;
  strengthSelect.innerHTML=strengths.map(strength=>{
    const status=retailAvailability(state.selectedProduct.name,strength);
    return`<option value="${escapeHtml(strength)}">${escapeHtml(strength)} — ${escapeHtml(status.label.toLowerCase())}</option>`;
  }).join("");
  if(!strengths.includes(state.selectedStrength))state.selectedStrength=strengths[0]||"";
  strengthSelect.value=state.selectedStrength;
  renderStrengthCards();
}
function chooseProduct(name,preferredStrength=""){const product=state.products.find(item=>item.name===name);if(!product||!productAvailableInShoppingMode(product))return;state.selectedProduct=product;search.value=displayProductName(product.name);suggestions.hidden=true;selectedName.textContent=displayProductName(product.name);const entry=protocolFor(product.name),educationUrl=wikiUrl(entry);downloadProductPdf.hidden=!entry;productEducation.hidden=!educationUrl;productEducation.href=educationUrl||"#";productInfo.hidden=!entry&&!educationUrl;const strengths=carriedStrengths(product);state.selectedStrength=strengths.includes(preferredStrength)?preferredStrength:(strengths[0]||"");state.purchaseMode="expert";state.protocolMode="starter";state.selectedProtocolDose=0;renderProtocolDoseChoice(entry);renderStrengths();selection.hidden=false;selection.closest(".finder-card")?.classList.add("product-selected");renderPrices();selection.scrollIntoView({behavior:"smooth",block:"start"})}
function pdfText(value){return String(value||"").replace(/[–—]/g,"-").replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[^\x09\x0A\x0D\x20-\x7E]/g,"")}
function protocolDoseRecords(entry){return displayFor(entry)?.doses?.length?displayFor(entry).doses:entry?.doses||[]}
function doseText(dose){return dose?.note||`${dose?.value} ${dose?.unit}`}
function doseMeasure(dose){
  if(!dose)return null;
  const unit=String(dose.unit||"").trim().toLowerCase(),value=Number(dose.value),mg=Number(dose.mg);
  if(/\biu\b/.test(unit)&&value>0)return{amount:value,unit:"iu"};
  if(/mcg|µg|ug/.test(unit)&&value>0)return{amount:value/1000,unit:"mg"};
  if((/\bmg\b/.test(unit)||mg>0)&&(mg>0||value>0))return{amount:mg>0?mg:value,unit:"mg"};
  return null;
}
function strengthMeasure(strength){
  const text=String(strength||"").trim().toLowerCase(),value=Number.parseFloat(text);
  if(!(value>0))return null;
  if(/iu/.test(text))return{amount:value,unit:"iu"};
  if(/mcg|µg|ug/.test(text))return{amount:value/1000,unit:"mg"};
  if(/mg/.test(text))return{amount:value,unit:"mg"};
  return null;
}
function availableProtocolDoses(entry){return protocolDoseRecords(entry).filter(dose=>{const measure=doseMeasure(dose);return measure&&measure.amount>0})}
function selectedPdfDose(entry){const doses=availableProtocolDoses(entry);return doses[state.protocolMode==="returning"?state.selectedProtocolDose:0]||doses[0]}
function frequencyMultiplierFromText(value){
  const text=String(value||"").toLowerCase();
  if(!text)return 0;
  if(/5\s*days?\s*on\s*[/&]\s*2\s*days?\s*off/.test(text))return 20;
  if(/2\s*(?:to|[-–])\s*3\s*times?\s*daily/.test(text))return 56;
  if(/once\s+or\s+twice\s+daily/.test(text))return 28;
  if(/three\s+times?\s+daily|3\s*x\s*daily/.test(text))return 84;
  if(/twice\s+daily|2\s*x\s*daily/.test(text))return 56;
  if(/every\s+other\s+day/.test(text))return 14;
  if(/split\s+across\s+three\s+administrations/.test(text)||/three\s+(?:times?|administrations?)\s+(?:per\s+)?week/.test(text)||/3\s*x\s*(?:per\s+)?week/.test(text))return 12;
  if(/twice\s+(?:per\s+week|weekly)|2\s*x\s*(?:per\s+)?week/.test(text))return 8;
  if(/once\s+(?:per\s+week|weekly)/.test(text))return 4;
  if(/\bdaily\b|once\s+daily|every\s+day/.test(text))return 28;
  if(/\bweekly\b/.test(text))return 4;
  return 0;
}
function fourWeekDoseMultiplier(entry){
  const displaySchedule=displayFor(entry)?.schedule||"",fromDisplay=frequencyMultiplierFromText(displaySchedule);
  if(fromDisplay)return fromDisplay;
  return frequencyMultiplierFromText(entry?.frequency||"");
}
function fourWeekRequirementForDose(entry,dose){
  const measure=doseMeasure(dose),multiplier=fourWeekDoseMultiplier(entry);
  if(!measure||!multiplier)return null;
  return{amount:measure.amount*multiplier,unit:measure.unit,multiplier,dose};
}
function fourWeekRequirement(entry){return fourWeekRequirementForDose(entry,selectedPdfDose(entry))}
function formatDoseMeasure(measure){
  if(!measure)return"";
  const amount=Math.round((Number(measure.amount)||0)*1000)/1000;
  return`${amount} ${measure.unit==="iu"?"IU":"mg"}`;
}
function monthlyVialRecommendation(product){
  const allStrengths=carriedStrengths(product),entry=protocolFor(product?.name),requirement=entry?fourWeekRequirement(entry):null;
  if(!requirement)return{filterApplied:false,strengths:allStrengths,recommended:"",requirement:null};
  const sameUnit=allStrengths.map(strength=>({strength,measure:strengthMeasure(strength)})).filter(item=>item.measure?.unit===requirement.unit);
  if(!sameUnit.length)return{filterApplied:false,strengths:allStrengths,recommended:"",requirement:null};
  const qualifying=sameUnit.filter(item=>item.measure.amount+1e-9>=requirement.amount).sort((a,b)=>a.measure.amount-b.measure.amount);
  return{filterApplied:true,strengths:qualifying.map(item=>item.strength),recommended:qualifying[0]?.strength||"",requirement};
}
function fourWeekMathText(requirement){
  if(!requirement)return"";
  const dose=doseText(requirement.dose);
  if(requirement.multiplier===4)return`${dose}/week × 4 weeks`;
  if(requirement.multiplier===8)return`${dose} × 2/week × 4 weeks`;
  if(requirement.multiplier===12)return`${dose} × 3/week × 4 weeks`;
  if(requirement.multiplier===14)return`${dose} every other day over 4 weeks`;
  if(requirement.multiplier===20)return`${dose} × 5 days/week × 4 weeks`;
  if(requirement.multiplier===28)return`${dose} daily × 4 weeks`;
  if(requirement.multiplier===56)return`${dose} × 2/day × 4 weeks`;
  if(requirement.multiplier===84)return`${dose} × 3/day × 4 weeks`;
  return`4-week use at ${dose}`;
}
function updateProtocolDoseNote(){if(protocolDoseNote)protocolDoseNote.textContent=""}
function isGlpProduct(name){return /semaglutide|tirzepatide|trizepatide|retatrutide|glp-?1|glp-?2|glp-?3/i.test(String(name||""))}
function selectedVialMatch(requirement){
  const strength=state.selectedStrength,measure=strengthMeasure(strength);
  if(!requirement||!measure||measure.unit!==requirement.unit)return null;
  const count=Math.max(1,Math.ceil(requirement.amount/measure.amount-1e-9));
  return{strength,count,exact:Math.abs(count*measure.amount-requirement.amount)<1e-9};
}
function vialMatchMarkup(requirement){
  if(!requirement)return"";
  const match=selectedVialMatch(requirement);
  if(!match)return "";
  return `<span class="dose-vial-match"><span class="dose-match-stock">Vials needed</span><b>${match.count} × ${escapeHtml(match.strength)}</b></span>${match.exact?'<small class="dose-loss-note">Exact total; no loss allowance.</small>':""}`;
}
function setupProtocolGuideDisclosure(){
  const guide=protocolDoseChoice,summary=guide?.querySelector('summary');
  if(!summary)return;
  let openedByHover=false;
  const closeHover=()=>{if(openedByHover){guide.open=false;openedByHover=false}};
  guide.addEventListener('pointerenter',event=>{
    if(event.pointerType==='mouse'&&window.matchMedia('(hover: hover)').matches&&!guide.open){openedByHover=true;guide.open=true}
  });
  guide.addEventListener('pointerleave',()=>{if(!guide.contains(document.activeElement))closeHover()});
  summary.addEventListener('click',event=>{
    if(openedByHover){event.preventDefault();openedByHover=false;guide.open=true}
  });
  guide.addEventListener('focusout',event=>{if(!guide.contains(event.relatedTarget)&&!guide.matches(':hover'))closeHover()});
  guide.addEventListener('keydown',event=>{
    if(event.key==='Escape'){openedByHover=false;guide.open=false;summary.focus()}
  });
}
setupProtocolGuideDisclosure();
function renderProtocolDoseChoice(entry){
  const doses=entry?availableProtocolDoses(entry):[];
  const product=state.selectedProduct?.name||'';
  if(protocolDoseChoice.dataset.product!==product){protocolDoseChoice.open=false;protocolDoseChoice.dataset.product=product}
  protocolDoseChoice.hidden=!doses.length||!strengthMeasure(state.selectedStrength);
  if(protocolDoseChoice.hidden){if(protocolDoseList)protocolDoseList.innerHTML="";return}
  const title=protocolDoseChoice.querySelector('summary strong');
  if(title)title.textContent=`4-week guide · ${state.selectedStrength}`;
  state.protocolMode="starter";
  state.selectedProtocolDose=0;
  const plans=doses.map((dose,index)=>({dose,index,requirement:fourWeekRequirementForDose(entry,dose)})).filter(plan=>selectedVialMatch(plan.requirement));
  protocolDoseList.innerHTML=plans.length?plans.map(({dose,index,requirement})=>{
    const period=dose.weekLabel?dose.weekLabel:(index===0?"Starting dose":"Maintenance"),doseLabel=doseText(dose)+(requirement.multiplier===4?" (Weekly)":""),needed=formatDoseMeasure(requirement);
    return `<article class="dose-guide-item"><span class="dose-guide-period">${escapeHtml(period)}</span><strong>${escapeHtml(doseLabel)}</strong>${needed?`<span class="dose-four-week-total">${escapeHtml(needed)}<small>for 4 weeks</small></span>`:""}${vialMatchMarkup(requirement)}</article>`;
  }).join(""):'<p class="dose-guide-empty">No compatible four-week totals are listed for this vial strength.</p>';
  const warning=protocolDoseChoice.querySelector('#protocol-dose-warning');
  if(warning)warning.hidden=!(plans.some(plan=>plan.index>0)&&isGlpProduct(state.selectedProduct?.name));
  if(protocolDoseNote)protocolDoseNote.textContent=`Minimum counts use the labeled ${state.selectedStrength} amount, rounded up to whole vials. Allow for handling loss; leftovers don't count as extra weeks.`;
}
function downloadSelectedProductPdf(){
  const entry=protocolFor(state.selectedProduct?.name);
  if(!entry||!window.jspdf?.jsPDF)return;
  const doc=new window.jspdf.jsPDF({unit:"pt",format:"letter"}),margin=36,pageWidth=doc.internal.pageSize.getWidth(),pageHeight=doc.internal.pageSize.getHeight(),contentWidth=pageWidth-margin*2;
  const navy=[1,30,65],orange=[230,83,0],ink=[22,32,51],muted=[93,107,122],light=[246,248,251],cream=[255,247,237],border=[216,222,232];
  let y=34;
  const overview=(()=>{const text=conciseDescription(entry).replace(/\s+/g," ").trim(),sentences=text.match(/[^.!?]+[.!?]+/g)||[text];return sentences.slice(0,2).join(" ").trim().slice(0,360)})();
  const limitedLines=(text,width,maxLines=2)=>{const lines=doc.splitTextToSize(pdfText(text),width);if(lines.length<=maxLines)return lines;const kept=lines.slice(0,maxLines);kept[maxLines-1]=kept[maxLines-1].replace(/\s+\S*$/,"")+"...";return kept};
  const drawSectionTitle=(title,top,color=navy)=>{doc.setFillColor(...color);doc.roundedRect(margin,top,contentWidth,25,8,8,"F");doc.rect(margin,top+16,contentWidth,9,"F");doc.setTextColor(255,255,255);doc.setFont("helvetica","bold");doc.setFontSize(10);doc.text(pdfText(title),margin+13,top+17)};
  const drawSchedule=(rows)=>{
    const top=y,widths=[108,198,234],rowH=24;drawSectionTitle("USUAL DOSAGE SCHEDULE",top,orange);y+=25;
    let x=margin;doc.setFillColor(...cream);doc.rect(margin,y,contentWidth,22,"F");["PERIOD / ITEM","DOSE / INSTRUCTION","GUIDANCE"].forEach((head,index)=>{doc.setTextColor(...navy);doc.setFont("helvetica","bold");doc.setFontSize(7.4);doc.text(head,x+6,y+15);x+=widths[index]});y+=22;
    rows.slice(0,6).forEach((row,rowIndex)=>{doc.setFillColor(...(rowIndex%2?light:[255,255,255]));doc.setDrawColor(...border);doc.rect(margin,y,contentWidth,rowH,"FD");let cellX=margin;row.forEach((cell,index)=>{doc.setTextColor(...ink);doc.setFont("helvetica",index===0?"bold":"normal");doc.setFontSize(8);doc.text(limitedLines(cell,widths[index]-12,2),cellX+6,y+12,{lineHeightFactor:1.18});if(index<2)doc.line(cellX+widths[index],y,cellX+widths[index],y+rowH);cellX+=widths[index]});y+=rowH});
  };

  doc.setFillColor(...navy);doc.roundedRect(margin,y,contentWidth,76,11,11,"F");doc.setFillColor(...orange);doc.rect(margin,y,7,76,"F");
  doc.setTextColor(255,255,255);doc.setFont("helvetica","bold");doc.setFontSize(9);doc.text("PROTOCOL QUICK GUIDE",margin+20,y+19);
  doc.setFontSize(23);doc.text(pdfText(displayProductName(entry.protocolName||entry.name)),margin+20,y+46);
  doc.setTextColor(220,227,235);doc.setFont("helvetica","normal");doc.setFontSize(9.5);doc.text(pdfText(entry.category||categoryFor(entry.name)),margin+20,y+64);
  const strengthText=pdfText(state.selectedStrength||"Not selected");doc.setFillColor(...orange);doc.roundedRect(pageWidth-margin-108,y+18,92,40,8,8,"F");doc.setTextColor(255,255,255);doc.setFont("helvetica","bold");doc.setFontSize(8);doc.text("SELECTED VIAL",pageWidth-margin-62,y+32,{align:"center"});doc.setFontSize(15);doc.text(strengthText,pageWidth-margin-62,y+49,{align:"center"});y+=88;

  doc.setFillColor(255,255,255);doc.setDrawColor(...border);doc.roundedRect(margin,y,contentWidth,72,8,8,"FD");drawSectionTitle("QUICK OVERVIEW",y);doc.setTextColor(...ink);doc.setFont("helvetica","normal");doc.setFontSize(9);doc.text(limitedLines(overview,contentWidth-28,3),margin+14,y+42,{lineHeightFactor:1.25});y+=82;
  const display=displayFor(entry),doses=protocolDoseRecords(entry),scheduled=doses.filter(dose=>dose.weekLabel),sourceSchedule=display?.schedule||entry.schedule||"";
  const frequencyMatch=String(sourceSchedule||entry.schedule||"").match(/\b(once weekly|twice weekly|three times weekly|once daily|twice daily|three times daily|every other day)\b/i),scheduleFrequency=frequencyMatch?.[1]||entry.frequency||"";
  let scheduleRows=[];
  const selectedDose=selectedPdfDose(entry);
  if(scheduled.length){scheduleRows=scheduled.map((dose,index)=>[dose.weekLabel,doseText(dose)+(scheduleFrequency?` - ${scheduleFrequency}`:""),dose===selectedDose?(state.protocolMode==="returning"?"SELECTED CURRENT DOSE":"STARTER DOSE"):index===0?"STARTER DOSE":dose.guidance?"STAY HERE IF EFFECTIVE":""])}
  else{
    const useful=String(sourceSchedule||"No usual dosage schedule is currently recorded.").split(/\n+/).map(line=>line.trim()).filter(line=>line&&!/^evidence:/i.test(line));
    scheduleRows=useful.slice(0,6).map((line,index)=>{const parts=line.split(/:\s*/,2);return parts.length===2?[parts[0],parts[1],index===0?"USUAL / STARTER":""]:[index===0?"REFERENCE":"",line,""]});
  }
  drawSchedule(scheduleRows);

  const prepTop=y+10;doc.setFillColor(255,255,255);doc.setDrawColor(...border);doc.roundedRect(margin,prepTop,contentWidth,64,8,8,"FD");drawSectionTitle("PREPARATION & STORAGE",prepTop);doc.setTextColor(...ink);doc.setFont("helvetica","normal");doc.setFontSize(8);const prep=`Preparation: ${entry.reconstitution||"Follow product-specific preparation instructions."} Storage: ${entry.stability||"Follow labeled storage instructions."}`;doc.text(limitedLines(prep,contentWidth-28,3),margin+14,prepTop+40,{lineHeightFactor:1.2});

  const vial=strengthMeasure(state.selectedStrength),isNasal=/^(semax|selank)$/i.test(String(entry.name||entry.protocolName||""));
  const references=availableProtocolDoses(entry),recTop=prepTop+76,recBottom=pageHeight-66;
  drawSectionTitle(isNasal?"NASAL PREPARATION & DRAW REFERENCE":"RECONSTITUTION & UNIT DRAW REFERENCE",recTop,orange);
  if(references.length){
    const columns=Math.min(3,references.length),rows=Math.ceil(references.length/columns),gap=10,gridTop=recTop+34;
    const cardSize=Math.min(156,(contentWidth-gap*(columns-1))/columns,(recBottom-gridTop-22-gap*(rows-1))/rows);
    references.forEach((dose,index)=>{
      const row=Math.floor(index/columns),rowCount=Math.min(columns,references.length-row*columns),left=margin+(contentWidth-(rowCount*cardSize+(rowCount-1)*gap))/2+(index%columns)*(cardSize+gap),top=gridTop+row*(cardSize+gap),center=left+cardSize/2;
      const measure=doseMeasure(dose),calculable=display?.calculable!==false&&entry.calculable!==false&&measure?.unit==="mg"&&vial?.unit==="mg";
      doc.setFillColor(...navy);doc.setDrawColor(...orange);doc.setLineWidth(1);doc.roundedRect(left,top,cardSize,cardSize,8,8,"FD");
      doc.setTextColor(255,255,255);doc.setFont("helvetica","bold");doc.setFontSize(9);
      doc.text(limitedLines(doseText(dose),cardSize-12,2),center,top+15,{align:"center",lineHeightFactor:1.1});
      const period=dose.weekLabel||scheduleFrequency||"Listed dose";doc.setFont("helvetica","normal");doc.setFontSize(6.5);doc.text(limitedLines(period,cardSize-12,1),center,top+29,{align:"center"});
      const units=calculable?measure.amount/vial.amount*(isNasal?50:100):null,withinRange=isNasal||units<=50.000001;
      if(units>0&&withinRange){
        doc.setTextColor(...orange);doc.setFont("helvetica","bold");doc.setFontSize(cardSize<110?23:30);doc.text(Number(units.toFixed(2)).toString(),center,top+cardSize*.62,{align:"center"});
        doc.setTextColor(255,255,255);doc.setFontSize(7);doc.text(isNasal?"SPRAYS PER DOSE":"U-100 SYRINGE UNITS",center,top+cardSize*.62+12,{align:"center"});
        doc.setFont("helvetica","normal");doc.setFontSize(7);doc.text(isNasal?"5 mL sterile saline":"1 mL BAC water",center,top+cardSize-10,{align:"center"});
      }else{
        doc.setFont("helvetica","bold");doc.setFontSize(7.5);doc.text(limitedLines(calculable?"Exceeds listed 50-unit reference":"Calculation unavailable",cardSize-16,3),center,top+cardSize*.56,{align:"center",lineHeightFactor:1.2});
      }
    });
    doc.setTextColor(...muted);doc.setFont("helvetica","normal");doc.setFontSize(7);
    doc.text(isNasal?"All listed doses shown; spray math assumes 50 sprays per 5 mL bottle.":"All listed doses shown; draw math uses the selected vial and the water volume on each card.",pageWidth/2,recBottom-9,{align:"center"});
    doc.text("Labeled amounts only; allow for handling loss. No extra weeks of use are implied.",pageWidth/2,recBottom,{align:"center"});
  }else{
    doc.setTextColor(...ink);doc.setFont("helvetica","bold");doc.setFontSize(14);doc.text("NO LISTED DOSE CALCULATIONS",pageWidth/2,recTop+75,{align:"center"});
    doc.setFont("helvetica","normal");doc.setFontSize(9);doc.text("No generalized dose or reconstitution calculation is provided for this item.",pageWidth/2,recTop+96,{align:"center"});
  }
  doc.setDrawColor(...orange);doc.setLineWidth(1);doc.line(margin,pageHeight-51,pageWidth-margin,pageHeight-51);doc.setTextColor(...navy);doc.setFont("helvetica","bold");doc.setFontSize(8);doc.text("Research ONLY. Not medical advice.",margin,pageHeight-36);doc.setTextColor(...muted);doc.setFont("helvetica","normal");doc.setFontSize(7);doc.text(`Selected vial: ${pdfText(state.selectedStrength||"Not selected")}  |  One-page quick guide`,pageWidth-margin,pageHeight-36,{align:"right"});
  const filename=String(entry.name||"protocol").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");doc.save(`${filename}-${String(state.selectedStrength||"").replace(/\s+/g,"-")}-protocol.pdf`)
}
function starterSelectionActive(){return false}
function activeTierInfo(){
  return isRetailRestockTablet(state.selectedProduct?.name) ? tabletTierInfo : retailPackTiers;
}
const roundRetailPrice=value=>Math.ceil((Number(value)||0)/5)*5;
function tierPeptidePrice(item,tier){
  const one=item.inventoryPriced ? item.retail.one : roundRetailPrice(item.retail.one);
  if(isRetailRestockTablet(state.selectedProduct?.name))return one;
  return Math.round(one*tier.vials*(1-tier.discountRate)*100)/100;
}
function purchaseModeMarkup(){
  if(isRetailRestockTablet(state.selectedProduct?.name))return '<div class="expert-only-note"><strong>Sealed package</strong><span>This product is offered as one 100-tablet package.</span></div>';
  if(!supportsPreparation(state.selectedProduct?.name))return '<div class="expert-only-note"><strong>Standard sealed product</strong><span>This item is not eligible for checkout preparation options.</span></div>';
  return '<div class="mode-inline-note"><div><strong>Choose your package</strong><span>Preparation service can be added once at checkout.</span></div></div>';
}
function priceCard(item,quantity){if(!item)return"";const tablet=isRetailRestockTablet(state.selectedProduct?.name),oil=isOilBasedProduct(state.selectedProduct?.name),specialOrder=tablet||oil,tiers=activeTierInfo(),modeNote=tablet?`<div class="expert-note"><strong>Special Order-Available.</strong><span>This product is offered as one sealed 100-tablet package.</span></div>`:oil?`<div class="expert-note"><strong>Special Order-Available.</strong><span>Sealed oil-based vial. Checkout preparation options do not apply to this product.</span></div>`:supportsPreparation(state.selectedProduct?.name)?`<div class="stability-note"><strong>Preparation is optional at checkout.</strong><span>Choose original sealed/unprepared, pre-mixed before delivery (+$10), or pre-mixed & ready in a Disposable Research Pen (+$20).</span></div>`:"";return`<article class="price-card">${specialOrder?'<div class="special-order-banner">Special Order-Available</div>':quantity>0?`<div class="stock-banner">In Stock · ${quantity} vial${quantity===1?"":"s"} available</div>`:""}<p class="strength-copy">${escapeHtml(item.strength)} per ${tablet?"tablet":"vial"}${coaMarkup(state.selectedProduct?.name,item.strength)}</p>${purchaseModeMarkup()}${modeNote}<fieldset class="package-options"><legend>Choose ${tablet?"package":"vial amount"}</legend>${Object.entries(tiers).map(([key,tier],index)=>{const peptidePrice=tierPeptidePrice(item,tier);return`<label class="tier-choice ${!specialOrder&&quantity>=tier.vials?"stock-available":""}"><input type="radio" name="package" value="${key}" ${index===0?"checked":""}><span><strong>${tier.label}</strong><small>${tier.discount}${specialOrder?" · Special order":!specialOrder&&quantity>=tier.vials?" · Available now":""}</small></span><b>${money.format(peptidePrice)}</b></label>`}).join("")}</fieldset><button type="button" class="add-button" data-add>Add Selected Package to Cart</button></article>`}
function renderPrices(){if(!state.selectedProduct)return;const strengthField=strengthSelect.closest(".strength-field");if(isBacWater(state.selectedProduct.name)){strengthField.hidden=true;prices.innerHTML=`<article class="price-card automatic-supply-card"><p class="automatic-label">OPTIONAL ORDER SUPPLY</p><strong>${money.format(AUTO_BAC_PRICE)} each</strong><span>After adding a product, choose 0–10 Reconstitution/BAC Water - 0.9% benzyl alcohol vials directly in the cart.</span></article>`;return}strengthField.hidden=false;if(!state.selectedStrength){strengthSelect.classList.remove("in-stock");prices.innerHTML='<div class="prompt"><strong>No active strength is listed.</strong><span>Use the Request tab if you need this product or a specific strength.</span></div>';return}const quantity=stockQuantity(state.selectedProduct.name,state.selectedStrength),status=retailAvailability(state.selectedProduct.name,state.selectedStrength);strengthSelect.classList.toggle("in-stock",quantity>0);if(quantity<=0){const detail=status.state==="on-the-way"&&status.incoming?.expectedArrival?`<span>${escapeHtml(formatArrival(status.incoming.expectedArrival))}</span>`:status.state==="coming-soon"?"<span>We plan to restock this strength, but an arrival date is not set yet.</span>":"<span>This strength is currently sold out with no incoming shipment recorded.</span>";prices.innerHTML=`<article class="price-card unavailable-price-card"><div class="unavailable-stock-banner is-${status.state}">${escapeHtml(status.label)}</div><p class="strength-copy">${escapeHtml(state.selectedStrength)}${coaMarkup(state.selectedProduct?.name,state.selectedStrength)}</p><div class="unavailable-stock-copy"><strong>${escapeHtml(displayProductName(state.selectedProduct.name))} ${escapeHtml(state.selectedStrength)}</strong>${detail}</div><button type="button" class="add-button request-strength-button" data-go-request data-request-product="${escapeHtml(displayProductName(state.selectedProduct.name))}" data-request-strength="${escapeHtml(state.selectedStrength)}">Request This Strength</button></article>`;return}prices.innerHTML=priceCard(highestPriceItem(state.selectedProduct,state.selectedStrength),quantity)}
function addToCart(){if(isBacWater(state.selectedProduct?.name))return;if(stockQuantity(state.selectedProduct?.name,state.selectedStrength)<=0){formStatus.textContent="That strength is not currently available to purchase. Use Request This Strength instead.";return;}const source=highestPriceItem(state.selectedProduct,state.selectedStrength),choice=$("input[name=package]:checked");if(!source||!choice)return;const tier=activeTierInfo()[choice.value];if(!tier)return;const tablet=isRetailRestockTablet(state.selectedProduct.name),name=displayProductName(state.selectedProduct.name),peptidePrice=tierPeptidePrice(source,tier),price=peptidePrice,preparable=supportsPreparation(state.selectedProduct.name),packageNote=tablet?"Sealed package":tier.discount,key=`${state.selectedProduct.name}|${source.strength}|${choice.value}${source.inventoryPriced?'|'+price:''}`,existing=state.cart.find(item=>item.key===key);if(existing)existing.quantity++;else state.cart.push({key,name,strength:source.strength,packageLabel:tier.label,discount:packageNote,tierKey:choice.value,basePrice:peptidePrice,preparationFee:0,prepared:false,preparable,oilBased:isOilBasedProduct(state.selectedProduct.name),tablet,price,vials:tier.vials,quantity:1});renderCart();formStatus.textContent=`${name} ${source.strength}, ${tier.label}, added to the cart.`}
function productSubtotal(){return state.cart.reduce((sum,item)=>sum+item.price*item.quantity,0)}
function orderedVialCount(){return state.cart.reduce((sum,item)=>sum+(Number(item.vials)||1)*item.quantity,0)}
function cartNeedsBacWater(){return state.preparationService==="none"&&state.cart.some(item=>item.preparable)}
function bacDiscountRate(){const quantity=Number(state.bacQuantity)||0;return quantity>=10?.20:quantity>=5?.15:quantity>=3?.10:0}
function bacWaterRegularTotal(){return cartNeedsBacWater()?(Number(state.bacQuantity)||0)*AUTO_BAC_PRICE:0}
function bacWaterDiscount(){return bacWaterRegularTotal()*bacDiscountRate()}
function bacWaterTotal(){return Math.round((bacWaterRegularTotal()-bacWaterDiscount())*100)/100}
function subtotal(){return productSubtotal()+bacWaterTotal()+preparationServiceFee()}
function fulfillmentMethod(){return $("#fulfillment-pickup")?.checked?"Pickup":"Shipping"}
function fulfillmentFee(){return state.cart.length&&fulfillmentMethod()==="Shipping"?10:0}
function orderTotal(){return state.cart.length?subtotal()+fulfillmentFee():0}
function orderSummary(){if(!state.cart.length)return"No items";const method=fulfillmentMethod(),bacQuantity=Number(state.bacQuantity)||0,lines=state.cart.map(item=>`${item.quantity} x ${item.name} — ${item.strength} — ${item.packageLabel} (${item.discount}) @ ${money.format(item.price)} = ${money.format(item.quantity*item.price)}`);if(cartNeedsBacWater()){if(bacQuantity)lines.push(`${bacQuantity} x Reconstitution/BAC Water - 0.9% benzyl alcohol — quantity discount applied — regular ${money.format(bacWaterRegularTotal())}, discount -${money.format(bacWaterDiscount())}, total ${money.format(bacWaterTotal())}`);else lines.push("Reconstitution/BAC Water - 0.9% benzyl alcohol — 0 selected")}if(cartHasPreparableProducts())lines.push(`Preparation: ${preparationServiceLabel()} — ${money.format(preparationServiceFee())}`);return`${lines.join("\n")}\nProducts: ${money.format(productSubtotal())}${cartNeedsBacWater()?`\nReconstitution/BAC Water - 0.9% benzyl alcohol: ${money.format(bacWaterTotal())}`:""}${cartHasPreparableProducts()?`\nPreparation service: ${preparationServiceLabel()} — ${money.format(preparationServiceFee())}`:""}\nSubtotal: ${money.format(subtotal())}\nFulfillment: ${method}\n${method==="Shipping"?"Shipping: $10":"Pickup: $0"}\nOrder total: ${money.format(orderTotal())}`}
function renderCart(){const hasPreparable=cartHasPreparableProducts(),prepFieldset=$("#preparation-options");if(prepFieldset)prepFieldset.hidden=!hasPreparable;if(!hasPreparable)state.preparationService="none";const prepRadio=document.querySelector(`input[name="preparation"][value="${state.preparationService}"]`);if(prepRadio)prepRadio.checked=true;const needsBac=cartNeedsBacWater();if(!needsBac)state.bacQuantity=0;const bacQuantity=Number(state.bacQuantity)||0,productLines=state.cart.map(item=>`<div class="cart-line"><div><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.strength)} · ${item.packageLabel} · ${item.discount}</span></div><strong>${money.format(item.price*item.quantity)}</strong><div class="quantity"><button type="button" data-action="decrease" data-key="${escapeHtml(item.key)}" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button type="button" data-action="increase" data-key="${escapeHtml(item.key)}" aria-label="Increase quantity">+</button><button type="button" class="remove" data-action="remove" data-key="${escapeHtml(item.key)}">Remove</button></div></div>`).join(""),bacLine=needsBac?`<div class="cart-line auto-supply"><div><strong>Reconstitution/BAC Water - 0.9% benzyl alcohol</strong><span>Choose 0–10 · discounts apply at 3, 5, and 10</span></div><strong>${money.format(bacWaterTotal())}</strong><label class="automatic-quantity">Quantity <select data-bac-quantity aria-label="Reconstitution/BAC Water - 0.9% benzyl alcohol quantity">${Array.from({length:11},(_,quantity)=>`<option value="${quantity}" ${quantity===bacQuantity?"selected":""}>${quantity}</option>`).join("")}</select></label><div class="automatic-quantity">${bacQuantity?`${bacQuantity} vial${bacQuantity===1?"":"s"} · saved ${money.format(bacWaterDiscount())}`:"Not included"}</div></div>`:"";cartContainer.innerHTML=state.cart.length?productLines+bacLine:`<p class="empty">No items added.</p>`;cartTotals.hidden=!state.cart.length;const method=fulfillmentMethod();cartTotals.innerHTML=state.cart.length?`<div><span>Products</span><strong>${money.format(productSubtotal())}</strong></div>${needsBac?`<div><span>Reconstitution/BAC Water - 0.9% benzyl alcohol (${bacQuantity})</span><strong>${money.format(bacWaterTotal())}</strong></div>`:""}${hasPreparable?`<div><span>${escapeHtml(preparationServiceLabel())}</span><strong>${money.format(preparationServiceFee())}</strong></div>`:""}<div><span>${method}</span><strong>${money.format(fulfillmentFee())}</strong></div><div class="total"><span>Order total</span><strong>${money.format(orderTotal())}</strong></div>`:"";cartCount.textContent=state.cart.length?`${orderedVialCount()} product vial${orderedVialCount()===1?"":"s"}${bacQuantity?` + ${bacQuantity} BAC`:""}`:"0 items";grandTotal.textContent=money.format(orderTotal());submitOrder.disabled=!state.cart.length;downloadCartPdf.disabled=!state.cart.length;$("#order-details-field").value=orderSummary();$("#order-total-field").value=money.format(orderTotal())}
function downloadCartPdfFile(){if(!state.cart.length)return;if(!window.jspdf?.jsPDF){formStatus.textContent="The PDF tool is unavailable. Please refresh and try again.";return}const doc=new window.jspdf.jsPDF({unit:"pt",format:"letter"}),margin=42,pageWidth=doc.internal.pageSize.getWidth(),pageHeight=doc.internal.pageSize.getHeight(),contentWidth=pageWidth-margin*2;let y=44;const navy=[1,30,65],orange=[230,83,0],muted=[93,107,122],line=[216,222,232];const addPageIfNeeded=height=>{if(y+height>pageHeight-48){doc.addPage();y=44}};const writeLine=(label,value,bold=false)=>{addPageIfNeeded(22);doc.setFont("helvetica",bold?"bold":"normal");doc.setFontSize(10);doc.setTextColor(...navy);doc.text(pdfText(label),margin,y);doc.text(pdfText(value),pageWidth-margin,y,{align:"right"});y+=18};doc.setFillColor(...navy);doc.roundedRect(margin,y,contentWidth,60,10,10,"F");doc.setFillColor(...orange);doc.rect(margin,y,7,60,"F");doc.setTextColor(255,255,255);doc.setFont("helvetica","bold");doc.setFontSize(24);doc.text("Retail Cart",margin+20,y+38);y+=84;doc.setTextColor(...muted);doc.setFont("helvetica","normal");doc.setFontSize(9);doc.text(`Created ${new Date().toLocaleString()}`,margin,y);y+=24;state.cart.forEach(item=>{addPageIfNeeded(55);doc.setDrawColor(...line);doc.line(margin,y,pageWidth-margin,y);y+=16;doc.setTextColor(...navy);doc.setFont("helvetica","bold");doc.setFontSize(11);doc.text(pdfText(item.name),margin,y);doc.text(money.format(item.price*item.quantity),pageWidth-margin,y,{align:"right"});y+=15;doc.setTextColor(...muted);doc.setFont("helvetica","normal");doc.setFontSize(9);doc.text(pdfText(`${item.strength} | ${item.packageLabel} | ${item.discount} | cart qty ${item.quantity}`),margin,y);y+=18});addPageIfNeeded(78);doc.setDrawColor(...line);doc.line(margin,y,pageWidth-margin,y);y+=18;if(cartNeedsBacWater()){if(state.bacQuantity>0){doc.setTextColor(...navy);doc.setFont("helvetica","bold");doc.setFontSize(11);doc.text("Reconstitution/BAC Water - 0.9% benzyl alcohol",margin,y);doc.text(money.format(bacWaterTotal()),pageWidth-margin,y,{align:"right"});y+=15;doc.setTextColor(...muted);doc.setFont("helvetica","normal");doc.setFontSize(9);doc.text(pdfText(`${state.bacQuantity} vial${state.bacQuantity===1?"":"s"} | quantity discount | saved ${money.format(bacWaterDiscount())}`),margin,y)}else{doc.setTextColor(...muted);doc.setFont("helvetica","bold");doc.setFontSize(10);doc.text("Reconstitution/BAC Water - 0.9% benzyl alcohol quantity: 0",margin,y)}y+=32}doc.setDrawColor(...orange);doc.line(margin,y,pageWidth-margin,y);y+=22;writeLine("Products",money.format(productSubtotal()));if(cartNeedsBacWater())writeLine(`Reconstitution/BAC Water - 0.9% benzyl alcohol (${state.bacQuantity})`,money.format(bacWaterTotal()));if(cartHasPreparableProducts())writeLine(preparationServiceLabel(),money.format(preparationServiceFee()));writeLine(fulfillmentMethod(),money.format(fulfillmentFee()));y+=4;writeLine("ORDER TOTAL",money.format(orderTotal()),true);const qrSize=78,qrTop=pageHeight-margin-qrSize;if(y>qrTop-42){doc.addPage();y=44}doc.setTextColor(...muted);doc.setFont("helvetica","normal");doc.setFontSize(8);doc.text("Order request only. Payment is not collected on this website.",pageWidth/2,qrTop-30,{align:"center"});doc.setTextColor(...navy);doc.setFont("helvetica","bold");doc.setFontSize(10);doc.text("Supplies",margin+qrSize/2,qrTop-9,{align:"center"});doc.text("ReOrder",pageWidth-margin-qrSize/2,qrTop-9,{align:"center"});doc.addImage(CART_QR.supplies,"PNG",margin,qrTop,qrSize,qrSize);doc.addImage(CART_QR.reorder,"PNG",pageWidth-margin-qrSize,qrTop,qrSize,qrSize);doc.link(margin,qrTop,qrSize,qrSize,{url:CART_QR_URLS.supplies});doc.link(pageWidth-margin-qrSize,qrTop,qrSize,qrSize,{url:CART_QR_URLS.reorder});doc.save("Retail-Cart.pdf");formStatus.textContent="Cart PDF downloaded with Supplies and ReOrder QR codes."}

downloadProductPdf.addEventListener("click",downloadSelectedProductPdf);downloadCartPdf.addEventListener("click",downloadCartPdfFile);
changeProduct?.addEventListener("click",()=>{selection.hidden=true;selection.closest(".finder-card")?.classList.remove("product-selected");search.value="";suggestions.hidden=true;search.focus();search.scrollIntoView({behavior:"smooth",block:"center"})});search.addEventListener("input",renderSuggestions);search.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();const first=matchingProducts()[0];if(first)chooseProduct(first.name)}});document.addEventListener("click",event=>{const button=event.target.closest?.("[data-product]");if(!button)return;event.preventDefault();chooseProduct(button.dataset.product,button.dataset.strength||"")});categorySelect.addEventListener("change",renderCatalog);strengthSelect.addEventListener("change",()=>{state.selectedStrength=strengthSelect.value;renderProtocolDoseChoice(protocolFor(state.selectedProduct?.name));renderPrices()});prices.addEventListener("click",event=>{if(event.target.closest("[data-add]"))addToCart()});$(".cart-section").addEventListener("change",event=>{const select=event.target.closest("[data-bac-quantity]");if(!select)return;state.bacQuantity=Math.max(0,Math.min(10,Number(select.value)||0));renderCart();formStatus.textContent=`Reconstitution/BAC Water - 0.9% benzyl alcohol quantity set to ${state.bacQuantity}.`;});$(".cart-section").addEventListener("click",event=>{const button=event.target.closest("[data-action]");if(!button)return;const item=state.cart.find(entry=>entry.key===button.dataset.key);if(!item)return;if(button.dataset.action==="increase")item.quantity++;if(button.dataset.action==="decrease")item.quantity--;if(button.dataset.action==="remove"||item.quantity<=0)state.cart=state.cart.filter(entry=>entry.key!==item.key);renderCart()});
orderForm.addEventListener("change",event=>{if(event.target.name==="fulfillment")renderCart();if(event.target.name==="preparation"){state.preparationService=event.target.value;renderCart();formStatus.textContent=`Preparation option set to ${preparationServiceLabel()}.`}});
orderForm.addEventListener("submit",async event=>{event.preventDefault();if(!state.cart.length)return;submitOrder.disabled=true;submitOrder.textContent="Sending…";formStatus.textContent="Submitting your order request…";try{const response=await fetch(orderForm.action,{method:"POST",body:new FormData(orderForm),headers:{Accept:"application/json"}});if(!response.ok)throw new Error("Submission failed");state.cart=[];state.bacQuantity=0;state.preparationService="none";orderForm.reset();renderCart();formStatus.textContent="Order request sent. We will contact you to confirm availability and payment."}catch{formStatus.textContent="The order request could not be sent. Please check your information and try again."}finally{submitOrder.textContent="Submit Order Request";submitOrder.disabled=!state.cart.length}});
async function fetchInventoryEntries(){const stamp=Date.now(),sources=[`https://raw.githubusercontent.com/ThatPepLab/InStock/main/inventory.json?updated=${stamp}`,`inventory.json?updated=${stamp}`];for(const source of sources){try{const response=await fetch(source,{cache:"no-store"});if(response.ok)return await response.json()}catch(error){console.warn("Inventory source failed",source,error)}}throw new Error("Inventory unavailable")}

function validInventoryPrices(prices){
  const one=prices?.one;
  return Number.isFinite(one)&&one>0 ? {one} : undefined;
}

function syncRetailProducts(){
  const products=new Map(state.catalogProducts.map(product=>[canonicalStockProduct(product.name),product]));
  for(const entry of state.listedInventory.values()){
    if(!entry.retailPrices||!visibleRetailProduct({name:entry.product})||!retailStrengthAllowed(entry.product,entry.strength))continue;
    const key=canonicalStockProduct(entry.product);
    const product=products.get(key)||{name:entry.product};
    const items=productItems(product);
    if(!items.some(item=>stockKey(product.name,item.strength)===stockKey(entry.product,entry.strength))){
      products.set(key,{...product,items:[...items,{strength:entry.strength,retail:entry.retailPrices}]});
    }
  }
  state.products=[...products.values()];
  if(state.selectedProduct){
    state.selectedProduct=products.get(canonicalStockProduct(state.selectedProduct.name))||null;
    if(!state.selectedProduct){ selection.hidden=true; state.selectedStrength=""; }
  }
}

function inventoryEntryFeedsRetail(entry){const name=String(entry?.product||"").trim();if(/botulin|botox|ricin|abrin|saxitoxin|tetrodotoxin|staphylococcal enterotoxin/i.test(name))return false;if(entry?.internalOnly===true)return false;if(isOilBasedProduct(name))return false;if(TABLET_PRODUCT_PATTERN.test(name)||RETAIL_RESTOCK_TABLET_PATTERN.test(name))return false;return true}async function refreshInventory(){try{const entries=await fetchInventoryEntries(),next=new Map(),incoming=new Map(),listed=new Map();for(const entry of Array.isArray(entries)?entries:[]){if(!entry.product||!entry.strength||!inventoryEntryFeedsRetail(entry))continue;const key=stockKey(entry.product,entry.strength),quantity=Math.max(0,Math.floor(Number(entry.quantity)||0));listed.set(key,{product:entry.product,strength:entry.strength,quantity,retailPrices:validInventoryPrices(entry.retailPrices)});if(quantity>0)next.set(key,quantity);if(entry.moreOnWay===true)incoming.set(key,{incomingQuantity:Math.max(0,Math.floor(Number(entry.incomingQuantity)||0)),expectedArrival:String(entry.expectedArrival||"").trim()})}state.inventory=next;state.incoming=incoming;state.listedInventory=listed;state.inventoryLoaded=true;syncRetailProducts();refreshShoppingCategories();renderCatalog();renderSuggestions();if(state.selectedProduct){if(!productAvailableInShoppingMode(state.selectedProduct)){selection.hidden=true;state.selectedProduct=null;state.selectedStrength="";}else{renderStrengths();renderProtocolDoseChoice(protocolFor(state.selectedProduct.name));renderPrices()}}}catch(error){state.inventoryLoaded=true;console.warn("Inventory check failed",error)}}
fetch(`/Wholesale/catalog-data.json?updated=${Date.now()}`,{cache:"no-store"}).then(response=>{if(!response.ok)throw new Error("Catalog unavailable");return response.json()}).then(products=>{state.catalogProducts=products.filter(visibleRetailProduct);syncRetailProducts();state.catalogLoaded=true;refreshShoppingCategories();renderCatalog()}).catch(()=>{if(!state.products.length&&!state.inventoryLoaded)catalogGroups.innerHTML='<div class="prompt"><strong>Catalog unavailable.</strong><span>Please refresh the page.</span></div>'});refreshInventory();setInterval(refreshInventory,300000);renderCart();
document.addEventListener("coa-data-updated",()=>{renderCatalog();if(state.selectedProduct)renderPrices()});

