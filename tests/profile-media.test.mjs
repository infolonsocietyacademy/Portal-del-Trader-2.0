import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {validateImageFile,cropRectangle,MAX_FILE_BYTES} from '../design-proposals/profile-media.mjs';
test('profile images reject unsupported files and excessive input size',()=>{
 for(const file of [{type:'image/svg+xml',size:200},{type:'text/html',size:200},{type:'image/png',size:0},{type:'image/jpeg',size:MAX_FILE_BYTES+1}])assert.throws(()=>validateImageFile(file));
 for(const type of ['image/jpeg','image/png','image/webp'])assert.doesNotThrow(()=>validateImageFile({type,size:1200}));
});
test('avatar and cover crops preserve image proportions and remain within source bounds',()=>{
 for(const [w,h,tw,th] of [[1200,800,512,512],[800,1200,1600,560],[1600,560,1600,560],[50,100,512,512]]){
  const {sx,sy,sw,sh}=cropRectangle(w,h,tw,th);assert.ok(sx>=0&&sy>=0);assert.ok(sx+sw<=w+1e-8);assert.ok(sy+sh<=h+1e-8);assert.ok(Math.abs(sw/sh-tw/th)<1e-8);assert.ok(Math.abs(sx-(w-sw)/2)<1e-8);
 }
 assert.throws(()=>cropRectangle(0,100,512,512));
});
test('saved theme applies before modules start and private browsing falls back safely',async()=>{
 const code=await readFile('design-proposals/theme-init.js','utf8');
 for(const [saved,expected] of [['dark','dark'],['light','light'],['invalid','light']]){const element={dataset:{},style:{}};vm.runInNewContext(code,{localStorage:{getItem:()=>saved},document:{documentElement:element}});assert.equal(element.dataset.theme,expected);assert.equal(element.style.colorScheme,expected);}
 const element={dataset:{},style:{}};vm.runInNewContext(code,{localStorage:{getItem(){throw Error('blocked');}},document:{documentElement:element}});assert.equal(element.dataset.theme,'light');
});
