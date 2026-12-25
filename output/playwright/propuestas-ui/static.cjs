const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
http.createServer((req,res)=>{const name=req.url.slice(1).split('?')[0]
if(!/^(?:[dm][0-2]\.html|ficha\.html|style\.css|(?:taller|bus)\.png|static\/charts\.js|inter\.woff2|manrope\.woff2)$/.test(name)){res.writeHead(404);res.end();return}
const type=({'.html':'text/html; charset=utf-8','.css':'text/css','.js':'application/javascript','.woff2':'font/woff2','.png':'image/png'})[path.extname(name)]
res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store'})
fs.createReadStream(path.join(__dirname,name)).pipe(res)
}).listen(39751,'127.0.0.1',()=>console.log('Mockups OK'))