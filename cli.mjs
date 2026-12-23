import {readFile, writeFile, mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {plan} from './src/planner.mjs';
import {render} from './src/render.mjs';

const [input,out,...extra] = process.argv.slice(2);
if (!input || !out || extra.length) {
  console.error('Usage: node cli.mjs INPUT.json OUTPUT_DIRECTORY'); process.exitCode = 2;
} else {
  try {
    const report = plan(JSON.parse(await readFile(input,'utf8')));
    await mkdir(out,{recursive:true});
    await writeFile(join(out,'plan.json'), JSON.stringify(report,null,2)+'\n');
    await writeFile(join(out,'index.html'), render(report));
    const {requested,scheduled,missing,free} = report.totals;
    console.log(`Requested: ${requested}; scheduled: ${scheduled}; missing before deadline: ${missing}; unused capacity: ${free}. Unit: 30 minutes.`);
  } catch (error) {
    console.error('StudyLoad:',error.message); process.exitCode = 1;
  }
}
