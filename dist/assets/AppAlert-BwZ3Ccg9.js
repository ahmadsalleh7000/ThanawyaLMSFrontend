import{z as r,a as d,j as e,X as x}from"./index-BExp33gQ.js";/**
 * @license lucide-react v1.31.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const y=[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12",key:"1pkeuh"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16",key:"4dfq90"}]],i=r("circle-alert",y);/**
 * @license lucide-react v1.31.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const u=[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"m9 12 2 2 4-4",key:"dzmm74"}]],h=r("circle-check",u);/**
 * @license lucide-react v1.31.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k=[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"M12 16v-4",key:"1dtifu"}],["path",{d:"M12 8h.01",key:"e9boi3"}]],o=r("info",k),p={success:h,error:i,warning:i,info:o};function j({type:c="info",title:s,children:t,onDismiss:n}){const{t:a}=d(),l=p[c]||o;return e.jsxs("div",{className:`app-alert is-${c}`,role:c==="error"?"alert":"status",children:[e.jsx(l,{size:19,"aria-hidden":"true"}),e.jsxs("div",{children:[s&&e.jsx("strong",{children:s}),e.jsx("p",{children:t})]}),n&&e.jsx("button",{type:"button",onClick:n,"aria-label":a("dismissAlert"),children:e.jsx(x,{size:16})})]})}export{j as A};
