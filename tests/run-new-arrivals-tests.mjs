import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { build } from "esbuild";
import { getTableName } from "drizzle-orm";
import { PgDialect } from "drizzle-orm/pg-core";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { JSDOM } from "jsdom";

const require = createRequire(import.meta.url);
const dialect = new PgDialect();
const id = "00000000-0000-4000-8000-000000000001";
const variantId = "00000000-0000-4000-8000-000000000002";
const draft = { name: "New silk piece", slug: "new-silk-piece", pricingConfig: [{ size: "s", basePrice: 1000, isVisible: true }], variants: [{ color: "Gold", bannerImage: "/silk.jpg", images: [] }] };

async function load(entry) {
  const fixtures = {
    "@/lib/db": "export const db = new Proxy({}, { get: (_, key) => globalThis.newProductDb[key] });",
    "@/lib/auth/admin": "export async function getOrderAdmin() { return globalThis.newProductAdmin ? { id: 'admin' } : null; } export async function requireAdmin() { if (!await getOrderAdmin()) throw new Error('Admin sign-in is required.'); }",
    "@/lib/categoryHelper": "export async function getAllCategories() { return globalThis.newProductCategories ?? []; } export async function getCategoryBySlugOrId(value) { globalThis.newProductCategoryLookups.push(value); return (globalThis.newProductCategories ?? []).find(item => item.id === value || item.slug === value) ?? null; }",
    "@/lib/productCatalog": "export async function loadCatalog(where) { globalThis.newProductFilter = where; return globalThis.newProductCatalog; }",
    "@/lib/productHelper": "export async function getNewProducts() { return globalThis.newProductCards; } export async function getProdcutInfoBySlug() { return [globalThis.newProductPrevious]; } export async function deleteProductBySlug(...args) { return globalThis.newProductActions.deleteProductBySlug(...args); }",
    "@/lib": "export async function createProduct(data) { return globalThis.newProductActions.createProduct(data); } export async function updateProdcutInfoBySlug(data) { return globalThis.newProductActions.updateProdcutInfoBySlug(data); } export async function getProdcutInfoBySlug() { return [globalThis.newProductPrevious]; } export async function getProductByCategory(id) { return globalThis.newProductActions.getProductByCategory(id); } export { getCategoryBySlugOrId } from '@/lib/categoryHelper';",
    "next/navigation": "export function permanentRedirect(url) { throw new Error('REDIRECT:' + url); } export function useRouter() { return {push(){},refresh(){}}; } export function usePathname() { return '/'; }",
    "next/cache": "export function revalidatePath(...args) { globalThis.newProductRefreshes.push(args); }",
    "@/lib/account/stock-alerts": "export async function sendBackInStockNotifications() {}",
    "@/contextCurrencyContext": "export function useCurrency() { return {format: value => String(value)}; }",
    "@/src/hepler/store/zustand": "export function userWishlistStore(selector) { const state={productWishlist:[],addItemToWishlist(){},removeItemFromWishlist(){}};return selector?selector(state):state; } export function useStore(selector) { return selector({productStore:[]}); }",
    "@/lib/auth/authProvider": "export function useAccountSession() { return {status:'unauthenticated'}; }",
    "./SearchDialog": "export default function SearchDialog(){return null;}",
    "./ShoppingPanel": "export default function ShoppingPanel({children}){return children;}",
    "../navbar/notificationBar": "export default function NotificationBar(){return null;}",
    "../ui/tooltip": "export function Tooltip({children}){return children;} export function TooltipTrigger({children}){return children;} export function TooltipContent(){return null;}",
    "@/components/ImageWithSkeleton": "import React from 'react'; export default function Image({src,alt}) { return React.createElement('img',{src,alt}); }",
    "@/components/index": "import React from 'react'; import {Field} from 'formik'; export function LabelInput({name}) { return React.createElement(Field,{name}); } export const LabelTextarea=LabelInput; export function Select({name,options}) { return React.createElement(Field,{name,as:'select'},options.map(item=>React.createElement('option',{key:item.value,value:item.value},item.label))); } export function UploadFile(){return null;}",
    "next/link": "import React from 'react'; export default function Link({children,...props}) { return React.createElement('a',props,children); }",
    "@/components/ProductCard": "import React from 'react'; import { productHref } from '@/lib/productAdapter'; export default function Card({product}) { return React.createElement('a', {href:productHref(product),'data-product':product.id}, product.name); }",
  };
  const result = await build({entryPoints:[entry],bundle:true,write:false,platform:"node",format:"cjs",packages:"external",plugins:[{name:"new-arrivals-fixtures",setup(build){
    build.onResolve({filter:/^(?:@\/lib(?:\/(?:db|auth\/(?:admin|authProvider)|categoryHelper|productCatalog|productHelper|account\/stock-alerts))?|\.\/(?:db|categoryHelper|productCatalog)|@\/components\/(?:ProductCard|index)|\.\/(?:ProductCard|SearchDialog|ShoppingPanel)|\.\.\/(?:navbar\/notificationBar|ui\/tooltip)|@\/contextCurrencyContext|@\/src\/hepler\/store\/zustand|@\/components\/ImageWithSkeleton|\.\/ImageWithSkeleton|next\/(?:link|navigation|cache))$/},args=>({path:args.path==="./ProductCard"?"@/components/ProductCard":args.path==="./ImageWithSkeleton"?"@/components/ImageWithSkeleton":fixtures[args.path]?args.path:args.path.startsWith("./")?"@/lib/"+args.path.slice(2):args.path,namespace:"fixture"}));
    build.onLoad({filter:/.*/,namespace:"fixture"},args=>({contents:fixtures[args.path],loader:"js",resolveDir:process.cwd()}));
  }}]});
  const module={exports:{}};
  new Function("require","module","exports",result.outputFiles[0].text)(require,module,module.exports);
  return module.exports;
}
let writes=[];
function reset() {
  writes=[]; globalThis.newProductAdmin=true;
  globalThis.newProductCategories=[];globalThis.newProductCategoryLookups=[];globalThis.newProductRefreshes=[];
  globalThis.newProductSelectQueries=[];
  globalThis.newProductStored=undefined;globalThis.newProductHasVariants=true;
  globalThis.newProductDeleteFailure=undefined;
  const db={
    async transaction(callback){const saved=structuredClone(globalThis.newProductStored),variants=globalThis.newProductHasVariants,count=writes.length;try{return await callback(db);}catch(error){globalThis.newProductStored=saved;globalThis.newProductHasVariants=variants;writes.splice(count);throw error;}},
    select(){let table;const chain={from(value){table=getTableName(value);return chain;},where(predicate){globalThis.newProductSelectQueries.push({table,predicate});return chain;},for(){return chain;},limit(){return chain;},then(resolve,reject){return Promise.resolve(table==='products'?(globalThis.newProductStored===null?[]:[globalThis.newProductStored??{id}]):table==='categories'?globalThis.newProductCategories:globalThis.newProductHasVariants?[{id:variantId}]:[]).then(resolve,reject);}};return chain;},
    insert(table){return{values(value){writes.push({table:getTableName(table),value});return{returning:async()=>[{id:getTableName(table)==='products'?id:variantId}]};}};},
    update(table){return{set(value){writes.push({table:getTableName(table),value});return{where:async()=>{if(getTableName(table)==='products'&&globalThis.newProductStored)Object.assign(globalThis.newProductStored,value);return[];}};}};},
    delete(table){return{where:async(predicate)=>{const name=getTableName(table);writes.push({op:'delete',table:name,predicate});if(globalThis.newProductDeleteFailure===name)throw new Error('Database failure');if(name==='products')globalThis.newProductStored=null;if(name==='product_varient')globalThis.newProductHasVariants=false;return[];}};},
  };
  globalThis.newProductDb=db;
}
reset();
const schema=await load('db/productSchema.ts');
assert.equal(schema.product.isNew.name,'is_new');assert.equal(schema.product.isNew.default,true);assert.equal(schema.product.isNew.notNull,true);
const actions=await load('lib/productHelper.ts');
const {createProduct,updateProdcutInfoBySlug,getNewProducts,getProductByCategory}=actions;
await createProduct(draft);assert.equal(writes.find(row=>row.table==='products').value.isNew,true);
reset();await createProduct({...draft,isNew:false});assert.equal(writes.find(row=>row.table==='products').value.isNew,false);
for(const isNew of [false,true]){reset();await updateProdcutInfoBySlug({slug:draft.slug,productDetails:{...draft,isNew}});assert.equal(writes.find(row=>row.table==='products').value.isNew,isNew);}
reset();await updateProdcutInfoBySlug({slug:draft.slug,productDetails:draft});assert.equal(writes.find(row=>row.table==='products').value.isNew,undefined);
reset();await assert.rejects(()=>createProduct({...draft,isNew:'false'}));assert.equal(writes.length,0);
globalThis.newProductAdmin=false;await assert.rejects(()=>createProduct(draft),/Admin sign-in/);await assert.rejects(()=>updateProdcutInfoBySlug({slug:draft.slug,productDetails:draft}),/Admin sign-in/);
console.log('PASS schema default, explicit false, admin updates in both directions, omitted update preservation, validation and authorization');

