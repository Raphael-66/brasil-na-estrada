const fs=require('fs'),vm=require('vm');const J=(process.argv[2]||'/home/user/brasil-na-estrada/jogo')+'/';
const src=(process.env.ARQ||'mapa-dados,rede,relevo,fronteira,dados').split(',').map(f=>fs.readFileSync(J+f+'.js','utf8')).join('\n');
module.exports=vm.runInThisContext('(()=>{const window={};'+src+'\nreturn{REDE,ESTADOS,RIOS,CIDADES,ROTAS}})()');
