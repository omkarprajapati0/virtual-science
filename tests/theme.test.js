import test from 'node:test';
import assert from 'node:assert/strict';
import {readTheme,saveTheme,resolveTheme,THEME_KEY} from '../src/lib/theme.js';
test('theme follows system by default and an explicit choice wins',()=>{
 assert.equal(resolveTheme(null,true),'dark');assert.equal(resolveTheme(null,false),'light');
 assert.equal(resolveTheme('light',true),'light');assert.equal(resolveTheme('dark',false),'dark');
 assert.equal(resolveTheme('invalid',true),'dark');
});
test('theme persists and invalid or blocked storage is safe',()=>{
 const values=new Map();const storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 assert.equal(readTheme(storage),null);assert.equal(saveTheme(storage,'dark'),true);assert.equal(readTheme(storage),'dark');
 assert.equal(saveTheme(storage,'light'),true);assert.equal(readTheme(storage),'light');
 assert.equal(saveTheme(storage,'invalid'),false);assert.equal(values.get(THEME_KEY),'light');
 values.set(THEME_KEY,'invalid');assert.equal(readTheme(storage),null);
 const blocked={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}};
 assert.equal(readTheme(blocked),null);assert.equal(saveTheme(blocked,'dark'),false);
});
