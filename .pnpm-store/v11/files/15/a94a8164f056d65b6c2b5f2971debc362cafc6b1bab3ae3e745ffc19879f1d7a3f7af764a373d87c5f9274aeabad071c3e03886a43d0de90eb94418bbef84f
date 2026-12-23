import{existsSync as e,mkdtempSync as t,readFileSync as n,rmSync as r,statSync as i,writeFileSync as a}from"node:fs";import{createRequire as o}from"node:module";import{basename as s,dirname as c,extname as l,isAbsolute as u,join as d,relative as f,resolve as p,sep as m}from"node:path";import{fileURLToPath as h,pathToFileURL as g}from"node:url";import{resolveModulePath as _}from"./libs/exsolve.mjs";import{init as v,parse as y}from"./libs/cjs-module-lexer.mjs";import{init as b,parse as x}from"./libs/es-module-lexer.mjs";import{proxyUpgrade as S}from"./libs/httpxy.mjs";import{BaseEnvRunner as C}from"./common-base-runner.mjs";import{resolveRuntimeDep as w}from"./common-runtime-deps.mjs";import{requestIP as T}from"./common-runner-secret.mjs";import{encodeVirtualModules as E,expandVirtualInvalidation as D,jsonModuleCode as ee,queryOf as O,restoreInternalQuery as te,stripInternalQuery as ne,stripQuery as re,stripVirtualTypeScript as k,transformedFormat as ie,unsupportedVirtualJSXError as A,virtualModuleCode as j,virtualModuleCodeSource as M,virtualModuleFormat as N}from"./common-worker-utils.mjs";import{tmpdir as P}from"node:os";import{parseEnv as F}from"node:util";function I(e,t){let n={};for(let[r,i]of Object.entries(e))n[r]=t[r]=(t[r]&&t[r]!==i?t[r]:L(i,t,n)).replace(/\\\$/g,`$`);return t}function L(e,t,n){let r={...n,...t},i=/(?<!\\)\$\{([^{}]+)\}|(?<!\\)\$([A-Za-z_][A-Za-z0-9_]*)/g,a=/* @__PURE__ */ new Set,o=e,s;for(;(s=i.exec(o))!==null;){a.add(o);let[e,t,c]=s,l=t||c,u=l.match(/(:\+|\+|:-|-)/)?.[0],d=u?l.split(u):[l],f=d.shift(),p;if(u===`:+`||u===`+`)p=r[f]?d.join(u):``;else{let e=r[f];p=e&&!a.has(e)?e:d.join(u??``)}if((o=o.replace(e,p))===n[f])break;i.lastIndex=0}return o}function R(t){return e(t)?F(n(t,`utf8`)):void 0}function z(e,t){let n=process.env[e]?.toLowerCase();return n===`true`||n!==`false`&&t}function ae(e){let{configDir:t,env:n,envFiles:r}=e;if(!r?.length){let e=p(t,`.dev.vars`),r=n!==void 0&&R(`${e}.${n}`)||R(e);if(r)return r}if(!z(`CLOUDFLARE_LOAD_DEV_VARS_FROM_DOT_ENV`,!0))return;let i=r??[`.env`,`.env.local`,...n?[`.env.${n}`,`.env.${n}.local`]:[]],a={};for(let e of i)Object.assign(a,R(p(t,e)));let o={};if(e.hasSecrets||z(`CLOUDFLARE_INCLUDE_PROCESS_ENV`,!1))for(let[e,t]of Object.entries(process.env))typeof t==`string`&&(o[e]=t);return I(a,o)}const oe=[`wrangler.json`,`wrangler.jsonc`,`wrangler.toml`],B=/* @__PURE__ */ new Set([`name`,`script`,`scriptPath`,`modules`,`modulesRoot`,`modulesRules`,`unsafeDirectSockets`,`unsafeEvalBinding`,`unsafeModuleFallbackService`,`unsafeUseModuleFallbackService`]),V=/* @__PURE__ */ new Set([`assets`,`serviceBindings`,`queueConsumers`,`tails`,`streamingTails`]),H={assets:`assets`,serviceBindings:`services`,workflows:`workflows`,queueConsumers:`queues.consumers`,tails:`tail_consumers`,streamingTails:`streaming_tail_consumers`,durableObjects:`durable_objects`};function U(e,t,n){let r=e.get(t);r||(r=/* @__PURE__ */ new Set,e.set(t,r));for(let e of n)r.add(e)}function W(e){if(e.size===0)return;let t=[...e].map(([e,t])=>t.size>0?`${e} (${[...t].join(`, `)})`:e).join(`, `);console.warn(`[env-runner] wrangler config options not supported by the miniflare dev runner were ignored: ${t}; pass them via miniflareOptions to opt in.`)}function G(e){return typeof e==`object`&&!!e&&!Array.isArray(e)}async function K(t){let{wrangler:n,env:r,entryPath:i,wranglerModule:a,envFiles:o}=t;if(!n)return{};let s=function(e){return G(e)}(n)?n:void 0,l,u=typeof n==`string`?n:t.configPath;if(u){if(l=p(u),!e(l)){if(console.warn(`[env-runner] wrangler config requested but not found at "${l}"`),!s)return{};l=void 0}}else if(!(l=le(i))&&!s)return console.warn(`[env-runner] wrangler config requested but none found (searched the entry's directory, then from the cwd up to the filesystem root)`),{};let d=await w({name:`wrangler`,option:`wranglerModule`,value:a}),f=/* @__PURE__ */ new Map;if(!d?.unstable_readConfig||!d.unstable_getMiniflareWorkerOptions){let e=/* @__PURE__ */ new Map,t=l?lt(l,r):void 0,n=s?ut(s,r):void 0,i=se(t&&(en(t.config,f,e)??{}),n&&en(n,f,e));return(t||n)&&(i=rn(i,[t?.config,n],{configDir:l?c(l):process.cwd(),env:r,envFiles:o})),rt(i,f,(s&&dt(s,r))??t?.workerName),W(f),ct(e),{options:i,configFile:t?l:void 0,exports:it(t?.config.exports,n?.exports)}}let m=!1,h,g,_,v,y,b;if(l)try{let e=d.unstable_readConfig({config:l,env:r},{hideWarnings:!J(l,r)});h=de(d.unstable_getMiniflareWorkerOptions(e,r,{envFiles:o}).workerOptions,f),_=e?.name,g=e?.secrets,v=e?.exports,m=!0}catch(e){Y(`"${l}"`,e)}if(s)try{let e=r&&G(s.env)&&s.env[r]?r:void 0,{env:t,...n}=s,i=ce(d,e?s:n,e);i.userConfigPath=l,b=i.exports,m&&i.secrets===void 0&&(i.secrets=g),(y=de(d.unstable_getMiniflareWorkerOptions(i,r,{envFiles:o}).workerOptions,f))&&(delete y.rootPath,m&&X(y,h,i))}catch(e){Y(`(inline)`,e)}let x=se(h,y);return rt(x,f,(s&&dt(s,r))??_),W(f),{options:x,configFile:m?l:void 0,exports:it(v,b)}}const q=/* @__PURE__ */ new Set;function J(e,t){let n=``;try{let t=i(e);n=`${t.mtimeMs}:${t.size}`}catch{}let r=JSON.stringify([p(e),t??null,n]);return!q.has(r)&&(q.add(r),!0)}function Y(e,t){console.warn(`[env-runner] failed to load wrangler config ${e}: ${t.message}`)}function se(e,t){if(!e)return t;if(!t)return e;let n={...e};for(let[e,r]of Object.entries(t)){let t=n[e];n[e]=Array.isArray(r)&&Array.isArray(t)?[.../* @__PURE__ */ new Set([...t,...r])]:G(r)&&G(t)?{...t,...r}:r}return n}function X(e,t,n){if(!G(e.bindings))return;let r=G(t?.bindings)?t.bindings:{},i=/* @__PURE__ */ new Set([...Object.keys(n.vars??{}),...n.secrets?.required??[]]);e.bindings=Object.fromEntries(Object.entries(e.bindings).filter(([e])=>i.has(e)||Object.hasOwn(r,e)))}function ce(e,n,i){let o=t(d(P(),`env-runner-wrangler-`)),s=d(o,`wrangler.json`);try{return a(s,JSON.stringify(n)),e.unstable_readConfig({config:s,env:i},{hideWarnings:!0})}finally{r(o,{recursive:!0,force:!0})}}const Z=/* @__PURE__ */ new Set;function le(e){let t=process.cwd(),n=t;if(e){let r=c(p(e)),i=f(t,r);if(i===``||i!==`..`&&!i.startsWith(`..${m}`)&&!u(i))n=r;else{let e=ue(r);if(e)return e}}for(let e=n;;e=c(e)){let r=ue(e);if(r)return e!==t&&e!==n&&!Z.has(r)&&(Z.add(r),console.info(`[env-runner] using wrangler config from a parent directory: ${r}`)),r;if(c(e)===e)return}}function ue(t){for(let n of oe){let r=d(t,n);if(e(r))return r}}function de(e,t){let n={};for(let[r,i]of Object.entries(e))i===void 0||B.has(r)||(V.has(r)?tt(i)||U(t,H[r],nt(i)):et(r,i)||(n[r]=i));return Object.keys(n).length>0?n:void 0}function et(e,t){let n=e=>Array.isArray(e)&&e.length===0;return n(t)||G(t)&&Object.keys(t).length===0?!0:e!==`bindings`&&G(t)&&Object.values(t).every(n)}function tt(e){return!e||Array.isArray(e)&&e.length===0||G(e)&&Object.keys(e).length===0}function nt(e){return Array.isArray(e)?e.map(e=>e?.name).filter(e=>typeof e==`string`):G(e)?`directory`in e?typeof e.binding==`string`?[e.binding]:[]:Object.keys(e):[]}function rt(e,t,n){for(let[r,i]of[[`durableObjects`,`durable_objects`],[`workflows`,`workflows`]]){let a=e?.[r];if(!e||!G(a))continue;let o={};for(let[e,r]of Object.entries(a))if(typeof r==`string`||G(r)&&!r.scriptName)o[e]=r;else if(G(r)&&n&&r.scriptName===n){let{scriptName:t,...n}=r;o[e]=n}else{let n=G(r)?r.scriptName:void 0;U(t,i,[`${e} → script "${String(n)}"`])}Object.keys(o).length>0?e[r]=o:delete e[r]}}function it(e,t){if(G(e)||G(t))return{...G(e)?e:void 0,...G(t)?t:void 0}}const at=/* @__PURE__ */ new Set(/* @__PURE__ */ `vars.secrets.define.durable_objects.workflows.kv_namespaces.cloudchamber.containers.send_email.queues.connect.r2_buckets.d1_databases.vectorize.ai_search_namespaces.ai_search.websearch.agent_memory.hyperdrive.services.analytics_engine_datasets.dispatch_namespaces.mtls_certificates.tail_consumers.streaming_tail_consumers.unsafe.browser.ai.images.stream.media.pipelines.secrets_store_secrets.artifacts.unsafe_hello_world.flagship.worker_loaders.ratelimits.vpc_services.vpc_networks.version_metadata`.split(`.`)),ot=/* @__PURE__ */ `hyperdrive.analytics_engine_datasets.ai.ai_search_namespaces.ai_search.websearch.agent_memory.version_metadata.ratelimits.send_email.secrets_store_secrets.vectorize.browser.images.stream.media.pipelines.dispatch_namespaces.mtls_certificates.worker_loaders.vpc_services.vpc_networks.artifacts.flagship.containers.unsafe.unsafe_hello_world.logfwdr.wasm_modules.text_blobs.data_blobs`.split(`.`),st=[`kvNamespaces`,`r2Buckets`,`d1Databases`,`queueProducers`,`durableObjects`];function ct(e){if(e.size===0)return;let t=[...e].map(([e,t])=>t.size>0?`${e} (${[...t].join(`, `)})`:e).join(`, `);console.warn(`[env-runner] wrangler config bindings not supported by the built-in minimal wrangler config reader were ignored: ${t}; install 'wrangler' (or pass it as \`wranglerModule\`) to use them.`)}function lt(e,t){let r=l(e).toLowerCase(),i,a,o;if(r!==`.json`&&r!==`.jsonc`)console.warn(`[env-runner] reading "${s(e)}" requires the 'wrangler' package; the built-in reader supports JSON/JSONC only (install 'wrangler' for TOML).`);else{try{i=n(e,`utf8`)}catch{return}try{a=on(i)}catch(t){console.warn(`[env-runner] failed to parse wrangler config "${e}": ${t.message}`);return}if(!G(a))Y(`"${e}"`,/* @__PURE__ */ Error(`config must be an object`));else{try{o=ut(a,t,e)}catch(t){Y(`"${e}"`,t);return}return{config:o,workerName:dt(a,t)}}}}function ut(e,t,n){let{env:r,...i}=e;if(!t)return i;let a=G(r)?r[t]:void 0,o=[],s;if(G(a)){s={};for(let[e,n]of Object.entries(i))at.has(e)?a[e]===void 0&&o.push(`"${e}" exists at the top level, but is not inherited by "env.${t}"`):s[e]=n;Object.assign(s,a)}else{if(n&&G(r))throw Error(`No environment found in configuration with name "${t}". The available configured environment names are: ${JSON.stringify(Object.keys(r))}`);o.push(`No environment found in configuration with name "${t}"`),s=i}return n&&o.length>0&&J(n,t)&&console.warn(`[env-runner] wrangler config "${n}": ${o.join(`; `)}.`),s}function dt(e,t){let n=t?e.env?.[t]?.name:void 0;if(typeof n==`string`)return n;if(typeof e.name==`string`&&e.name)return t?`${e.name}-${t}`:e.name}function en(e,t,n){let r={};for(let[n,r,i]of[[`services`,e.services,`binding`],[`assets`,e.assets,`binding`],[`queues.consumers`,e.queues?.consumers,`queue`],[`tail_consumers`,e.tail_consumers,`service`],[`streaming_tail_consumers`,e.streaming_tail_consumers,`service`]])tt(r)||U(t,n,(Array.isArray(r)?r:[r]).map(e=>e?.[i]).filter(e=>typeof e==`string`));for(let t of ot){let r=e[t],i=G(r)&&Array.isArray(r.bindings)?r.bindings:r;tt(i)||U(n,t,nn(i))}typeof e.compatibility_date==`string`&&(r.compatibilityDate=e.compatibility_date),Array.isArray(e.compatibility_flags)&&(r.compatibilityFlags=e.compatibility_flags),e.vars&&typeof e.vars==`object`&&(r.bindings={...e.vars});let i=sn(e.kv_namespaces,`binding`,e=>an(e.preview_id,e.id,e.binding));i&&(r.kvNamespaces=i);let a=sn(e.r2_buckets,`binding`,e=>an(e.preview_bucket_name,e.bucket_name,e.binding));a&&(r.r2Buckets=a);let o=sn(e.d1_databases,`binding`,e=>an(e.preview_database_id,e.database_id,e.binding));o&&(r.d1Databases=o);let s=sn(e.queues?.producers,`binding`,e=>e.queue);s&&(r.queueProducers=s);let c=tn(e),l=Array.isArray(e.durable_objects?.bindings)?e.durable_objects.bindings:[],u={};for(let e of l)e?.name&&e?.class_name&&(u[e.name]={className:e.class_name,...e.script_name?{scriptName:e.script_name}:{},...c.has(e.class_name)?{useSQLite:c.get(e.class_name)}:{}});Object.keys(u).length>0&&(r.durableObjects=u);let d=[...c].filter(([e])=>!l.some(t=>t?.class_name===e)).map(([e,t])=>({className:e,useSQLite:t}));d.length>0&&(r.additionalUnboundDurableObjects=d);let f={};for(let t of Array.isArray(e.workflows)?e.workflows:[])t?.binding&&t?.name&&t?.class_name&&(f[t.binding]={name:t.name,className:t.class_name,...t.script_name?{scriptName:t.script_name}:{},...t.limits?.steps===void 0?{}:{stepLimit:t.limits.steps}});Object.keys(f).length>0&&(r.workflows=f);let p={};for(let[t,n]of G(e.exports)?Object.entries(e.exports):[])n?.type===`workflow`&&typeof n.name==`string`&&(p[t]={name:n.name,...n.limits?.steps===void 0?{}:{stepLimit:n.limits.steps}});return Object.keys(p).length>0&&(r.workflowExports=p),Object.keys(r).length>0?r:void 0}function tn(e){let t=/* @__PURE__ */ new Map;for(let n of Array.isArray(e.migrations)?e.migrations:[]){for(let e of n?.deleted_classes??[])t.delete(e);for(let{from:e,to:r}of n?.renamed_classes??[]){let n=t.get(e);n!==void 0&&(t.delete(e),t.set(r,n))}for(let e of n?.new_classes??[])t.set(e,!1);for(let e of n?.new_sqlite_classes??[])t.set(e,!0)}if(G(e.exports))for(let[n,r]of Object.entries(e.exports)){let e=r?.state;r?.type===`durable-object`&&(e===void 0||e===`created`||e===`expecting-transfer`)&&t.set(n,r.storage===`sqlite`)}return t}function nn(e){return G(e)&&typeof e.binding!=`string`?Object.keys(e):(Array.isArray(e)?e:[e]).map(e=>e?.binding??e?.name??e?.class_name).filter(e=>typeof e==`string`)}function rn(e,t,n){let r=t.map(e=>e?.secrets).filter(G),i=ae({...n,hasSecrets:r.length>0});if(!i)return e;let a={...e},o=G(a.bindings)?{...a.bindings}:{},s=new Set(st.flatMap(e=>G(a[e])?Object.keys(a[e]):[])),c=new Set(r.flatMap(e=>Array.isArray(e.required)?e.required:[])),l=!1;for(let[e,t]of Object.entries(i))s.has(e)||r.length>0&&!Object.hasOwn(o,e)&&!c.has(e)||(o[e]=t,l=!0);let u=[...c].filter(e=>!Object.hasOwn(i,e));return u.length>0&&console.warn(`[env-runner] missing required wrangler secrets: ${u.join(`, `)}. Add them to .dev.vars, .env, or set as environment variables.`),l?(a.bindings=o,a):e}function an(...e){return e.find(e=>typeof e==`string`)}function on(e){let t=``,n=-1,r=e.charCodeAt(0)===65279?e.slice(1):e;for(let e=0;e<r.length;e++){let i=r[e];if(i===`/`&&(r[e+1]===`/`||r[e+1]===`*`)){let n=r[e+1]===`/`,i=n?r.indexOf(`
`,e):r.indexOf(`*/`,e+2);i=i===-1?r.length:n?i:i+2,t+=r.slice(e,i).replace(/[^\n]/g,` `),e=i-1}else if(/\s/.test(i))t+=i;else if((i===`}`||i===`]`)&&n!==-1&&(t=`${t.slice(0,n)} ${t.slice(n+1)}`),n=-1,i===`"`){let n=e+1;for(;n<r.length&&r[n]!==`"`;)n+=r[n]===`\\`?2:1;t+=r.slice(e,n+1),e=n}else i===`,`&&(n=t.length),t+=i}return JSON.parse(t)}function sn(e,t,n){if(!Array.isArray(e))return;let r={};for(let i of e){let e=i?.[t];typeof e==`string`&&(r[e]=n(i))}return Object.keys(r).length>0?r:void 0}function cn(e,t,n,r){let i=[`alarm`,`connect`,`fetch`,`webSocketClose`,`webSocketError`,`webSocketMessage`],a=[`connect`,`email`,`fetch`,`queue`,`tail`,`tailStream`,`test`,`trace`,`scheduled`],o=[`self`],s=Symbol(`instance`),c=Symbol(`ensureInstance`),l={DurableObject:e=>`add a "durable_objects" binding for it, or "exports": { "${e}": { "type": "durable-object" } }`,WorkerEntrypoint:e=>`add "exports": { "${e}": { "type": "worker" } }`,WorkflowEntrypoint:e=>`add a "workflows" entry with "class_name": "${e}"`};function u(e,t){return`Expected "${e}" export of the entry to ${t}`}function d(t,n){return typeof t==`function`&&t.prototype instanceof e[n]}function f(e,t){return t===`DurableObject`?typeof e==`function`:t===`WorkerEntrypoint`&&typeof e==`object`&&e?!0:d(e,t)}async function p(e,r){await n.ensureEntry(e);let i=(await n.entryExports())?.[r];if(i===void 0)throw TypeError(`"${r}" is declared as a ${t[r]} but the entry does not export it.`);return i}function m(t,r,i,a,o=``){let s=typeof r==`function`?new r(t.ctx,n.userEnv(t.env)):void 0;if(!(s instanceof e[a]))throw TypeError(u(i,`be a subclass of \`${a}\`${o}.`));return s}function h(e,t,n){if(typeof e[n]!=`function`)throw TypeError(u(t,`define a \`${n}()\` method.`));return e[n].bind(e)}function g(e,t){let n=async(...n)=>{let r=await t;if(typeof r!=`function`)throw TypeError(`"${e}" is not a function.`);return r(...n)};return n.then=(e,n)=>t.then(e,n),n.catch=e=>t.catch(e),n.finally=e=>t.finally(e),n}function _(e,t,n){if(!Reflect.has(e.prototype,n))throw Reflect.has(t,n)?TypeError(`The RPC receiver's prototype does not implement "${n}", but the receiver instance does.
Only properties and methods defined on the prototype can be accessed over RPC.
Ensure properties are declared as \`get ${n}() { ... }\` instead of \`${n} = ...\`,
and methods are declared as \`${n}() { ... }\` instead of \`${n} = () => { ... }\`.`):TypeError(`The RPC receiver does not implement "${n}".`);let r=Reflect.get(e.prototype,n,t);return typeof r==`function`?r.bind(t):r}function v(e,t,n){return new Proxy(e,{get(e,r,i){let a=Reflect.get(e,r,i);if(a!==void 0)return a;if(!(typeof r==`symbol`||o.includes(r)||t.includes(r)))return g(r,n(i,r))}})}let y={DurableObject:function(t){class r extends e.DurableObject{constructor(n,r){return super(n,r),v(this,a,async(n,r)=>{let{ctor:i,instance:a}=await n[c]();if(!(a instanceof e.DurableObject))throw TypeError(u(t,"be a subclass of `DurableObject` for RPC."));return _(i,a,r)})}async[c](){let e=await p(this.env,t);if(typeof e!=`function`)throw TypeError(u(t,`be a Durable Object class.`));let r=this;return r[s]&&r[s].ctor===e||(r[s]={ctor:e,instance:new e(this.ctx,n.userEnv(this.env))},await this.ctx.blockConcurrencyWhile(async()=>{})),r[s]}}for(let e of i)r.prototype[e]=async function(...n){let{instance:r}=await this[c]();return h(r,t,e)(...n)};return r},WorkerEntrypoint:function(t){class r extends e.WorkerEntrypoint{constructor(e,n){return super(e,n),v(this,i,async(e,n)=>{let r=await p(e.env,t);return _(r,m(e,r,t,`WorkerEntrypoint`,` for RPC`),n)})}}for(let e of a)r.prototype[e]=async function(r){let i=await p(this.env,t);if(typeof i==`function`)return h(m(this,i,t,`WorkerEntrypoint`),t,e)(r);if(typeof i?.[e]!=`function`)throw TypeError(u(t,`define a \`${e}()\` handler.`));return i[e](r,n.userEnv(this.env),this.ctx)};return r},WorkflowEntrypoint:function(t){class n extends e.WorkflowEntrypoint{async run(...e){let n=await p(this.env,t);return h(m(this,n,t,`WorkflowEntrypoint`),t,`run`)(...e)}}return n}},b={};for(let[e,n]of Object.entries(t))b[e]=y[n](e);function x(e){for(let t=Object.getPrototypeOf(e);t&&t!==Function.prototype;t=Object.getPrototypeOf(t))if(Function.prototype.toString.call(t).includes(`[native code]`))return!0;return!1}return{stubs:b,checkExports:async function(){let i;try{i=await n.entryExports()}catch{return}if(!i||typeof i!=`object`)return;let a=[];for(let[e,n]of Object.entries(t)){let t=i[e];t===void 0?a.push(`"${e}" is declared as a ${n} but not exported by the entry.`):f(t,n)||a.push(`"${e}" is declared as a ${n} but its export is not a ${n}.`)}for(let t of Object.keys(i)){if(t==="default"||r.includes(t))continue;let n=Object.keys(e).find(e=>d(i[t],e));n&&a.push(`"${t}" extends ${n} but the wrangler config doesn't declare it: ${l[n](t)} to deploy it.`)}return a},exportTypes:async function(){let t;try{t=await n.entryExports()}catch{return}if(!t||typeof t!=`object`)return;let r={};for(let[n,i]of Object.entries(t)){if(n==="default"||typeof i!=`function`)continue;let t=Object.keys(e).find(e=>d(i,e));t?r[n]=t:/^class\b/.test(Function.prototype.toString.call(i))&&!x(i)&&(r[n]=`DurableObject`)}return r}}}const ln={"durable-object":`DurableObject`,worker:`WorkerEntrypoint`,workflow:`WorkflowEntrypoint`},un=new Set(Object.values(ln));function dn(e){return typeof e==`string`&&un.has(e)}function er(e){let{options:t}=e,n={},r=[...G(t.durableObjects)?Object.values(t.durableObjects):[],...Array.isArray(t.additionalUnboundDurableObjects)?t.additionalUnboundDurableObjects:[]];for(let e of r){let t=tr(e);t&&(n[t]=`DurableObject`)}for(let e of G(t.workflows)?Object.values(t.workflows):[]){let t=typeof e==`string`?void 0:tr(e);t&&(n[t]=`WorkflowEntrypoint`)}for(let e of G(t.workflowExports)?Object.keys(t.workflowExports):[])n[e]=`WorkflowEntrypoint`;for(let[t,r]of Object.entries(e.wranglerExports||{})){let e=r?.type&&ln[r.type];e&&(e!==`DurableObject`||rr(r))&&(n[t]=e)}for(let[t,r]of Object.entries(e.explicit||{}))n[t]=dn(r?.type)?r.type:`DurableObject`;return n}function tr(e){return typeof e==`string`?e:G(e)&&!e.scriptName&&typeof e.className==`string`?e.className:void 0}function nr(e,t=Object.keys(e)){let n=Object.keys(e).map((e,t)=>`const __stub${t} = __workerExports.stubs[${JSON.stringify(e)}];
export { __stub${t} as ${JSON.stringify(e)} };`).join(`
`);return`import {
  DurableObject as __DurableObject,
  WorkerEntrypoint as __WorkerEntrypoint,
  WorkflowEntrypoint as __WorkflowEntrypoint,
} from "cloudflare:workers";

const __workerExports = (${cn.toString()})(
  {
    DurableObject: __DurableObject,
    WorkerEntrypoint: __WorkerEntrypoint,
    WorkflowEntrypoint: __WorkflowEntrypoint,
  },
  ${JSON.stringify(e)},
  { ensureEntry: __ensureEntry, entryExports: __entryExports, userEnv: __userEnv },
  ${JSON.stringify(t)},
);
const __checkExports = __workerExports.checkExports;
const __exportTypes = __workerExports.exportTypes;
${n}
`}function rr(e){return e.state===void 0||e.state===`created`||e.state===`expecting-transfer`}const ir=`__ENV_RUNNER_IPC`,ar=`__ENV_RUNNER_UNSAFE_EVAL__`,or=`__ENV_RUNNER_IPC_TOKEN`,sr=`x-env-runner-secret`;function cr(e,t){let n=t?.nodeCompat===!1?``:`import __process from "node:process";
if (!globalThis.process) { globalThis.process = __process; }`,r=t?.dynamicOnly?``:`export * from ${JSON.stringify(e)};`,i=typeof t?.exports==`string`?`export * from ${JSON.stringify(t.exports)};
const __checkExports = async () => undefined;
const __exportTypes = async () => undefined;`:nr(t?.exports||{},t?.configuredExports),a=t?.captureErrors??!0,o=Object.entries(t?.crossws||{}).filter(([,e])=>e!==void 0),s=o.length>0?Object.fromEntries(o):null,c=a?`try {
      return await __server.fetch(request, env, ctx);
    } catch (e) {
      const error = e instanceof Error ? e : new Error(String(e));
      const body = JSON.stringify({
        error: error.message,
        stack: error.stack,
        name: error.constructor?.name || "Error",
      });
      return new Response(body, {
        status: 500,
        headers: { "Content-Type": "application/json", "X-Env-Runner-Error": "1" },
      });
    }`:`return __server.fetch(request, env, ctx);`;return`${n}
import { waitUntil as __waitUntil } from "cloudflare:workers";
${r}
${i}

const __IPC_PATH = "/__env_runner_ipc";
const __IPC_BINDING = "${ir}";
const __UNSAFE_EVAL_BINDING = "${ar}";
const __IPC_TOKEN_BINDING = "${or}";
const __IPC_TOKEN_HEADER = "${sr}";
const __entryPath = ${JSON.stringify(e)};
const __crosswsServerPath = ${JSON.stringify(t?.crosswsServer||`crossws/server`)};
const __crosswsCloudflare = ${JSON.stringify(s)};
let __entryModule;
let __userEntry;
let __entryLoading;
let __server;
let __ipcInitialized = false;
let __serverWs;
// Raw env of the latest user request. Kept after the request ends: requests
// overlap and streamed bodies outlive fetch(), and unlike \`__serverWs\` the
// IPC binding works from any request context.
let __ipcEnv;
// \`crossws/server\`'s plugin, loaded with the first entry that has \`websocket\`.
let __crosswsPlugin;

const __userEnvs = new WeakMap();

// \`env\` without env-runner's internal bindings (cached per env object).
function __userEnv(env) {
  let userEnv = __userEnvs.get(env);
  if (!userEnv) {
    userEnv = { ...env };
    delete userEnv[__IPC_BINDING];
    delete userEnv[__UNSAFE_EVAL_BINDING];
    delete userEnv[__IPC_TOKEN_BINDING];
    __userEnvs.set(env, userEnv);
  }
  return userEnv;
}

// The entry's \`websocket\` with the runner's \`crossws\` option under its own
// \`options.cloudflare\` (its defined values win). Only \`options\` is shadowed,
// so hooks on a prototype (or getters) stay visible to crossws.
function __websocketOptions(websocket) {
  if (!__crosswsCloudflare) return websocket;
  const cloudflare = { ...__crosswsCloudflare };
  for (const [key, value] of Object.entries(websocket.options?.cloudflare || {})) {
    if (value !== undefined) cloudflare[key] = value;
  }
  return Object.create(websocket, {
    options: { value: { ...websocket.options, cloudflare }, enumerable: true },
  });
}

// Mirrors srvx's CloudflareServer (srvx/cloudflare): plugins, then the
// \`error\` handler as the outermost middleware, then the middleware chain.
function __createServer(entry) {
  const server = {
    runtime: "cloudflare",
    options: {
      ...entry,
      middleware: [...(entry.middleware || [])],
      fetch: entry.fetch
        ? (request) =>
            entry.fetch(request, request.runtime?.cloudflare?.env, request.runtime?.cloudflare?.context)
        : () => new Response("No fetch handler exported", { status: 500 }),
    },
    serve() {},
    ready: () => Promise.resolve(server),
    close: () => Promise.resolve(),
  };
  // \`websocket\` as in the other runners: crossws's plugin, with the entry's
  // \`websocket\` as its options (hooks, or \`resolve\`).
  const plugins = [
    ...(entry.plugins || []),
    ...(entry.websocket ? [__crosswsPlugin(__websocketOptions(entry.websocket))] : []),
  ];
  for (const plugin of plugins) {
    plugin(server);
  }
  const errorHandler = server.options.error;
  if (errorHandler) {
    server.options.middleware.unshift((_request, next) => {
      try {
        const res = next();
        return typeof res?.then === "function" ? res.then(undefined, (error) => errorHandler(error)) : res;
      } catch (error) {
        return errorHandler(error);
      }
    });
  }
  let handler = server.options.fetch;
  const middleware = server.options.middleware;
  for (let i = middleware.length - 1; i >= 0; i--) {
    const mw = middleware[i];
    const next = handler;
    handler = (request) => mw(request, () => next(request));
  }
  server.fetch = (request, env, context) => {
    const userEnv = __userEnv(env);
    Object.defineProperties(request, {
      waitUntil: { value: context.waitUntil.bind(context) },
      runtime: {
        enumerable: true,
        value: { name: "cloudflare", cloudflare: { env: userEnv, context } },
      },
      ip: {
        enumerable: true,
        configurable: true,
        get() {
          return request.headers.get("cf-connecting-ip");
        },
      },
    });
    return handler(request);
  };
  return server;
}

async function __loadEntry(env, path) {
  globalThis.__ENV_RUNNER_UNSAFE_EVAL__ = env.__ENV_RUNNER_UNSAFE_EVAL__;
  const importFn = env.__ENV_RUNNER_UNSAFE_EVAL__.newAsyncFunction(
    "return await import(path)",
    "loadEntry",
    "path"
  );
  const mod = await importFn(path);
  if ((mod.default || mod).websocket && !__crosswsPlugin) {
    const crossws = await importFn(__crosswsServerPath);
    __crosswsPlugin = crossws.plugin;
  }
  return mod;
}

function __setEntry(mod) {
  const entry = mod.default || mod;
  __server = __createServer(entry);
  __entryModule = mod;
  __userEntry = entry;
}

// Loads the entry once, for the IPC init request or an export stub used first.
async function __ensureEntry(env) {
  if (__userEntry) return;
  __entryLoading ||= __loadEntry(env, __entryPath)
    .then(__setEntry)
    .finally(() => {
      __entryLoading = undefined;
    });
  await __entryLoading;
}

// Where the Worker's classes come from: the entry's \`resolveExports()\` hook, or its namespace.
async function __entryExports() {
  return __userEntry?.resolveExports ? await __userEntry.resolveExports() : __entryModule;
}

// Where an entry load error was thrown (first stack frame), so one thrown by a
// virtual module names its key (\`#config:2:7\`). workerd's messages don't.
function __errorLocation(e) {
  const location = /\\n\\s+at (?:async )?(?:.* \\()?([^\\n()]+:\\d+:\\d+)\\)?/.exec(String(e?.stack))?.[1];
  return location ? " (at " + location + ")" : "";
}

// Whether an IPC request comes from the runner: its token, compared in
// constant time (no Node.js built-ins, which need \`nodejs_compat\`).
function __isRunner(request, env) {
  const expected = env[__IPC_TOKEN_BINDING];
  const actual = request.headers.get(__IPC_TOKEN_HEADER);
  if (typeof expected !== "string" || !expected || typeof actual !== "string" || actual.length !== expected.length) {
    return false;
  }
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ actual.charCodeAt(i);
  }
  return diff === 0;
}

function __sendMessage(message) {
  const payload = JSON.stringify(message);
  const env = __ipcEnv;
  if (env && env[__IPC_BINDING]) {
    const sent = env[__IPC_BINDING].fetch("http://localhost/__ipc", {
      method: "POST",
      body: payload,
    }).catch(() => {});
    // Keep the send alive past the current request: workerd cancels pending
    // subrequests once a response is returned.
    try {
      __waitUntil(sent);
    } catch {}
    return;
  }
  if (__serverWs) {
    __serverWs.send(payload);
  }
}

async function __handleWsMessage(env, data) {
  let msg;
  try { msg = JSON.parse(data); } catch { return; }

  if (msg.type === "message") {
    if (__userEntry?.ipc?.onMessage) {
      __userEntry.ipc.onMessage(msg.data);
    }
    return;
  }

  if (msg.type === "reload" && env.__ENV_RUNNER_UNSAFE_EVAL__) {
    const version = msg.version || 0;
    try {
      const newModule = await __loadEntry(env, __entryPath + "?__envRunnerReload=" + version);
      const newEntry = newModule.default || newModule;
      const newServer = __createServer(newEntry);
      if (__userEntry?.ipc?.onClose) {
        await __userEntry.ipc.onClose();
      }
      __entryModule = newModule;
      __userEntry = newEntry;
      __server = newServer;
      __ipcInitialized = false;
      if (__userEntry.ipc?.onOpen) {
        __ipcInitialized = true;
        await __userEntry.ipc.onOpen({ sendMessage: __sendMessage });
      }
      // The host restarts with new stubs when these changed, else asks for the check.
      const exportTypes = await __exportTypes().catch(() => undefined);
      __sendMessage({ event: "module-reloaded", exportTypes });
    } catch (e) {
      __sendMessage({ event: "module-reloaded", error: String(e) });
    }
    return;
  }

  if (msg.type === "check-exports") {
    __runExportsCheck();
    return;
  }

  if (msg.type === "shutdown") {
    if (__userEntry?.ipc?.onClose) {
      await __userEntry.ipc.onClose();
    }
    return;
  }
}

// The host warns (deduped across restarts). \`withTypes\`: also report the
// entry's classes, which the host restarts for when they change the stubs.
function __runExportsCheck(withTypes) {
  Promise.all([__checkExports(), withTypes ? __exportTypes() : undefined]).then(
    ([warnings, exportTypes]) =>
      (warnings || exportTypes) && __sendMessage({ event: "worker-exports", warnings, exportTypes }),
    () => {},
  );
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // IPC: a plain request loads the entry (its export types, or a 500 with the
    // error), then the WebSocket upgrade opens the channel.
    if (url.pathname === __IPC_PATH) {
      // workerd's sockets answer any local process: only the runner may
      // load the entry or open (and take over) the IPC channel.
      if (!__isRunner(request, env)) {
        return new Response("Forbidden", { status: 403 });
      }
      try {
        await __ensureEntry(env);
      } catch (e) {
        const message = "Failed to load entry: " + String(e) + __errorLocation(e);
        return new Response(message, { status: 500 });
      }
      // A \`resolveExports()\` hook may need the IPC channel (host data sent once
      // ready), so its classes are reported after the channel opens.
      if (request.headers.get("upgrade") !== "websocket") {
        const exportTypes = __userEntry.resolveExports
          ? undefined
          : await __exportTypes().catch(() => undefined);
        return Response.json({ exportTypes });
      }

      const pair = new WebSocketPair();
      const client = pair[0];
      const server = pair[1];
      server.accept();
      __serverWs = server;

      server.addEventListener("message", (event) => {
        __handleWsMessage(env, event.data);
      });

      // Initialize IPC hooks
      if (!__ipcInitialized && __userEntry.ipc) {
        __ipcInitialized = true;
        if (__userEntry.ipc.onOpen) {
          await __userEntry.ipc.onOpen({ sendMessage: __sendMessage });
        }
      }

      // In the socket's request context, which outlives the check.
      __runExportsCheck(Boolean(__userEntry.resolveExports));

      return new Response(null, { status: 101, webSocket: client });
    }

    if (!__userEntry) {
      return new Response("Worker not initialized", { status: 503 });
    }

    __ipcEnv = env;

    ${c}
  }
};
`}const lr=`/__env_runner_ipc`,Q=/* @__PURE__ */ new Map;var ur=class extends C{#e;#t;#n;#r=0;#i;#a;#o;#s;#c;#l;#u;#d;#f;#p;#m;#h;#g;#_;#v;#y;#b;#x;#S;#C=this._clientIPToken;constructor(e){super({...e,workerEntry:``}),this._requireToken=!1,this.#S=e.miniflare,this.#t=e.miniflareOptions||{},this.#n=e.transformRequest,this.#u=e.persistent??!1,this.#f=e.exports??{},this.#p=e.captureErrors??!0,this.#m=e.crossws,this.#h=e.exportConditions??[`workerd`,`worker`],this.#g=e.wrangler??!1,this.#_=e.wranglerEnv??process.env.CLOUDFLARE_ENV,this.#x=e.wranglerModule,this.#v=e.wranglerConfigPath,this.#y=e.wranglerEnvFiles,this.#b=e.compatibilityDate,this._rejectListen()||this._initWithVirtualData(()=>this.#k())}async shutdown(){await this.close()}static async disposeAll(){let e=[...Q.values()];Q.clear();for(let t of e)await t.mf.dispose().catch(()=>{})}async dispose(){this.#e&&=(this.#l&&=(this.#l.send(JSON.stringify({type:`shutdown`})),this.#l.close(),void 0),this.#d&&Q.get(this.#d)?.mf===this.#e&&Q.delete(this.#d),await this.#e.dispose(),void 0),this.closed||await this.close()}async fetch(e,t){if(await this._waitForAddress(),!this.#e||this.closed)return new Response(`miniflare env runner is unavailable`,{status:503});let n=this._resolveFetchInput(e),r=typeof n==`string`||n instanceof URL?new Request(n,{...t,redirect:`manual`}):new Request(new Request(n.url,n),{...t,redirect:`manual`,referrer:t?.referrer??n.referrer,referrerPolicy:t?.referrerPolicy??n.referrerPolicy}),i=T(n);i&&r.headers.set(`cf-connecting-ip`,i);let a=await this.#e.dispatchFetch(r.url,r);return a instanceof Response?a:new Response(a.body,{status:a.status,statusText:a.statusText,headers:a.headers})}sendMessage(e){if(!this.#l&&this.#o)throw Error(`Miniflare env runner is disconnected after a failed restart; call reloadModule() to retry.`);if(!this.#l)throw Error(`Miniflare env runner should be initialized before sending messages.`);e?.type===`ping`?queueMicrotask(()=>this._handleMessage({type:`pong`,data:e.data})):this.#l.send(JSON.stringify({type:`message`,data:e}))}async reloadModule(e=5e3){if(await this._virtualUpdates,await this.#s,this.#o){await this.#P(this.#o);return}if(!this.#l)throw Error(`Miniflare env runner should be initialized before reloading.`);if(!this._data?.entry)return;this.#r++;let{exportTypes:t}=await this._request({type:`reload`,version:this.#r},{match:e=>e?.event===`module-reloaded`,timeout:e,timeoutError:`Module reload timed out`,send:e=>this.#l.send(JSON.stringify(e))}),n=this.#T(t);n?await this.#P(n):this.#l?.send(JSON.stringify({type:`check-exports`}))}async _applyVirtualUpdates(e){let t=this.#i;if(!t)throw Error(`Miniflare env runner should be initialized before updating modules.`);let n={};for(let[t,r]of Object.entries(e))r!==null&&(n[t]=await this.#j(t,r));await b;let r={...t.sources,...n},i=sa(r,oa(Object.keys(r))),a=D(r,Object.keys(e),i);for(let r of Object.keys(e))Object.hasOwn(n,r)?(t.sources[r]=n[r],t.removed.delete(r)):Object.hasOwn(t.sources,r)&&(delete t.sources[r],t.removed.add(r));for(let e of a)t.versions.set(e,++t.version);aa(t),this.#d&&Q.get(this.#d)===this.#c&&Q.delete(this.#d)}_handleMessage(e){e?.event===`worker-exports`?this.#E(e):super._handleMessage(e)}_hasRuntime(){return!!this.#e}_runtimeType(){return`miniflare`}_resolveConditions(){return this.#h}async _closeRuntime(){if(!this.#e)return;this.#l&&=(this.#l.send(JSON.stringify({type:`shutdown`})),this.#l.close(),void 0);let e=this.#c;e?(e.refCount--,e.refCount<=0&&(this.#d&&Q.get(this.#d)===e&&Q.delete(this.#d),await this.#e.dispose())):await this.#e.dispose(),this.#e=void 0}async#w(){let e=await this.#e.dispatchFetch(`http://localhost`+lr,{headers:{[sr]:this.#C}}),t=await e.text().catch(()=>``);if(!e.ok)throw Error(`Failed to establish WebSocket IPC channel (${e.status}: ${t})`);try{return JSON.parse(t).exportTypes}catch{}}#T(e){if(this.#a&&G(e))return this.#a.update(ti(e))}#E(e){if(this.closed||this.#s||this.#o)return;let t=this.#T(e.exportTypes);t?this.#s=this.#P(t).catch(e=>{this.closed||console.error(`[env-runner]`,e)}).finally(()=>{this.#s=void 0}):this.#D(e.warnings)}#D(e){let t=this.#a;if(!t||!Array.isArray(e))return;let n=e.join(`
`);n&&n!==t.warnings&&console.warn(`[env-runner] Worker exports:
  - `+e.join(`
  - `)),t.warnings=n}async#O(){return this.#S=await w({name:`miniflare`,option:`miniflare`,value:this.#S,expect:`Miniflare`,required:!0,hint:'MiniflareEnvRunner cannot run without it (`import * as miniflare from "miniflare"`).'}),this.#S}#k(){this.#M().catch(e=>{console.error(`Miniflare runner init error:`,e),this.close(e)})}async upgrade(e){if(!this.#e||this.closed){e.node.socket.destroy();return}let t=await this.#e.unsafeGetDirectURL(),n=new URL(t);try{await S({host:n.hostname,port:Number(n.port)},e.node.req,e.node.socket,e.node.head)}catch{}}async#A(){let e=this._data?.virtual??{},t={};for(let[n,r]of Object.entries(e))t[n]=await this.#j(n,r);return t}async#j(e,t){let n=N(e,t),r=typeof t==`string`?t:t.source;switch(n){case`module-typescript`:case`commonjs-typescript`:return{source:k(e,r,await da(),{requirement:`on the host (workerd does not parse TypeScript)`,remedy:`upgrade Node.js`}),format:n===`module-typescript`?`module`:`commonjs`};case`jsx`:case`tsx`:throw A(e,n,`workerd`)}return{source:r,format:n}}async#M(){let t=await this.#O(),r=await ii(t),i=this._data?.entry,a=await this.#A(),s=ia({...a});this.#i=s;let{options:l,configFile:d,exports:f}=await K({wrangler:this.#g,env:this.#_,entryPath:i,configPath:this.#v,wranglerModule:this.#x,envFiles:this.#y}),m=this.#t.compatibilityFlags||[],g=oi(l?.compatibilityFlags||[],m),v=this.#t.unsafeDirectSockets||[],y={modules:!0,...this.#g&&!ci(this.#t)?{defaultPersistRoot:li(d,typeof this.#g==`string`?this.#g:this.#v)}:void 0,...l,...this.#t,compatibilityDate:ai([this.#t.compatibilityDate,this.#b===`latest`?r:this.#b,l?.compatibilityDate],r),compatibilityFlags:g,unsafeDirectSockets:[{host:`127.0.0.1`,port:0},...v]};if(l)for(let[e,t]of Object.entries(l)){let n=this.#t[e];G(t)&&G(n)&&(y[e]={...t,...n})}let x={runner:this};if(i&&!y.script&&!y.scriptPath){typeof y.compatibilityDate==`string`&&y.compatibilityDate>=`2026-11-17`&&!g.includes(`new_module_registry`)&&!g.includes(`legacy_module_registry`)&&(y.compatibilityFlags=[...g,`legacy_module_registry`]);let r=s.keyOf(i)??s.keyOf(p(i)),a=r!==void 0,l=a?$(r)??r:p(i),d=u(l)?l:p(`__env_runner_virtual_entry__.mjs`),m=c(d),v=typeof this.#f==`object`?this.#f:{},S=typeof this.#f==`string`?{}:er({options:y,wranglerExports:f,explicit:v}),C=this.#f!==!1&&typeof this.#f!=`string`,w=C&&Object.keys(S).length===0;C&&await b;let T=C?dr(a?M(r,s.sources[r]):di(l)):{},E=y.durableObjects,D=y.additionalUnboundDurableObjects,k=G(E)?E:{},A=new Set(Object.values(k).map(tr)),N=m+`/__env_runner_wrapper.mjs`,P=typeof this.#f==`string`,F=e=>({...this.#f===!1?{}:e,...S}),I=e=>{let t=F(e),n={...k};for(let r of Object.keys({...v,...w&&e})){let e=ea(r);t[r]===`DurableObject`&&!A.has(r)&&!n[e]&&(n[e]=r)}Object.keys(n).length>0?y.durableObjects=n:E===void 0&&delete y.durableObjects;let r=w?[]:Object.keys(t).filter(e=>!(e in S)&&t[e]===`DurableObject`).map(e=>({className:e}));r.length>0?y.additionalUnboundDurableObjects=[...Array.isArray(D)?D:[],...r]:D===void 0?delete y.additionalUnboundDurableObjects:y.additionalUnboundDurableObjects=D;let i=cr(a?ra(l):l,{dynamicOnly:!0,captureErrors:this.#p,exports:typeof this.#f==`string`?this.#f:t,configuredExports:Object.keys(w?t:S),nodeCompat:!y.compatibilityFlags.includes(`no_nodejs_compat`),crossws:this.#m,crosswsServer:to||=_(`crossws/server`,{from:import.meta.url,conditions:[`workerd`,`import`],try:!0})});return P?y.modules=[{type:`ESModule`,path:N,contents:i}]:(y.script=i,y.scriptPath=N),t},L={stubs:I(T),update:e=>{if(!(P||ni(F(e),L.stubs)))return L.stubs=I(e),ri(t,y)},warnings:``};if(this.#a=L,y.modulesRoot||=`/`,y.unsafeEvalBinding=ar,y.bindings={...G(y.bindings)?y.bindings:{},[or]:this.#C},y.serviceBindings={...y.serviceBindings||{},[ir]:async e=>{try{let t=await e.json();x.runner._handleMessage(t)}catch{}return new Response(null,{status:204})}},(this.#n||this._plugins)&&!y.modulesRules&&!t.convertV4MiniflareOptions&&!P&&(y.modulesRules=[{type:`ESModule`,include:[`.ts`,`.tsx`,`.jsx`,`.mts`,...this._plugins?[`.cts`]:[]].map(e=>`**/*${e}`)}]),!y.unsafeModuleFallbackService){let t=o(d),r=s,i=this.#n,a=()=>x.runner._plugins,l=this.#h,f=(e,t)=>la(e,r.versions,e=>r.versionedKeyOf(e,t)),m=(e,t)=>{let{source:n}=e;switch(e.format){case`module`:return{esModule:f(n,t)};case`commonjs`:return{commonJsModule:n,namedExports:ro(n)};case`json`:return{json:n};case`text`:return{text:n};case`bytes`:return{esModule:j(`bytes`,n)};case`wasm`:return{wasm:Array.from(n)}}},g=async(e,t)=>{if(t.moduleType!==`ts`)return t.code;let n=await da();if(typeof n!=`function`)throw TypeError(`[env-runner] "${e}" is still TypeScript after its plugins, which needs \`module.stripTypeScriptTypes\` on the host: upgrade Node.js or compile it in a plugin.`);return n(t.code)},v=async(e,t)=>{if(t.moduleType===`json`)return{esModule:ee(e,t.code)};let n=await g(e,t);return ie(e,n)===`module`?{esModule:f(n,void 0)}:{commonJsModule:n,namedExports:ro(n)}},S=/* @__PURE__ */ new Map,C=(e,t)=>{let n=t?.message||String(t);return console.error(n),Response.json({name:e,esModule:`throw new Error(${JSON.stringify(n)});`})};y.unsafeUseModuleFallbackService=!0;let w=/* @__PURE__ */ new Map,T=/* @__PURE__ */ new Map,E=/* @__PURE__ */ new Map,D=Promise.all([no(),b]);y.unsafeModuleFallbackService=async s=>{await D;let y=new URL(s.url),b=y.searchParams.get(`specifier`),x=y.searchParams.get(`rawSpecifier`),k=y.searchParams.get(`referrer`)||``;if(!b)return new Response(null,{status:404});let A=b.split(`?`)[0]||b,j=x?.split(`?`)[0],M=s.headers.get(`x-resolve-method`)===`require`?`require`:`import`,N=A.startsWith(`/`)?A.slice(1):A,P=k.startsWith(`/`)?k.slice(1):k,F=w.get(P),I=[j,A,N].find(e=>e!==void 0&&Object.hasOwn(r.sources,e))??(j?r.keyOf(j,F):void 0)??r.keyOf(A);if(I!==void 0){let e=b.includes(`?`)?b.slice(b.indexOf(`?`)):``,t=$(I);if(t&&j?.startsWith(`file:`)&&A!==t&&A.includes(`file:`)){let n=Buffer.from(ra(t)+e,`utf8`).toString(`latin1`);return new Response(null,{status:301,headers:{location:n}})}let n=N+e;return t&&w.set(n,t),Response.json({name:n,...m(r.sources[I],t)})}let L=b.includes(`?`)?b.slice(b.indexOf(`?`)):``,R=(A.startsWith(`/`)?A.slice(1):A)+L,z=r.versionedKeyOf(j||A,F),ae=z===void 0?void 0:r.versions.get(z),oe=O(ne(b,ae)),B,V,H=!1,U=!1,W=a(),G=x?ne(x,ae):N+oe,K=async e=>{if(W)try{let t=G.startsWith(`file:`)?h(re(G))+O(G):G;if(!W.resolveFilter(t,e))return;let n=await W.resolveId(t,S.get(P)??F,{fallback:e});if(!n||n.external)return;let i=n.id,a=re(i),o=u(a)?r.keyOf(a):void 0,s=o===void 0?void 0:$(o);if(s){let e=te(ra(s)+O(i),b);return new Response(null,{status:301,headers:{location:Buffer.from(e,`utf8`).toString(`latin1`)}})}if(u(a))return V=i,H=!0,a;let c=await W.load(i);return S.set(R,i),Response.json({name:R,...await v(i,c)})}catch(e){return C(R,e)}},q=T.get(b);if(q)T.delete(b),B=q.path,V=q.id,H=q.id!==void 0;else if(M===`require`&&j?.startsWith(`node:`)&&b===j+uo)return Response.json({name:b,esModule:es(j)});else{let e=await K(!1);if(e instanceof Response)return e;B=e}let J=j||A;if(B===void 0){if(J.startsWith(`file://`))try{B=h(J)}catch{return new Response(null,{status:404})}else if(j&&!j.startsWith(`.`)&&!j.startsWith(`/`)&&!u(j)){let e=F,n=e?o(e):t;if(j.startsWith(`cloudflare:`))return new Response(null,{status:404});if(j.startsWith(`node:`)){if(M===`require`){let e=j+uo;return new Response(null,{status:301,headers:{location:e}})}return new Response(null,{status:404})}try{B=_(j,{from:e||d,conditions:[...l,M],try:!0})||n.resolve(j)}catch{let e=await K(!0);if(e instanceof Response)return e;if(e===void 0){let e=A.startsWith(`/`)?A.slice(1):A;return Response.json({name:e,esModule:`export default undefined;`})}B=e}U=!0}else{let e=F||(k.startsWith(`/`)?k:`/`+k),n=c(e),r=j||A;if(r.startsWith(`.`)){if(B=p(n,r),M===`require`&&!ui(B))try{B=o(e).resolve(r),U=!0}catch{}}else if(j&&u(j)&&!j.startsWith(`/`))B=j;else if(A.startsWith(`/`))B=A;else try{B=t.resolve(r)}catch{let e=await K(!0);if(e===void 0)return new Response(null,{status:404});if(e instanceof Response)return e;B=e}}}if(!H&&W&&!e(B)){let e=await K(!0);if(e instanceof Response)return e;B=e??B}if(U||H){let e=ra(B);if(A!==e){let t=H?te(e+O(V),b):e+L;return T.set(t,{path:B,id:H?V:void 0}),new Response(null,{status:301,headers:{location:Buffer.from(t,`utf8`).toString(`latin1`)}})}}if(i)try{let e=await i(B);if(e?.code)return w.set(R,B),Response.json({name:R,esModule:f(e.code,B)})}catch{}let Y;try{Y=n(B,`utf8`)}catch{}let se=a(),X=V??B+oe,ce=se?.filter(X,void 0,H),Z,le;if(Y===void 0&&!ce)return new Response(null,{status:404});if(w.set(R,B),X!==B&&S.set(R,X),ce){try{let e=B,t=await se.load(X,()=>{if(Y===void 0)throw Error(`Cannot find module "${e}"`);return Y},{resolved:H});if(t?.moduleType===`json`)return Response.json({name:R,esModule:ee(e,t.code)});Z=t&&await g(X,t)}catch(e){return C(R,e)}if(Z===void 0&&Y===void 0)return new Response(null,{status:404})}return Z===void 0&&B.endsWith(`.json`)?Response.json({name:R,json:Y.replace(/^\uFEFF/,``)}):Z===void 0&&B.endsWith(`.wasm`)?Response.json({name:R,wasm:Array.from(n(B))}):(Z===void 0?(Y=Y,le=B.endsWith(`.mjs`)||!B.endsWith(`.cjs`)&&lo(Y)):(Y=Z,le=ie(B,Y)===`module`),le?Response.json({name:R,esModule:f(Y,B)}):Response.json({name:R,commonJsModule:Y,namedExports:ao(B,Y,[...l,`require`],E)}))}}}if(this.#u&&i){this.#d=ta(i,{...this.#t,_exportConditions:this.#h,_exports:this.#f,_crossws:this.#m,_plugins:!!this._plugins,_virtual:E(a)});let e=Q.get(this.#d);e&&(this.#e=e.mf,e.refCount++,this.#c=e,e.ipc.runner=this,this.#C=e.ipcToken,this.#i=e.virtual,this.#a=e.workerExports)}this.#e||(this.#e=new t.Miniflare(ri(t,y)),await this.#e.ready,this.#u&&this.#d&&(this.#c={mf:this.#e,refCount:1,virtual:s,ipc:x,ipcToken:this.#C,workerExports:this.#a},Q.set(this.#d,this.#c))),await this.#F(),await this.#N()}async#N(){let e=await this.#e.unsafeGetDirectURL();this.closed||this._handleMessage({address:{host:e.hostname,port:Number(e.port)}})}async#P(e){this.#l&&=(this.#l.send(JSON.stringify({type:`shutdown`})),this.#l.close(),void 0),this.#o=e;try{await this.#e.setOptions(e),await this.#F()}catch(e){throw Error(`Failed to restart Miniflare for the changed Worker exports (reloadModule() retries).`,{cause:e})}this.#o=void 0,this.closed||await this.#N()}async#F(){let e=this.#T(await this.#w());e&&(await this.#e.setOptions(e),await this.#w());let t=await this.#e.dispatchFetch(`http://localhost`+lr,{headers:{upgrade:`websocket`,[sr]:this.#C}}),n=t.webSocket;if(!n){let e=await t.text().catch(()=>``);throw Error(`Failed to establish WebSocket IPC channel (${t.status}: ${e})`)}n.accept(),this.#l=n,n.addEventListener(`message`,e=>{try{let t=JSON.parse(e.data);this._handleMessage(t)}catch{}})}};function dr(e){let t={},n,r;if(!e)return t;try{[n,r]=x(e)}catch{return t}let i=/* @__PURE__ */ new Map;for(let t of n)if(t.type===`static`&&t.specifier===`cloudflare:workers`){let n=e.slice(t.importStart,t.importEnd);for(let[,e,t]of n.matchAll(/\b(DurableObject|WorkerEntrypoint|WorkflowEntrypoint)(?:\s+as\s+([\w$]+))?/g))i.set(t??e,e)}for(let n of r){if(n.type!==`direct`||n.typeOnly||n.name==="default"||!n.localName)continue;let r=ei(e,n.localName,i);r&&(t[n.name]=r)}return t}function ei(e,t,n,r=/* @__PURE__ */ new Set){let i=function(e,t){let n=t.replace(/[$()*+.?[\\\]^{|}]/g,`\\$&`);return RegExp(`(?:(?<![\\w$])class\\s+${n}|(?<![\\w$.])${n}\\s*=\\s*class(?:\\s+(?!extends\\b)[\\w$]+)?)(?![\\w$])([^{]*)\\{`).exec(e)?.[1]}(e,t);if(i===void 0)return;let a=/\bextends\s+(?:[\w$]+\.)*([\w$]+)/.exec(i)?.[1];if(!a)return`DurableObject`;let o=n.get(a)??a;if(dn(o))return o;r.add(t);let s=r.has(a)?void 0:ei(e,a,n,r);return s===void 0?Object.hasOwn(globalThis,a)&&typeof globalThis[a]==`function`?null:`DurableObject`:s}function ti(e){let t={};for(let[n,r]of Object.entries(e))dn(r)&&(t[n]=r);return t}function ni(e,t){let n=Object.keys(e);return n.length===Object.keys(t).length&&n.every(n=>e[n]===t[n])}function ri(e,t){if(!e.convertV4MiniflareOptions)return t;let{defaultPersistRoot:n,...r}=t;return e.convertV4MiniflareOptions({resourcePersistencePath:n,...r})}async function ii(e){if(typeof e.supportedCompatibilityDate==`string`)return e.supportedCompatibilityDate;try{let e=[process.cwd()+`/`,import.meta.url],t=_(`miniflare`,{from:e,try:!0}),n=_(`workerd`,{from:t||e}),{compatibilityDate:r}=await import(g(n).href);if(!si(r))return;let i=(/* @__PURE__ */ new Date()).toISOString().slice(0,10);return r>i?i:r}catch{}}function ai(e,t){let n=e.find(e=>typeof e==`string`&&e)??t;return n&&t&&si(n)&&si(t)&&n>t?(console.warn(`[env-runner] compatibility date "${n}" is newer than the installed workerd supports; falling back to "${t}".`),t):n}function oi(e,t){let n=e=>e===`nodejs_compat`?`no_nodejs_compat`:e===`no_nodejs_compat`?`nodejs_compat`:void 0,r=[...e.filter(e=>!t.includes(n(e))),...t],i=r.includes(`no_nodejs_compat`)?[]:[`nodejs_compat`];return[.../* @__PURE__ */ new Set([...i,...r])]}function si(e){return/^\d{4}-\d{2}-\d{2}$/.test(e)}function ci(e){return Object.keys(e).some(e=>e===`defaultPersistRoot`||e===`resourcePersistencePath`||e.endsWith(`Persist`))}function li(e,t){let n=e??(t?p(t):void 0);return d(n?c(n):process.cwd(),`.wrangler/state/v3`)}function ui(e){try{return i(e).isFile()}catch{return!1}}function di(e){try{return n(e,`utf8`)}catch{}}function ea(e){return e.replace(/([a-z0-9])([A-Z])/g,`$1_$2`).toUpperCase()}function ta(e,t){let n={};for(let[e,r]of Object.entries(t))typeof r!=`function`&&(n[e]=r);return`${p(e)}::${JSON.stringify(n)}`}const na=process.platform===`win32`;function $(e){if(na&&/^\/[A-Za-z]:\//.test(e)&&(e=e.slice(1)),e.startsWith(`file:`))try{return h(e)}catch{return}return u(e)?p(e):void 0}function ra(e){return na&&/^[A-Za-z]:[\\/]/.test(e)?`/`+e.replaceAll(`\\`,`/`):e}function ia(e){return aa({sources:e,removed:/* @__PURE__ */ new Set,versions:/* @__PURE__ */ new Map,version:0})}function aa(e){let t=Object.keys(e.sources);return e.keyOf=oa(t),e.versionedKeyOf=e.removed.size>0?oa([...t,...e.removed]):e.keyOf,e}function oa(e){let t=new Set(e),n=/* @__PURE__ */ new Map;for(let e of t){let t=$(e);t!==void 0&&n.set(t,e)}return(e,r)=>{let i=e.split(`?`)[0];if(t.has(i))return i;if(n.size===0)return;let a=/^\.\.?\//.test(i)?r&&p(c(r),i):$(i);return a?n.get(a):void 0}}function sa(e,t){let n=/* @__PURE__ */ new Map;for(let[r,{source:i,format:a}]of Object.entries(e)){if(a!==`module`)continue;let e=$(r);for(let{specifier:a}of ca(i)??[]){let i=t(a,e);if(i!==void 0&&i!==r){let e=n.get(i);e||n.set(i,e=/* @__PURE__ */ new Set),e.add(r)}}}return n}function ca(e){let t;try{[t]=x(e)}catch{return}let n=[];for(let e of t)typeof e.specifier!=`string`||e.type===`dynamic`&&e.glob||n.push({specifier:e.specifier,end:e.type===`dynamic`?e.end-1:e.end});return n}function la(e,t,n){if(t.size===0)return e;let r=ca(e);if(!r)return e;let i=``,a=0;for(let{specifier:o,end:s}of r){let r=n(o),c=r===void 0?void 0:t.get(r);c&&(i+=e.slice(a,s)+(o.includes(`?`)?`&`:`?`)+`v=${c}`,a=s)}return i+e.slice(a)}let ua;function da(){return ua??=import(`node:module`).then(e=>e.stripTypeScriptTypes)}let eo,to;function no(){return eo||=v()}function ro(e){try{return io(y(e).exports)}catch{return[]}}function io(e){return[...e].filter(e=>e!=="default"&&e!=="__esModule")}function ao(e,t,n,r){let i=/* @__PURE__ */ new Set,a=/* @__PURE__ */ new Set,o=(e,t)=>{a.add(e);for(let e of t?.exports||[])i.add(e);for(let e of t?.reexports||[])a.has(e)||o(e,so(e,n,r))};return o(e,oo(e,t,n)),io(i)}function oo(e,t,n){let r;try{r=y(t)}catch{return}let i=[];for(let t of r.reexports){let r=co(t,e,n);r&&u(r)&&/\.c?js$/.test(r)&&i.push(r)}return{exports:r.exports,reexports:i}}function so(e,t,r){if(r.has(e))return r.get(e);let i;try{let r=n(e,`utf8`);(e.endsWith(`.cjs`)||!lo(r))&&(i=oo(e,r,t))}catch{}return/[/\\]node_modules[/\\]/.test(e)&&r.set(e,i),i}function co(e,t,n){try{if(!e.startsWith(`.`)&&!u(e)){let r=_(e,{from:t,conditions:n,try:!0});if(r)return r}return o(t).resolve(e)}catch{}}function lo(e){try{return x(e)[3]}catch{return/\b(import\s|import\(|export\s|export\{|import\.meta\b)/.test(e)}}const uo=`?__require`;function es(e){let t=JSON.stringify(e),n=JSON.stringify(`No such module ${t}.`);return[`import * as __mod__ from ${t};`,`export * from ${t};`,`let __default__;`,`try { __default__ = __mod__.default ?? __mod__; } catch { throw new Error(${n}); }`,`export default __default__;`,``].join(`
`)}export{ur as MiniflareEnvRunner};