const piece={...draft,id,isNew:true,variants:[{...draft.variants[0],id:variantId}]};
const unpricedPiece={...piece,id:'unpriced',slug:'sample-product',name:'sample product',variantId,bannerImage:'/silk.jpg',isArchived:false,pricingConfig:[]};
globalThis.newProductCatalog=[piece,unpricedPiece,{...piece,id:'archived',isArchived:true},{...piece,id:'no-variants',variants:[]}];
const cards=await getNewProducts();const predicate=dialect.sqlToQuery(globalThis.newProductFilter);
assert.match(predicate.sql,/"products"\."is_new" = \$1/);assert.match(predicate.sql,/"products"\."is_archived" = \$2/);assert.deepEqual(predicate.params,[true,false]);assert.equal(cards.length,2);assert.equal(cards[0].variantId,variantId);assert.equal(cards[1].id,'unpriced');
console.log('PASS new-arrival query follows saved flag and archive status, includes unpriced pieces, and excludes missing variants');

const carousel=await load('components/ProductCarousel.tsx');const page=await load('src/app/(user)/new-arrivals/page.tsx');
globalThis.newProductCards=Array.from({length:6},(_,index)=>({...cards[0],id:`piece-${index}`,variantId:`variant-${index}`}));
const homeHtml=renderToStaticMarkup(await carousel.default());const allHtml=renderToStaticMarkup(await page.default());
assert.equal((homeHtml.match(/data-product=/g)||[]).length,4);assert.match(homeHtml,/href="\/new-arrivals"/);assert.equal((allHtml.match(/data-product=/g)||[]).length,6);assert.match(allHtml,/href="\/product\/new-silk-piece\?variant=variant-0"/);
globalThis.newProductCards=[];assert.equal(await carousel.default(),null);assert.match(renderToStaticMarkup(await page.default()),/New pieces are on their way/);
console.log('PASS home preview, filtered full listing, variant links and empty states');
globalThis.newProductCards=[unpricedPiece];
assert.match(renderToStaticMarkup(await carousel.default()),/sample product/);
assert.match(renderToStaticMarkup(await page.default()),/sample product/);
const alias=await load('src/app/(user)/new-arivals/page.tsx');
assert.throws(()=>alias.default(),/REDIRECT:\/new-arrivals/);
console.log('PASS unpriced Sample Product appears in both home and full listing; misspelled new-arivals URL redirects');

