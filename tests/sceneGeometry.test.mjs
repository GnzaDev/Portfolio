import test from 'node:test';
import assert from 'node:assert/strict';
import { menuOriginCircle, sectionScrollTop, scrollNavigationChange } from '../src/lib/sceneGeometry.ts';

test('the menu grows from the actual 48px trigger, including on mobile', () => {
  assert.equal(menuOriginCircle({ top: 24, left: 318, right: 366, bottom: 72, width: 48, height: 48 }, 390, 844, 0), 'circle(0px at 342px 48px)');
  assert.equal(menuOriginCircle({ top: 24, left: 318, right: 366, bottom: 72, width: 48, height: 48 }, 390, 844, 1), `circle(${Math.hypot(342, 796)}px at 342px 48px)`);
});

test('a reveal-stage contact link lands on the fully revealed footer', () => {
  assert.equal(sectionScrollTop({ top: 8000, bottom: 10000 }, 500, 1000, true), 9500);
  assert.equal(sectionScrollTop({ top: 8000, bottom: 10000 }, 500, 1000), 8500);
});

test('quick navigation stays tucked away on the hero and while moving down', () => {
  assert.equal(scrollNavigationChange(500, 480, 800), false);
  assert.equal(scrollNavigationChange(900, 940, 800), false);
  assert.equal(scrollNavigationChange(940, 900, 800), true);
});

test('small scroll movements do not flicker the quick navigation', () => {
  assert.equal(scrollNavigationChange(900, 895, 800), null);
  assert.equal(scrollNavigationChange(900, 905, 800), null);
});

test('navigation remains valid at the page start and on short screens', () => {
  assert.equal(sectionScrollTop({ top: -20, bottom: 100 }, 0, 844), 0);
  assert.equal(sectionScrollTop({ top: 200, bottom: 800 }, 0, 600, true), 200);
});
