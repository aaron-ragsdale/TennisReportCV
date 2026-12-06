const {app,BrowserWindow,Menu,shell,dialog,session}=require('electron');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
let server,win,origin;
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.mjs':'application/javascript','.wasm':'application/wasm','.json':'application/json','.onnx':'application/octet-stream','.bin':'application/octet-stream','.gz':'application/gzip','.png':'image/png','.svg':'image/svg+xml','.css':'text/css'};
const allowedPages=new Set(['index.html','analysis.html','scouting.html','tennis-core.js','coding-studio.js','desktop-env.js']);
function serve(req,res){
 let url;try{url=new URL(req.url,origin||'http://127.0.0.1');}catch{return res.writeHead(400).end()}
 if(req.method!=='GET'&&req.method!=='HEAD')return res.writeHead(405).end();
 let name;try{name=decodeURIComponent(url.pathname).replace(/^\/+/, '')||'index.html'}catch{return res.writeHead(400).end()}
 if(name.includes('\\')||name.split('/').some(p=>p==='..'||p==='.'||p===''))return res.writeHead(403).end();
 let base=root,rel=name;
 if(name.startsWith('vendor/')){base=path.join(root,'node_modules');rel=name.slice(7);if(!/^(@tensorflow\/tfjs\/dist\/|@tensorflow-models\/(coco-ssd|pose-detection)\/dist\/|onnxruntime-web\/dist\/|tesseract.js\/dist\/|tesseract.js-core\/)/.test(rel))return res.writeHead(403).end()}
 else if(name.startsWith('models/')){base=path.join(app.getPath('userData'),'models');rel=name.slice(7);if(!/^[\w./-]+\.(onnx|json|bin|gz)$/.test(rel))return res.writeHead(403).end();if(!fs.existsSync(path.join(base,rel)))base=path.join(root,'models')}
 else if(!allowedPages.has(name))return res.writeHead(404).end();
 let file=path.resolve(base,rel);if(!file.startsWith(base+path.sep))return res.writeHead(403).end();
 let stat;try{stat=fs.statSync(file);if(!stat.isFile())throw Error()}catch{return res.writeHead(404).end()}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Content-Length':stat.size,'X-Content-Type-Options':'nosniff','Cache-Control':'no-cache'});
 if(req.method==='HEAD')return res.end();fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res)
}
async function startServer(){
 // Fixed origin preserves IndexedDB across restarts. Do not attach to an unrelated process on port collision.
 server=http.createServer(serve);await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(43187,'127.0.0.1',resolve)});origin='http://127.0.0.1:43187';
}
function createWindow(){win=new BrowserWindow({width:1440,height:960,minWidth:850,minHeight:600,backgroundColor:'#0c1511',webPreferences:{contextIsolation:true,nodeIntegration:false,sandbox:true,webSecurity:true,partition:'persist:tennisreportcv'}});
 win.webContents.setWindowOpenHandler(({url})=>{if(/^https:\/\//.test(url))shell.openExternal(url);return {action:'deny'}});
 win.webContents.on('will-navigate',(event,url)=>{if(new URL(url).origin!==origin){event.preventDefault();if(/^https:\/\//.test(url))shell.openExternal(url)}});
 win.loadURL(origin+'/index.html');
}
app.whenReady().then(async()=>{try{fs.mkdirSync(path.join(app.getPath('userData'),'models'),{recursive:true});await startServer();let ses=session.fromPartition('persist:tennisreportcv');ses.setPermissionRequestHandler((_wc,_permission,callback)=>callback(false));Menu.setApplicationMenu(Menu.buildFromTemplate([{label:'TennisReportCV',submenu:[{label:'Empirical data',click:()=>win?.loadURL(origin+'/index.html')},{label:'Coding studio',click:()=>win?.loadURL(origin+'/analysis.html')},{label:'Scouting',click:()=>win?.loadURL(origin+'/scouting.html')},{type:'separator'},{label:'Open local models folder',click:()=>shell.openPath(path.join(app.getPath('userData'),'models'))},{label:'Open app data folder',click:()=>shell.openPath(app.getPath('userData'))},{type:'separator'},{role:'quit'}]},{label:'Edit',submenu:[{role:'undo'},{role:'redo'},{role:'cut'},{role:'copy'},{role:'paste'},{role:'selectAll'}]},{label:'View',submenu:[{role:'reload'},{role:'toggleDevTools'},{role:'togglefullscreen'},{role:'resetZoom'},{role:'zoomIn'},{role:'zoomOut'}]}]));createWindow()}catch(e){dialog.showErrorBox('TennisReportCV could not start',e.message);app.quit()}});
app.on('activate',()=>{if(origin&&BrowserWindow.getAllWindows().length===0)createWindow()});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit()});
app.on('before-quit',()=>server?.close());
