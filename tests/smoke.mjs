import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root=process.cwd();
const exists=(p)=>fs.existsSync(path.join(root,p));
const read=(p)=>fs.readFileSync(path.join(root,p),"utf8");

for(const p of [
  "site/index.html",
  "site/assets/experience-mode.js",
  "site/assets/experience-mode.css",
  "site/pilot-planner/index.html",
  "site/assets/pilot-planner.css",
  "site/assets/pilot-planner.js",
  "site/showcase/index.html",
  "site/kiosk/index.html",
  "site/assets/kiosk-mode.js",
  "site/assets/signature-motion.css",
  "site/assets/signature-motion.js",
  "site/assets/landing-editorial.css",
  "site/assets/landing-editorial.js",
  "site/assets/vendora-editorial-boutique.webp",
  "site/retailer-cloud/index.html",
  "site/retailer-console/index.html",
  "site/retailer-cloud/index.html",
  "site/assets/retailer-cloud.js",
  "site/assets/atelier-experience.css",
  "site/assets/workspace-switcher.css",
  "site/assets/workspace-switcher.js",
  "site/assets/brand-system.css",
  "site/assets/prism-palette.css",
  "site/assets/scroll-experience.css",
  "site/assets/scroll-experience.js",
  "site/assets/shopper-studio.js",
  "site/assets/vendora-data.js",
  "supabase/functions/vendora-api/index.ts",
  "supabase/migrations/20261228130500_atomic_workspace_bootstrap_and_drop_duplicate_inventory_index.sql",
  "supabase/migrations/20261228131800_add_tenant_fk_supporting_indexes.sql",
  "supabase/migrations/20261228131500_allow_branch_scoped_variant_rows_in_atomic_catalog_import.sql",
  "supabase/tests/vendora_cloud_workflow.sql"
]){
  assert.ok(exists(p),`Required VENDORA file is missing: ${p}`);
}

const cloud=read("site/assets/retailer-cloud.js");
const shopper=read("site/assets/shopper-studio.js");
const api=read("supabase/functions/vendora-api/index.ts");
const workflowTest=read("supabase/tests/vendora_cloud_workflow.sql");
const kiosk=read("site/kiosk/index.html");
const consolePage=read("site/retailer-console/index.html");
const cloudPage=read("site/retailer-cloud/index.html");
const associatePage=read("site/associate/index.html");
const kioskScript=read("site/assets/kiosk-mode.js");
const kioskCss=read("site/assets/kiosk-redesign.css");
const demoData=read("site/assets/vendora-data.js");
const homepage=read("site/index.html");
const showcase=read("site/showcase/index.html");
const pilotPlanner=read("site/pilot-planner/index.html");
const pilotPlannerJs=read("site/assets/pilot-planner.js");
const pilotPlannerCss=read("site/assets/pilot-planner.css");
const motion=read("site/assets/signature-motion.js");
const experienceMode=read("site/assets/experience-mode.js");
const experienceModeCss=read("site/assets/experience-mode.css");
const motionCss=read("site/assets/signature-motion.css");
const multiBranchMigration=read("supabase/migrations/20261228131500_allow_branch_scoped_variant_rows_in_atomic_catalog_import.sql");

