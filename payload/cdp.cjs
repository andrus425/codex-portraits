const fs = require('node:fs');
const path = require('node:path');
async function connect(profile) {
  const port = Number(fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split(/\r?\n/)[0]);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Invalid isolated debug port');
  const origin = `http://127.0.0.1:${port}`;
  const list = await (await fetch(origin + '/json/list', {signal:AbortSignal.timeout(3000)})).json();
  return {port, list, async target(target) {
    const url = new URL(target.webSocketDebuggerUrl);
    if (!['127.0.0.1','localhost','[::1]'].includes(url.hostname) || Number(url.port) !== port) throw Error('Refusing non-local debugger');
    const ws = new WebSocket(url);
    await new Promise((ok,no) => {ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',no,{once:true});});
    let id = 0;
    const waiting = new Map();
    ws.addEventListener('message', e => {
      const m = JSON.parse(e.data), p = waiting.get(m.id);
      if (!p) return;
      waiting.delete(m.id); clearTimeout(p.timer);
      m.error ? p.reject(Error(JSON.stringify(m.error))) : p.resolve(m.result);
    });
    ws.addEventListener('close', () => {
      for (const p of waiting.values()) {clearTimeout(p.timer);p.reject(Error('Debugger disconnected'));}
      waiting.clear();
    });
    return {
      send(method, params={}) {
        return new Promise((resolve,reject) => {
          const n = ++id;
          const timer = setTimeout(() => {waiting.delete(n);reject(Error('CDP timeout: '+method));},10000);
          waiting.set(n,{resolve,reject,timer});
          ws.send(JSON.stringify({id:n,method,params}));
        });
      },
      async eval(expression) {
        const r = await this.send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
        if (r.exceptionDetails) throw Error(r.exceptionDetails.text || 'Renderer evaluation failed');
        return r.result.value;
      },
      close() { ws.close(); },
    };
  }};
}
module.exports = {connect};
