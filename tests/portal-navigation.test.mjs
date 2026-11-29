import test from 'node:test';
import assert from 'node:assert/strict';
import {PORTAL_SECTIONS,ADMIN_SECTIONS,PAGE_INFO,canonicalRoute,ACCOUNT_ROUTES} from '../design-proposals/portal-navigation.mjs';
import {readFile} from 'node:fs/promises';
test('every section has one route and name across the trader and administration menus',()=>{
 const entries=[...PORTAL_SECTIONS,...ADMIN_SECTIONS].flatMap(s=>s.pages),routes=entries.map(p=>p[0]),names=entries.map(p=>p[1]);assert.equal(new Set(routes).size,routes.length);assert.equal(new Set(names).size,names.length);assert.equal(Object.keys(PAGE_INFO).length,routes.length);assert.equal(PAGE_INFO.perfil.admin,false);assert.equal(PAGE_INFO.facturacion.admin,true);assert.ok(!routes.includes('cuenta'));assert.ok(!routes.includes('herramientas'));assert.ok(!routes.includes('resultados'));
});
test('old bookmarks lead to the canonical page and unknown hashes cannot select inherited object keys',()=>{
 for(const [from,to] of [['cuenta','perfil'],['resultados','inicio'],['herramientas','inicio'],['calendario','calendario'],['metas','metas']])assert.equal(canonicalRoute('#'+from),to);
 for(const key of ['','missing','__proto__','constructor','toString','portal-content'])assert.equal(canonicalRoute('#'+key),'inicio');
 assert.ok(ACCOUNT_ROUTES.has('calendario'));assert.ok(!ACCOUNT_ROUTES.has('perfil'));assert.ok(!ACCOUNT_ROUTES.has('facturacion'));
});
test('the new shell has one navigation mount and the calendar lives outside the summary',async()=>{
 const html=await readFile('design-proposals/index.html','utf8');assert.equal((html.match(/class="app-navigation"/g)||[]).length,1);const shell=html.slice(html.indexOf('<div class="portal-app"'));assert.equal((shell.match(/assets\/logo.png/g)||[]).length,1);assert.doesNotMatch(html,/desktop-nav|mobile-nav|site-footer|home-shortcuts|view-cuenta|view-resultados/);const home=html.slice(html.indexOf('id="view-inicio"'),html.indexOf('id="view-calendario"'));assert.doesNotMatch(home,/id="trader-calendar"/);assert.match(html,/id="view-calendario" data-view="calendario"/);
});
