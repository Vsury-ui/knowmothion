import {readFile,writeFile,mkdir} from 'node:fs/promises';
const [,,base='sample',source='storyboards/water-cycle-revision.json',name='revision']=process.argv;
for(const n of [base,name])if(!/^[a-z0-9-]+$/.test(n))throw Error('Invalid output name');
const timeline=JSON.parse(await readFile(`public/generated/${base}/timeline.json`,'utf8'));const revised=JSON.parse(await readFile(source,'utf8'));
if(revised.scenes.length!==timeline.scenes.length)throw Error('Scene count changed: regenerate narration');
for(let i=0;i<timeline.scenes.length;i++){const old=timeline.scenes[i],next=revised.scenes[i];if(old.id!==next.id||old.narration!==next.narration)throw Error('Narration or scene order changed: regenerate narration');Object.assign(old,{heading:next.heading,label:next.label,template:next.template});}
timeline.title=revised.title;await mkdir(`public/generated/${name}`,{recursive:true});await writeFile(`public/generated/${name}/timeline.json`,JSON.stringify(timeline,null,2));console.log('Visual revision prepared using original audio and timing.');
