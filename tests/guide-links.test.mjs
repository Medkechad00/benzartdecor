import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createRequire} from 'node:module';import ts from 'typescript';
const require=createRequire(import.meta.url);
function source(name,dependencies={}){
 const code=ts.transpileModule(fs.readFileSync('lib/'+name+'.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 const module={exports:{}};new Function('require','module','exports',code)(id=>dependencies[id]??require(id),module,module.exports);return module.exports;
}
const {guideContentSchema}=source('guide-content',{'./languages':source('languages')});
test('Liens éditoriaux : contenu trilingue valide, destinations externes et actives refusées',()=>{
 const copy=JSON.parse(fs.readFileSync('lib/quote-guide-copy.json','utf8'));
 for(const value of Object.values(copy))assert.equal(guideContentSchema.safeParse(value.content).success,true);
 for(const href of ['javascript:alert(1)','data:text/html,test','https://example.test/','//example.test/','/\\example.test/','/%2f%2fexample.test/','#x" onclick="alert(1)']){
  const content=structuredClone(copy.fr.content);content.sections[0].links=[{label:'Lien de recette',href}];assert.equal(guideContentSchema.safeParse(content).success,false,href);
 }
 const content=structuredClone(copy.fr.content);content.sections[0].links=Array.from({length:9},()=>({label:'Lien',href:'/guides/'}));assert.equal(guideContentSchema.safeParse(content).success,false);
});