const legacyCategory={id:'00000000-0000-4000-8000-000000000003',name:'New Arrivals',slug:'new-aravials',level:1};
const regularCategory={id:'00000000-0000-4000-8000-000000000004',name:'Sarees',slug:'sarees',level:1};
const {isNewArrivalCategory,categoryHref}=await load('lib/newArrivals.ts');
const categoryPage=await load('src/app/(user)/category/[categoryID]/page.tsx');
for(const slug of ['new-arrivals','new-arrival','new-aravials','new-arivals','new-arival']) {
  reset();
  assert.equal(isNewArrivalCategory({slug}),true);
  assert.equal(categoryHref({slug}),'/new-arrivals');
  await assert.rejects(()=>categoryPage.default({params:Promise.resolve({categoryID:slug})}),/REDIRECT:\/new-arrivals/);
  assert.equal(globalThis.newProductCategoryLookups.length,0,'legacy slugs must work without a categories table row');
}
reset();globalThis.newProductCategories=[legacyCategory,regularCategory];
await assert.rejects(()=>categoryPage.default({params:Promise.resolve({categoryID:legacyCategory.id})}),/REDIRECT:\/new-arrivals/);
assert.equal(categoryHref(regularCategory),'/category/sarees');
globalThis.newProductCatalog=[{...piece,categoryId1:regularCategory.id}];
const legacyCards=await getProductByCategory(legacyCategory.id);
assert.equal(legacyCards[0].categoryId1,regularCategory.id);
assert.deepEqual(dialect.sqlToQuery(globalThis.newProductFilter).params,[true]);
assert.match(dialect.sqlToQuery(globalThis.newProductFilter).sql,/"is_new"/);
await getProductByCategory(regularCategory.id);
assert.deepEqual(dialect.sqlToQuery(globalThis.newProductFilter).params,[regularCategory.id,regularCategory.id]);
assert.doesNotMatch(dialect.sqlToQuery(globalThis.newProductFilter).sql,/"is_new"/);
for(const isNew of [false,true]) {
  reset();globalThis.newProductCategories=[legacyCategory,regularCategory];
  await createProduct({...draft,isNew,categoryId1:legacyCategory.id,categoryId2:regularCategory.id});
  const saved=writes.find(row=>row.table==='products').value;
  assert.equal(saved.isNew,isNew);assert.equal(saved.categoryId1,null);
  // Category 2 does not accept a level 1 category, as before.
  assert.equal(saved.categoryId2,null);
}
console.log('PASS legacy slug/ID redirects, category-independent flag queries, regular category filtering and legacy assignment removal');

