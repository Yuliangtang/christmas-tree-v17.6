const fs=require('fs'),esbuild=require('esbuild');
const read=file=>fs.readFileSync(file,'utf8');
const font=fs.readFileSync('node_modules/@fontsource/great-vibes/files/great-vibes-latin-400-normal.woff2').toString('base64');
const style=read('style.css').replace('FONTDATA',font);
const bundle=esbuild.buildSync({entryPoints:['app.js'],target:['es2020'],format:'iife',bundle:true,write:false,minify:true,charset:'utf8',legalComments:'inline'}).outputFiles[0].text;
const credits=['Adapted from https://github.com/Hwescon/christmas-tree-v17.6 (Grand Luxury Tree v17.6.5-m, e9968a1).','Three.js',read('node_modules/three/LICENSE'),'Great Vibes',read('node_modules/@fontsource/great-vibes/LICENSE')].join('\n');
const html=read('page.html').replace('/*STYLES*/',()=>style).replace('/*APP*/',()=>bundle.replace(/<\/script/gi,'<\\/script')).replace('</body>',()=>'<!--\n'+credits.replace(/--/g,'—')+'\n-->\n</body>');
fs.writeFileSync('index.html',html);
console.log('HTML',Buffer.byteLength(html),'bytes');
