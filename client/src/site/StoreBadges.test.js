import { describe, expect, it } from 'vitest';
import { badgeOrder, phoneStore } from './StoreBadges';
import storeLinks from '../shared/storeLinks.json';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36';
const IPAD = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

describe('the store badges', () => {
  it('know the phone', () => {
    expect(phoneStore(IPHONE, 5)).toBe('apple');
    expect(phoneStore(IPAD, 5)).toBe('apple');
    expect(phoneStore(ANDROID, 5)).toBe('google');
    expect(phoneStore(MAC, 0)).toBe(null);
  });
  it("put the phone's own store first, and show only badges with a link", () => {
    const set = ['apple', 'google'].filter((k) => /^https:\/\//.test(k === 'apple' ? storeLinks.appStore : storeLinks.googlePlay));
    expect(badgeOrder('apple')).toEqual(set);
    expect(badgeOrder(null)).toEqual(set);
    expect(badgeOrder('google')).toEqual([...set].reverse());
  });
  it('link to the real store pages', () => {
    expect(storeLinks.googlePlay).toBe('https://play.google.com/store/apps/details?id=com.marblespins.app');
    if (storeLinks.appStore) expect(storeLinks.appStore).toMatch(/^https:\/\/apps\.apple\.com\/app\/id\d{6,12}$/);
  });
});
