import {bundle} from '@remotion/bundler';import {selectComposition,renderMedia} from '@remotion/renderer';import {readFile,mkdir} from 'node:fs/promises';
const name=process.argv[2]||'sample';if(!/^[a-z0-9-]+$/.test(name))throw Error('Invalid output name');
const timeline=JSON.parse(await readFile(`public/generated/${name}/timeline.json`,'utf8'));await mkdir('output',{recursive:true});
const browserExecutable=process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const serveUrl=await bundle({entryPoint:'src/index.jsx'});const inputProps={timeline};const composition=await selectComposition({serveUrl,id:'Knowmotion',inputProps,browserExecutable});
let lastMark=-1;
await renderMedia({composition,serveUrl,codec:'h264',browserExecutable,outputLocation:`output/${name}.mp4`,inputProps,concurrency:2,onProgress:({progress})=>{const mark=Math.floor(progress*10);if(mark!==lastMark){lastMark=mark;process.stdout.write(`\rRendering ${mark*10}% `)}}});console.log(`\nWrote output/${name}.mp4`);