reset();globalThis.newProductCategories=[regularCategory];
await createProduct({...draft,isNew:false,categoryId1:regularCategory.id});
assert.equal(writes.find(row=>row.table==='products').value.categoryId1,regularCategory.id);
const categoryProducts=await load('lib/categoryProducts.ts');
reset();globalThis.newProductCategories=[legacyCategory];
assert.equal(await categoryProducts.saveCategoryProductOrder(legacyCategory.id,[id]),null);
assert.equal(writes.length,0);
reset();globalThis.newProductCategories=[regularCategory];
assert.equal((await categoryProducts.saveCategoryProductOrder(regularCategory.id,[id])).slug,'sarees');
assert.deepEqual(writes.find(row=>row.value).value,[{categoryId:regularCategory.id,productId:id,priority:1}]);
const categoryHelper=await load('lib/categoryHelper.ts');
for(const value of [regularCategory.slug,regularCategory.id]) {
  reset();globalThis.newProductCategories=[regularCategory];
  assert.equal((await categoryHelper.getCategoryBySlugOrId(value)).id,regularCategory.id);
  const query=dialect.sqlToQuery(globalThis.newProductSelectQueries[0].predicate);
  assert.deepEqual(query.params,value===regularCategory.slug?[value]:[value,value]);
  if(value===regularCategory.slug) assert.doesNotMatch(query.sql,/"id"/,'a slug must not be compared with a UUID column');
}
console.log('PASS normal category saves and ordering stay intact, legacy category ordering is blocked, and slug/UUID lookups use valid SQL');

const card=await load('components/ProductCard.tsx');
const unpricedCard=renderToStaticMarkup(React.createElement(card.default,{product:unpricedPiece}));
assert.match(unpricedCard,/Coming soon/);
assert.match(unpricedCard,/href="\/product\/sample-product\?variant=/);
for(const isNew of [false,true,undefined]) {
  const html=renderToStaticMarkup(React.createElement(card.default,{product:{...piece,isNew,categoryId1:legacyCategory.id}}));
  assert.equal(html.includes('>New</span>'),isNew===true);
}
console.log('PASS actual product-card New badge follows only the saved boolean');

globalThis.newProductActions=actions;
for(const entry of ['src/app/api/admin/products/create/route.ts','src/app/api/admin/products/route.ts','src/app/api/admin/products/update/route.ts']) {
  const api=await load(entry);
  for(const isNew of [false,true]) {
    reset();globalThis.newProductPrevious=piece;
    const response=await api.POST(new Request('http://localhost/api/admin/products',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...draft,isNew})}));
    assert.equal(response.status,200,await response.text());
    assert.equal(writes.find(row=>row.table==='products').value.isNew,isNew);
    for(const path of ['/','/new-arrivals','/admin']) assert.ok(globalThis.newProductRefreshes.some(args=>args[0]===path),`${entry} must refresh ${path}`);
  }
}
console.log('PASS both creation APIs and update API preserve true/false and refresh home, full listing and admin');

