import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('.',import.meta.url))
const out=resolve(root,process.argv[2]||'web/dist')
const files=['SourceSans3-LICENSE.md','SourceSerif4-LICENSE.md','ajv/LICENSE','echarts/LICENSE','echarts/NOTICE','echarts/licenses/LICENSE-d3','react/LICENSE','react-dom/LICENSE','scheduler/LICENSE','tslib/CopyrightNotice.txt','tslib/LICENSE.txt','vite/LICENSE.md','zrender/LICENSE']
const read=name=>readFileSync(resolve(root,'notices',name),'utf8')
mkdirSync(out,{recursive:true})
writeFileSync(resolve(out,'sources.txt'),read('sources.txt'))
writeFileSync(resolve(out,'notices.txt'),files.map(name=>name+'\n\n'+read(name)).join('\n\n'))
