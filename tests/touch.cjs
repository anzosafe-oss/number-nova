const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const handlers = {};
vm.runInNewContext(fs.readFileSync('dist/touch.js', 'utf8'), {
  document: { addEventListener(type, fn, options) { handlers[type] = { fn, options }; } }
});
assert.equal(handlers.touchend.options.passive, false);
let clicks = 0, shots = 0;
const control = { disabled: false, click() { clicks++; } };
const button = { closest: s => s.includes('button') ? control : null };
const canvas = { closest: () => null };
const input = { closest: s => s.includes('input') ? {} : null };
function event(target, timeStamp, touches, changedTouches = []) {
  return {target, timeStamp, touches, changedTouches, cancelable:true, prevented:false, preventDefault(){this.prevented=true;}};
}
function tap(target, time, x=20) {
  const point = {clientX:x,clientY:20};
  handlers.touchstart.fn(event(target,time,[point]));
  if (target === canvas) shots++; // Existing pointerdown action is independent.
  const end = event(target,time+40,[],[point]);
  handlers.touchend.fn(end);
  return end;
}
assert.ok(tap(canvas,100).prevented);
assert.ok(tap(canvas,220).prevented);
assert.equal(shots,2,'rapid board taps remain immediate');
assert.ok(tap(button,500).prevented);
assert.ok(tap(button,620).prevented);
assert.equal(clicks,2,'one control click per tap, including rapid repeated taps');
control.disabled = true;
tap(button,800); assert.equal(clicks,2);
assert.equal(tap(input,1000).prevented,false,'editable controls keep native focus');
const point={clientX:20,clientY:20};
handlers.touchstart.fn(event(button,1200,[point]));
handlers.touchmove.fn(event(button,1250,[{clientX:20,clientY:50}]));
const end=event(button,1300,[],[point]);handlers.touchend.fn(end);
assert.equal(end.prevented,false,'dialog swipe is not canceled');
handlers.touchstart.fn(event(canvas,1400,[point,point]));
const multi=event(canvas,1450,[],[point,point]);handlers.touchend.fn(multi);
assert.equal(multi.prevented,false);
const double=event(canvas,1600,[]);handlers.dblclick.fn(double);assert.ok(double.prevented);
const {version} = JSON.parse(fs.readFileSync('dist/version.json', 'utf8'));
assert.ok(fs.readFileSync('dist/index.html', 'utf8').includes(`src="touch.js?v=${version}"`));
console.log('Passed: native tap cancellation, rapid board taps, one control activation per tap, disabled controls, editable fields, scrolling and multitouch.');