for(const isArchived of [false,true]) {
  reset();globalThis.newProductStored={...piece,isArchived};
  const deleted=await actions.deleteProductBySlug(piece.slug,true);
  assert.equal(deleted.id,id);assert.equal(globalThis.newProductStored,null);
  assert.deepEqual(writes.map(row=>[row.op,row.table]),[['delete','product_varient'],['delete','products']]);
  for(const row of writes)assert.deepEqual(dialect.sqlToQuery(row.predicate).params,[id]);
}
reset();await assert.rejects(()=>actions.deleteProductBySlug(piece.slug),/Confirm product deletion/);
assert.equal(globalThis.newProductSelectQueries.length,0);
reset();globalThis.newProductStored=null;
await assert.rejects(()=>actions.deleteProductBySlug(piece.slug,true),/Product not found/);assert.equal(writes.length,0);
reset();globalThis.newProductAdmin=false;
await assert.rejects(()=>actions.deleteProductBySlug(piece.slug,true),/Admin sign-in/);assert.equal(globalThis.newProductSelectQueries.length,0);
reset();globalThis.newProductStored={...piece};globalThis.newProductDeleteFailure='products';
await assert.rejects(()=>actions.deleteProductBySlug(piece.slug,true),/Database failure/);
assert.equal(globalThis.newProductStored.id,id);assert.equal(globalThis.newProductHasVariants,true);assert.equal(writes.length,0);
console.log('PASS confirmed deletion removes variants and product, rejects missing confirmation/authorization, and rolls back on failure');

