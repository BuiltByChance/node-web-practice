module.exports = function handler(lookup) {
  return async (req,res) => {
    const id = req.url.split('/').at(-1);
    let stock;
    try { stock = await lookup(id); }
    catch { stock = null; }
    res.writeHead(stock ? 200 : 404,{'Content-Type':'application/json'});
    res.end(JSON.stringify(stock ? {id,stock} : {error:'missing'}));
  };
};
