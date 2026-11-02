'use strict';
// Defense in depth: no API or third-party request is allowed in this static build.
const guestNativeFetch=window.fetch.bind(window);
window.fetch=(input,options)=>{const u=new URL(typeof input==='string'?input:input.url,location.href);if(u.origin!==location.origin||/(^|\/)api(\/|$)/.test(u.pathname))return Promise.reject(Error('體驗版已關閉伺服器與外部連線'));return guestNativeFetch(input,options);};
