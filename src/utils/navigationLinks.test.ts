import test from 'node:test';
import assert from 'node:assert/strict';
import { isNavRouteActive, MOBILE_NAV_LINKS } from './navigationLinks';

test('MOBILE_NAV_LINKS covers essential ShineCraft routes cleanly without duplicates', () => {
  const routes = MOBILE_NAV_LINKS.map((item) => item.to);
  assert.equal(new Set(routes).size, routes.length);
  assert.ok(routes.includes('/'));
  assert.ok(routes.includes('/services'));
  assert.ok(routes.includes('/locations'));
  assert.ok(routes.includes('/contact'));
  assert.equal(routes.includes('/residential-cleaning'), false);
  assert.equal(routes.includes('/commercial-cleaning'), false);
});

test('isNavRouteActive handles exact and prefix routes accurately', () => {
  assert.equal(isNavRouteActive('/', '/'), true);
  assert.equal(isNavRouteActive('/services', '/'), false);
  assert.equal(isNavRouteActive('/services/couch-cleaning-melbourne', '/services', true), true);
  assert.equal(isNavRouteActive('/services', '/services', true), true);
  assert.equal(isNavRouteActive('/locations/southbank', '/locations', true), true);
  assert.equal(isNavRouteActive('/contact', '/pricing', false), false);
});