const deletionApi=await load('src/app/api/admin/products/delete/route.ts');
const deletionRequest=body=>new Request('http://localhost/api/admin/products/delete',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
for(const body of [{slug:piece.slug},{slug:piece.slug,confirmed:false},{slug:piece.slug,confirmed:'true'},{slug:'',confirmed:true}]) {
  reset();assert.equal((await deletionApi.POST(deletionRequest(body))).status,400);assert.equal(globalThis.newProductSelectQueries.length,0);
}
reset();globalThis.newProductAdmin=false;
assert.equal((await deletionApi.POST(deletionRequest({slug:piece.slug,confirmed:true}))).status,403);assert.equal(globalThis.newProductSelectQueries.length,0);
reset();globalThis.newProductStored={...piece};
assert.equal((await deletionApi.POST(deletionRequest({slug:piece.slug,confirmed:true}))).status,200);
assert.equal(globalThis.newProductStored,null);
for(const path of ['/','/new-arrivals','/admin',`/product/${piece.slug}`])assert.ok(globalThis.newProductRefreshes.some(args=>args[0]===path));
reset();globalThis.newProductStored=null;
assert.equal((await deletionApi.POST(deletionRequest({slug:piece.slug,confirmed:true}))).status,404);
console.log('PASS delete API requires explicit boolean confirmation, rejects unauthorized requests, and refreshes listings only after deletion');

const dom=new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>',{url:'http://localhost/admin',pretendToBeVisual:true});
for(const key of ['window','document','HTMLElement','Element','HTMLButtonElement','HTMLInputElement','Event','MouseEvent','CustomEvent','Node','NodeFilter','MutationObserver','getComputedStyle']) globalThis[key]=key==='window'?dom.window:dom.window[key];
globalThis.IS_REACT_ACT_ENVIRONMENT=true;
const {createRoot}=await import('react-dom/client');
const editor=await load('src/app/admin/products/[slug]/productEdit.tsx');
const {act}=React;
const root=createRoot(document.getElementById('root'));
let submitted;
const originalFetch=globalThis.fetch;
globalThis.fetch=async(_url,options)=>{submitted=JSON.parse(options.body);return {ok:true,json:async()=>({success:true})};};
try {
  for(const initialFlag of [false,true]) {
    await act(async()=>{root.render(React.createElement(editor.default,{key:String(initialFlag),slug:draft.slug,productData:{...piece,isNew:initialFlag},categories:[legacyCategory,regularCategory]}));});
    assert.doesNotMatch(document.querySelector('select').innerHTML,/New Arrivals/);
    assert.match(document.querySelector('select').innerHTML,/Sarees/);
    const checkbox=[...document.querySelectorAll('label')].find(label=>label.textContent.includes('New arrival')).querySelector('input');
    assert.equal(checkbox.checked,initialFlag);
    await act(async()=>{checkbox.click();});
    assert.equal(checkbox.checked,!initialFlag);
    await act(async()=>{document.querySelector('form').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));});
    assert.equal(submitted.isNew,!initialFlag);
  }
  for(const archived of [false,true]) {
    const requests=[];
    globalThis.fetch=async(url,options)=>{requests.push({url,body:JSON.parse(options.body)});return{ok:true,json:async()=>({success:true})};};
    await act(async()=>root.render(React.createElement(editor.default,{key:`delete-${archived}`,slug:piece.slug,productData:{...piece,isArchived:archived},categories:[]})));
    assert.doesNotMatch(document.body.textContent,/Archive product|Unarchive product/);
    const button=[...document.querySelectorAll('button')].find(item=>item.textContent==='Delete product');
    await act(async()=>button.click());
    let dialog=document.querySelector('[role="alertdialog"]');
    assert.ok(dialog);assert.match(dialog.textContent,/cannot be undone/);assert.equal(requests.length,0);
    await act(async()=>[...dialog.querySelectorAll('button')].find(item=>item.textContent==='Cancel').click());
    assert.equal(document.querySelector('[role="alertdialog"]'),null);assert.equal(requests.length,0);
    await act(async()=>button.click());
    dialog=document.querySelector('[role="alertdialog"]');
    await act(async()=>[...dialog.querySelectorAll('button')].find(item=>item.textContent==='Yes, delete product').click());
    assert.deepEqual(requests,[{url:'/api/admin/products/delete',body:{slug:piece.slug,confirmed:true}}]);
    assert.equal(document.querySelector('[role="alertdialog"]'),null);
  }
  globalThis.fetch=async()=>({ok:false,json:async()=>({success:false,msg:'Could not delete product.'})});
  await act(async()=>root.render(React.createElement(editor.default,{key:'delete-error',slug:piece.slug,productData:piece,categories:[]})));
  await act(async()=>[...document.querySelectorAll('button')].find(item=>item.textContent==='Delete product').click());
  await act(async()=>[...document.querySelector('[role="alertdialog"]').querySelectorAll('button')].find(item=>item.textContent==='Yes, delete product').click());
  assert.match(document.querySelector('[role="alertdialog"] [role="alert"]').textContent,/Could not delete/);
  assert.equal(document.querySelector('fieldset').disabled,false);
  await act(async()=>[...document.querySelector('[role="alertdialog"]').querySelectorAll('button')].find(item=>item.textContent==='Cancel').click());
  const navbar=await load('components/userNavbar/NavBar.tsx');
  await act(async()=>root.render(React.createElement(navbar.default)));
  await act(async()=>document.querySelector('[aria-label="Toggle menu"]').click());
  const arrivalLink=[...document.querySelectorAll('a')].find(link=>link.textContent==='New Arrivals');
  assert.equal(arrivalLink.getAttribute('href'),'/new-arrivals');
} finally {
  await act(async()=>root.unmount());dom.window.close();globalThis.fetch=originalFetch;
}
console.log('PASS real admin form loads, toggles and submits both flag states without legacy category choices');
console.log('PASS real deletion dialog, cancellation without requests, confirmed delete payload, active/archived products and recoverable errors');
console.log('PASS storefront menu links directly to New Arrivals without any dynamic categories');
console.log('All new-arrival checks passed. No database or payment services were accessed.');
