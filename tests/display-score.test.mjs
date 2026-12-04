import {test} from 'node:test';
import assert from 'node:assert/strict';
import {displayScore} from '../src/utils/displayScore.mjs';

test('perfect scores have one consistent label at every display precision',()=>{
  for(const value of ['10','10.0','10.00','10.000','10,00',' 10.00 '])assert.equal(displayScore(value),'10');
  assert.equal(displayScore((10).toFixed(2)),'10');
});

test('other scores, missing values and calculation precision stay unchanged',()=>{
  for(const value of ['9.03','9.00','9.9','0.00','10.01','—',null,undefined,0,9.03,10])assert.equal(displayScore(value),value);
  const raw=9.999;assert.equal(displayScore(raw.toFixed(2)),'10');assert.equal(raw,9.999);
});
