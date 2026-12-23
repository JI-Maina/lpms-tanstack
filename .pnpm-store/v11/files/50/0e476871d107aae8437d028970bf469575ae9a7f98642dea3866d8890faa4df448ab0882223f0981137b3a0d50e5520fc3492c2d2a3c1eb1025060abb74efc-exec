import{resolve as e}from"node:path";import{parseArgs as t}from"node:util";import{serve as n}from"srvx";import{EnvServer as r}from"./_chunks/server.mjs";const{values:i,positionals:a}=t({allowPositionals:!0,options:{runner:{type:`string`,default:`node-process`},port:{type:`string`},host:{type:`string`},watch:{type:`boolean`,short:`w`},help:{type:`boolean`}}}),o=a[0];(i.help||!o)&&(console.log(`\x1B[1mUsage:\x1B[0m env-runner \x1B[36m<entry>\x1B[0m [options]

\x1B[1mOptions:\x1B[0m
  \x1B[33m--runner\x1B[0m <name>  Runner to use (node-worker, node-process, bun-process, self, miniflare) \x1B[2m(default: node-process)\x1B[0m
  \x1B[33m--port\x1B[0m <port>    Port to listen on \x1B[2m(default: 3000)\x1B[0m
  \x1B[33m--host\x1B[0m <host>    Host to bind to \x1B[2m(default: localhost)\x1B[0m
  \x1B[33m-w, --watch\x1B[0m      Watch entry file for changes and auto-reload
  \x1B[33m-h, --help\x1B[0m       Show this help message`),process.exit(+!i.help));const s=i.runner,c=new r({runner:s,entry:e(o),watch:i.watch});c.onReady((e,t)=>{console.log(`[2m➜ Worker ready on ${t?.host}:${t?.port||t?.socketPath}[0m`)}),c.onReload(()=>{console.log(`\x1B[2m↻ Reloading...\x1B[0m`)}),await c.start();const l=n({port:i.port,hostname:i.host,gracefulShutdown:!1,fetch:e=>c.fetch(e),plugins:[await c.wsSrvxPlugin()]});await l.ready();for(let e of[`SIGINT`,`SIGTERM`])process.once(e,async()=>{console.log(`
\x1B[2mShutting down...\x1B[0m`),await c.close(),await l.close(),process.exit(0)});export{};