assert.match(cloud,/Duplicate SKU and branch combination/);
assert.match(cloud,/requestBytes>1_400_000/);
assert.match(cloud,/The CSV contains an unclosed quoted value/);
assert.match(cloud,/Enter both the first branch name and branch code/);
assert.match(shopper,/cloudDataTruncated/);
assert.match(shopper,/x.sku===p.sku&&x.branch===p.branch/);
assert.match(api,/new TextEncoder\(\)\.encode\(rawBody\)\.byteLength/);
assert.match(api,/db\.rpc\("vendora_create_tenant"/);
assert.match(api,/async function fetchPaged/);
assert.match(api,/VENDORA could not complete this request/);
assert.match(multiBranchMigration,/Duplicate SKU and branch in import batch/);
assert.match(multiBranchMigration,/conflicting product or variant details/);
assert.match(workflowTest,/VENDORA cloud workflow regression test/i);
assert.match(workflowTest,/ROLLBACK;/);
assert.match(workflowTest,/shopper eligibility/i);
assert.match(kiosk,/Touch-first shopper kiosk/);
assert.match(demoData,/vendora\.kiosk\.showcase\.v1/);
assert.match(kioskScript,/240000/);
assert.match(kioskScript,/data-kiosk-preset/);
assert.match(kiosk,/vendora-api-url/);
assert.match(kioskScript,/configureRetailerKiosk/);
assert.match(kioskScript,/VENDORA SAMPLE CATALOGUE/);
assert.match(kioskCss,/cloud-store-fields/);
assert.match(cloud,/branch-kiosk-links/);
assert.match(cloud,/renderBranchKioskLinks/);
assert.match(cloud,/renderLaunchReadiness/);
assert.match(cloud,/renderInventoryTable/);
assert.match(cloud,/positiveWithVerifiedPath/);
assert.match(cloud,/renderLaunchReadiness\(\)/);
assert.match(homepage,/signature-motion\.css/);
assert.match(homepage,/signature-motion\.js/);
assert.match(homepage,/landing-editorial\.css/);
assert.doesNotMatch(homepage,/landing-editorial\.js/);
assert.match(homepage,/Find the piece/);
assert.ok(homepage.includes("data-experience-mode-toggle"));
assert.ok(showcase.includes("data-experience-mode-toggle"));
assert.ok(experienceMode.includes("navigator.hardwareConcurrency"));
assert.ok(experienceMode.includes("navigator.deviceMemory"));
assert.ok(experienceMode.includes("connection?.saveData"));
assert.ok(experienceMode.includes("vendora:experience-mode-change"));
assert.ok(experienceModeCss.includes("vendora-lightweight"));
const deferredMotionTags=homepage.split('<script type="application/x-vendora-enhanced').slice(1).map(part=>part.split("</script>")[0]);
assert.equal(deferredMotionTags.length,9,"High-cost homepage scripts should be inert until Immersive mode.");
assert.ok(deferredMotionTags.every(tag=>tag.includes("data-src=")&&!tag.includes(" src=")),"Deferred enhancements must not trigger eager script downloads.");
assert.ok(experienceMode.includes("loadEnhancedScripts"));
assert.ok(experienceMode.includes("data-vendora-enhanced-script"));
assert.ok(experienceMode.includes('effective!=="immersive"'));
assert.ok(experienceMode.includes("script.async=false"));
assert.ok(experienceModeCss.includes(".v28-motion-toggle"));
assert.ok(!read("site/assets/vendora-world.js").startsWith("import * as THREE"));
assert.ok(read("site/assets/vendora-world.js").includes("import(threeUrl)"));
assert.ok(read("site/assets/vendora-world.js").includes("IntersectionObserver"));
assert.ok(homepage.includes("/pilot-planner/"),"Homepage should link to the first-store pilot planner.");
assert.ok(showcase.includes("/pilot-planner/"),"Showcase should link to the first-store pilot planner.");
assert.ok(showcase.includes("Choose Auto, Lightweight or Immersive rendering"));
assert.ok(pilotPlanner.includes("data-pp-workstreams"));
assert.ok(pilotPlanner.includes("data-pp-measures"));
assert.ok(pilotPlanner.includes("Your selections stay in this page"));
assert.ok(pilotPlannerJs.includes("function render"));
assert.ok(pilotPlannerJs.includes("navigator.clipboard"));
assert.ok(pilotPlannerJs.includes("not saved or sent to VENDORA"));
assert.ok(pilotPlannerCss.includes("prefers-reduced-motion"));
assert.ok(read("site/sitemap.xml").includes("/pilot-planner/"));
assert.ok(homepage.includes("/assets/atelier-experience.css"));
assert.ok(homepage.includes("Platform tour"));
const publicNavStart=homepage.indexOf('<nav class="nav-links"');
const publicNavEnd=homepage.indexOf("</nav>",publicNavStart);
const publicNavigation=homepage.slice(publicNavStart,publicNavEnd+6);
assert.ok(publicNavigation.includes('href="/showcase/"'),"Homepage should use one platform-tour entry point.");
assert.ok(!["/associate/","/retailer-console/","/retailer-cloud/","/kiosk/"].some((route)=>publicNavigation.includes(route)),"Operational tools should not be scattered through public navigation.");
assert.ok(showcase.includes("/assets/atelier-experience.css"));
for(const page of [consolePage,associatePage,cloudPage]){
  assert.ok(page.includes("workspace-menu"));
  assert.ok(page.includes("/assets/workspace-switcher.css"));
  assert.ok(page.includes("/assets/workspace-switcher.js"));
}

for(const p of [
  "site/showcase/index.html","site/early-access/index.html","site/investors/index.html",
  "site/privacy/index.html","site/kiosk/index.html","site/retailer-console/index.html",
  "site/retailer-cloud/index.html","site/associate/index.html","site/404.html",
  "site/classic/index.html","site/editorial/index.html","site/early-access/classic/index.html",
  "site/retailer-console/classic/index.html"
]){
  assert.ok(read(p).includes("/assets/brand-system.css"),`Shared brand system missing from ${p}`);
}
for(const p of ["site/early-access/index.html","site/showcase/index.html"]){
  assert.ok(read(p).includes("brand-mobile-menu"),`Responsive page menu missing from ${p}`);
}
assert.match(read("site/assets/site.js"),/\.desktop-nav/);
assert.match(homepage,/hero-art-main/);
assert.match(showcase,/signature-motion\.css/);
assert.match(showcase,/signature-motion\.js/);
assert.match(motion,/IntersectionObserver/);
const landingCss=read("site/assets/landing-editorial.css");
const landingJs=read("site/assets/landing-editorial.js");
assert.match(landingCss,/hero-editorial/);
assert.match(landingCss,/prefers-reduced-motion/);
assert.match(landingJs,/aria-expanded/);
const choreographyCss=read("site/assets/motion-choreography.css");
const choreographyJs=read("site/assets/motion-choreography.js");
assert.match(choreographyCss,/transform-journey-svg/);
assert.match(choreographyCss,/prefers-reduced-motion/);
assert.match(read("site/assets/scroll-experience.js"),/IntersectionObserver/);
assert.match(choreographyJs,/getTotalLength/);
assert.match(choreographyJs,/pointermove/);
assert.match(motion,/hero-signal-card/);
assert.match(motionCss,/prefers-reduced-motion/);
assert.match(homepage,/data-journey-transform/);
assert.match(homepage,/Pastel embroidered kurta/);
assert.ok(homepage.includes("vendora-editorial-boutique.webp"));
assert.ok(showcase.includes("vendora-editorial-boutique.webp"));
assert.ok(kiosk.includes("signature-motion.css"));
assert.ok(kiosk.includes("signature-motion.js"));
assert.ok(consolePage.includes("signature-motion.css"));
assert.ok(consolePage.includes("signature-motion.js"));
assert.ok(cloudPage.includes("signature-motion.css"));
assert.ok(cloudPage.includes("signature-motion.js"));
assert.match(motion,/retailer-console/);
assert.match(motion,/retailer-cloud/);
assert.match(motion,/data-transform-state/);
assert.match(motionCss,/journey-transform/);


const investorPage=read("site/investors/index.html");
assert.match(investorPage,/canonical" href="https:\/\/vendora-retailer-site\.onrender\.com\/investors\//);
assert.match(investorPage,/india-market-title/);
assert.match(investorPage,/₹9\.3 lakh cr/);
assert.match(investorPage,/83%/);
assert.match(investorPage,/TAM \/ SAM \/ SOM/);
assert.match(investorPage,/not a market forecast/);
assert.match(investorPage,/href="\/showcase\/">Explore the platform tour/);
assert.match(read("site/assets/optimizations.css"),/Final India TAM and problem-map section/);
assert.ok(exists("docs/VENDORA-INDIA-TAM-AND-PRODUCT-THESIS.md"));
assert.ok(exists("docs/VENDORA-FREEZE-AND-REOPEN.md"));
const premiumPages=[
  "site/index.html","site/showcase/index.html","site/investors/index.html","site/early-access/index.html",
  "site/privacy/index.html","site/associate/index.html","site/kiosk/index.html","site/retailer-cloud/index.html",
  "site/retailer-console/index.html"
];
for(const p of premiumPages){
  const html=read(p);
  assert.match(html,/prism-palette\.css\?v=20261230-quiet-03/, `Quiet Luxury stylesheet version missing from ${p}`);
  assert.match(html,/immersion-2026\.css/, `Motion compatibility stylesheet missing from ${p}`);
}
const premiumCss=read("site/assets/prism-palette.css");
const world=read("site/assets/vendora-world.js");
assert.match(premiumCss,/--premium-paper:#f3f0e9/);
assert.match(premiumCss,/--premium-accent:#604840/);
assert.ok(premiumCss.includes("body.brand-associate{--as-lime:var(--premium-accent)}"));
assert.ok(premiumCss.includes("body.brand-kiosk,body.kiosk-mode"));
assert.ok(premiumCss.includes("body.brand-page .site-header"));
assert.doesNotMatch(premiumCss,/#d9ee8d|#d8f36a/);
assert.doesNotMatch(world,/#ffafa5|#14c8eb|#c8aff0|0x683b37/);
assert.match(world,/makeTag\(\x27ENTRY\x27,\x27START \/ FLOOR 01\x27,\x27#c5b6a3\x27\)/);
assert.match(premiumCss,/prefers-reduced-motion/);
assert.match(premiumCss,/\.value-grid\.system-grid/);
assert.match(premiumCss,/\.transform-map-grid/);
assert.match(premiumCss,/@media\(max-width:430px\)/);

const scrollCss=read("site/assets/scroll-experience.css");
const scrollJs=read("site/assets/scroll-experience.js");
assert.match(scrollCss,/se-chapter-rail/);
assert.match(scrollCss,/prefers-reduced-motion/);
assert.match(scrollJs,/IntersectionObserver/);
assert.match(scrollJs,/vendora:motion-toggle/);
assert.match(scrollJs,/scrollIntoView/);

assert.match(scrollJs,/curatedChapterSelectors/);
assert.match(scrollJs,/THE STORE GRAPH/);
assert.match(scrollJs,/INDIA MARKET/);
assert.match(scrollJs,/THE FIVE-MINUTE TOUR/);
assert.match(scrollJs,/ArrowDown/);
assert.match(scrollJs,/ArrowUp/);
assert.match(scrollJs,/p\*100/);
assert.match(scrollCss,/width:var\(--se-line-progress,0%\)/);
assert.match(scrollCss,/body\.se-motion-paused \.se-reveal\{opacity:1!important/);
for(const p of premiumPages){assert.ok(read(p).includes("/assets/scroll-experience.css?v=20261230-scroll1"),`Scroll experience stylesheet missing from ${p}`);assert.ok(read(p).includes("/assets/scroll-experience.js?v=20261230-scroll1"),`Scroll experience script missing from ${p}`);}

const storeWorldPage=read("site/store-world/index.html");
assert.ok(storeWorldPage.includes("data-experience-mode-toggle"));
const storeWorldCss=read("site/assets/store-world.css");
const storeWorldJs=read("site/assets/store-world.js");
assert.ok(storeWorldJs.includes("function watchSceneUntilVisible"));
assert.ok(storeWorldJs.includes("Lightweight mode is active"));
assert.ok(homepage.includes('href="/store-world/">Store World'));
assert.ok(homepage.includes('href="/store-world/">Walk through the Store World'));
assert.ok(showcase.includes("Enter the Store World"));
assert.ok(showcase.includes("readiness ledger"));
assert.ok(storeWorldPage.includes('canonical" href="https://vendora-retailer-site.onrender.com/store-world/'));
assert.ok(storeWorldPage.includes("data-scene-host"));
assert.ok(storeWorldPage.includes("data-floor-map"));
assert.ok(storeWorldPage.includes("data-product-search"));
assert.ok(storeWorldPage.includes("data-branch-select"));
assert.ok(storeWorldPage.includes("data-camera-view"));
assert.ok(storeWorldPage.includes("data-category-filter"));
assert.ok(storeWorldPage.includes("data-branch-comparison"));
assert.ok(storeWorldPage.includes("data-lineage-track"));
assert.ok(storeWorldPage.includes("data-ledger-rows"));
assert.ok(storeWorldPage.includes("data-ledger-search"));
assert.ok(storeWorldPage.includes("data-ledger-state-filter"));
assert.ok(storeWorldPage.includes("data-ledger-branch-filter"));
assert.ok(storeWorldPage.includes("SYNTHETIC DATA"));
assert.ok(storeWorldPage.includes("NOT PHYSICALLY VERIFIED HERE"));
assert.ok(storeWorldPage.includes("SIMULATED"));
assert.ok(storeWorldJs.includes("function initThree"));
assert.ok(storeWorldJs.includes("function renderBranchComparison"));
assert.ok(storeWorldJs.includes("function renderLineage"));
assert.ok(storeWorldJs.includes("function classifyReadiness"));
assert.ok(storeWorldJs.includes("function renderReadinessLedger"));
assert.ok(storeWorldJs.includes("Associate-check candidate"));
assert.ok(storeWorldJs.includes("four-hour candidate window"));
assert.ok(storeWorldJs.includes("setCameraView"));
assert.ok(storeWorldJs.includes("setProductTone"));
assert.ok(storeWorldJs.includes("state.cameraView"));
assert.ok(storeWorldJs.includes("prefers-reduced-motion"));
assert.ok(storeWorldJs.includes("IntersectionObserver"));
assert.ok(storeWorldJs.includes("Found at mapped rack (simulated)"));
assert.ok(storeWorldJs.includes("No quantity supplied"));
assert.ok(storeWorldJs.includes("No map entry"));
assert.ok(storeWorldJs.includes("https://cdn.jsdelivr.net/npm/three@0.188.0/build/three.module.js"));
assert.ok(storeWorldJs.includes('$("[data-product-search]")'));
assert.ok(storeWorldJs.includes('$("[data-branch-select]")'));
assert.ok(storeWorldJs.includes('$("[data-floor-map]")'));
assert.ok(storeWorldCss.includes("sw-scene-host"));
assert.ok(storeWorldCss.includes("sw-camera-presets"));
assert.ok(storeWorldCss.includes("sw-branch-comparison"));
assert.ok(storeWorldCss.includes("sw-lineage-track"));
assert.ok(storeWorldCss.includes("sw-ledger-table"));
assert.ok(storeWorldCss.includes("sw-ledger-stats"));
assert.ok(storeWorldCss.includes("sw-map-zone:focus"));
assert.ok(storeWorldCss.includes("prefers-reduced-motion"));
assert.ok(storeWorldJs.includes("The interactive floor map and product journey remain available"));


const earlyAccessPage=read("site/early-access/index.html");
assert.ok(experienceMode.includes('const reducedMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches===true;'));
assert.ok(experienceMode.includes('effective=reducedMotion?"lightweight"'));
assert.ok(experienceMode.includes("const refresh=()=>apply(true);"));
assert.ok(experienceModeCss.includes("body.vendora-lightweight .reveal"));
for(const [name,page] of [["Showcase",showcase],["Retailer enquiry",earlyAccessPage],["Company thesis",investorPage]]){
  assert.ok(page.includes('data-experience-mode-toggle'),name+" should expose the shared experience-mode control.");
  assert.ok(page.includes("experience-mode.css?v=20270101-mode3"),name+" should use the current mode stylesheet.");
  const descriptors=page.match(/<script type="application[^"]*x-vendora-enhanced[^>]*>/g)||[];
  assert.equal(descriptors.length,5,name+" should keep optional motion dependencies inert until Immersive mode.");
  assert.ok(descriptors.every(tag=>tag.includes("data-src=")&&!tag.includes(" src=")),name+" must not eagerly request optional motion dependencies.");
  assert.ok(!page.includes('<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.15.1/gsap.min.js"'),name+" must not eagerly download GSAP.");
}
assert.ok(earlyAccessPage.includes('href="/assets/experience-mode.css?v=20270101-mode3"'));
assert.ok(investorPage.includes('href="/assets/experience-mode.css?v=20270101-mode3"'));

assert.ok(!showcase.includes("\\n<article class=\"route\""),"Showcase must not contain a visible escaped newline between route cards.");
console.log("VENDORA smoke checks passed.");
