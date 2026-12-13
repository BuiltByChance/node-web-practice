module.exports = function handler(lookup) {
  return async (req,res) => {
    const send = (status,body) => {
      res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});
      res.end(JSON.stringify(body));
    };
    const path = new URL(req.url,'http://127.0.0.1').pathname;
    const match = /^\/books\/([1-9]\d*)$/.exec(path);
    if (!match) return send(404,{error:'missing'});
    if (req.method !== 'GET') {
      res.setHeader('Allow','GET');
      return send(405,{error:'method'});
    }
    const id = match[1];
    let stock;
    try { stock = await lookup(id); }
    catch { return send(503,{error:'unavailable'}); }
    if (stock === null) return send(404,{error:'missing'});
    return send(200,{id,stock});
  };
};
