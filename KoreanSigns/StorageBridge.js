(() => {
  'use strict';
  const values = Object.assign(Object.create(null), __NATIVE_STORAGE_SNAPSHOT__);
  const commit = request => {
    const response = window.prompt('__KOREAN_SIGNS_STORAGE__', JSON.stringify(request));
    const result = response ? JSON.parse(response) : null;
    if (!result?.ok) throw new DOMException(result?.error || 'Unable to save progress.', 'QuotaExceededError');
  };
  const storage = {
    getItem(key) { key = String(key); return Object.hasOwn(values, key) ? values[key] : null; },
    setItem(key, value) {
      key = String(key); value = String(value);
      commit({operation: 'set', key, value});
      values[key] = value;
    },
    removeItem(key) {
      key = String(key); commit({operation: 'remove', key}); delete values[key];
    },
    clear() {
      commit({operation: 'clear'});
      for (const key of Object.keys(values)) delete values[key];
    },
    key(index) { return Object.keys(values)[Number(index)] ?? null; },
    get length() { return Object.keys(values).length; }
  };
  Object.defineProperty(window, 'localStorage', {configurable: true, get: () => storage});
})();
