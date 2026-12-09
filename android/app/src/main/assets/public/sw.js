/**
 * Copyright 2018 Google Inc. All Rights Reserved.
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *     http://www.apache.org/licenses/LICENSE-2.0
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

// If the loader is already loaded, just stop.
if (!self.define) {
  let registry = {};

  // Used for `eval` and `importScripts` where we can't get script URL by other means.
  // In both cases, it's safe to use a global var because those functions are synchronous.
  let nextDefineUri;

  const singleRequire = (uri, parentUri) => {
    uri = new URL(uri + ".js", parentUri).href;
    return registry[uri] || (
      
        new Promise(resolve => {
          if ("document" in self) {
            const script = document.createElement("script");
            script.src = uri;
            script.onload = resolve;
            document.head.appendChild(script);
          } else {
            nextDefineUri = uri;
            importScripts(uri);
            resolve();
          }
        })
      
      .then(() => {
        let promise = registry[uri];
        if (!promise) {
          throw new Error(`Module ${uri} didn’t register its module`);
        }
        return promise;
      })
    );
  };

  self.define = (depsNames, factory) => {
    const uri = nextDefineUri || ("document" in self ? document.currentScript.src : "") || location.href;
    if (registry[uri]) {
      // Module is already loading or loaded.
      return;
    }
    let exports = {};
    const require = depUri => singleRequire(depUri, uri);
    const specialDeps = {
      module: { uri },
      exports,
      require
    };
    registry[uri] = Promise.all(depsNames.map(
      depName => specialDeps[depName] || require(depName)
    )).then(deps => {
      factory(...deps);
      return exports;
    });
  };
}
define(['./workbox-afac4cd2'], (function (workbox) { 'use strict';

  self.skipWaiting();
  workbox.clientsClaim();
  /**
   * The precacheAndRoute() method efficiently caches and responds to
   * requests for URLs in the manifest.
   * See https://goo.gl/S9QRab
   */
  workbox.precacheAndRoute([{
    "url": "registerSW.js",
    "revision": "1872c500de691dce40960bb85481de07"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "463b893a8469c2b36db644e8ad959b24"
  }, {
    "url": "pwa-512x512.png",
    "revision": "9f874204f0935fa037d6e78e59f51894"
  }, {
    "url": "pwa-192x192.png",
    "revision": "6caca930c6ac8783735d68cef845994e"
  }, {
    "url": "index.html",
    "revision": "1f35b072f8d4362bc09df3076f1eee9c"
  }, {
    "url": "icon.svg",
    "revision": "2183e3748336b9863988737c39810846"
  }, {
    "url": "icon-maskable.svg",
    "revision": "8350ba95866865eb3a0b832658c7deaf"
  }, {
    "url": "favicon.ico",
    "revision": "282c896e38040602e80b73faf572f3ba"
  }, {
    "url": "apple-touch-icon.png",
    "revision": "3ade7649af9aba288ead2034f40baf96"
  }, {
    "url": "assets/index-D1srUZis.css",
    "revision": null
  }, {
    "url": "assets/index-CekzDArP.js",
    "revision": null
  }, {
    "url": "assets/aistudio/image_fcd3f84e.png",
    "revision": null
  }, {
    "url": "apple-touch-icon.png",
    "revision": "3ade7649af9aba288ead2034f40baf96"
  }, {
    "url": "favicon.ico",
    "revision": "282c896e38040602e80b73faf572f3ba"
  }, {
    "url": "icon-maskable.svg",
    "revision": "8350ba95866865eb3a0b832658c7deaf"
  }, {
    "url": "icon.svg",
    "revision": "2183e3748336b9863988737c39810846"
  }, {
    "url": "pwa-192x192.png",
    "revision": "6caca930c6ac8783735d68cef845994e"
  }, {
    "url": "pwa-512x512.png",
    "revision": "9f874204f0935fa037d6e78e59f51894"
  }, {
    "url": "pwa-maskable-512x512.png",
    "revision": "463b893a8469c2b36db644e8ad959b24"
  }, {
    "url": "manifest.webmanifest",
    "revision": "37ad2a3e48ca9790ee7f40824af30b76"
  }], {});
  workbox.cleanupOutdatedCaches();
  workbox.registerRoute(new workbox.NavigationRoute(workbox.createHandlerBoundToURL("index.html")));
  workbox.registerRoute(/^https:\/\/fonts\.googleapis\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "google-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');
  workbox.registerRoute(/^https:\/\/fonts\.gstatic\.com\/.*/i, new workbox.CacheFirst({
    "cacheName": "gstatic-fonts-cache",
    plugins: [new workbox.ExpirationPlugin({
      maxEntries: 10,
      maxAgeSeconds: 31536000
    }), new workbox.CacheableResponsePlugin({
      statuses: [0, 200]
    })]
  }), 'GET');

}));
