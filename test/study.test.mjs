import {test} from 'node:test'
import assert from 'node:assert/strict'
import {localDay,roundIds,suggest} from '../src/study.ts'
const ids=['a','b','c','d']
test('daily records change at local midnight',()=>assert.notEqual(localDay(new Date(2026,3,8,23,59)),localDay(new Date(2026,3,9,0,0))))
test('continue an unfinished lesson, then skip reviewed ones',()=>{
assert.equal(suggest(ids,['a'],'c'),'c')
assert.equal(suggest(ids,['a','c'],'c'),'d')
assert.equal(suggest(ids,['a','c','d'],'d'),'b')
assert.equal(suggest(ids,ids,'d'),undefined)
})
test('short rounds prioritize mistakes without duplicates and wrap',()=>{
assert.deepEqual(roundIds(ids,['c','d','c'],3),['c','d','a'])
assert.deepEqual(roundIds(ids,[],3),['d','a','b'])
})
