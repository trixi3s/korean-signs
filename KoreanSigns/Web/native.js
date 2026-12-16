(() => {
  'use strict';
  const handler = window.webkit?.messageHandlers?.device;
  if (!handler) return;
  const requests = new Map();
  let sequence = 0;
  window.KoreanSignsNative = {
    haptic() { handler.postMessage({type: 'haptic'}); },
    appearance(study) { handler.postMessage({type: 'appearance', study: !!study}); },
    exportFile(filename, text) {
      return new Promise((resolve, reject) => {
        const id = String(++sequence);
        requests.set(id, {resolve, reject});
        try { handler.postMessage({type: 'export', id, filename, text}); }
        catch (error) { requests.delete(id); reject(error); }
      });
    },
    complete(id, outcome) {
      const request = requests.get(String(id));
      if (!request) return;
      requests.delete(String(id));
      if (outcome === 'saved') request.resolve();
      else if (outcome === 'cancelled') request.reject(new DOMException('Sharing cancelled.', 'AbortError'));
      else request.reject(new Error('Could not export the research log.'));
    }
  };
})();
