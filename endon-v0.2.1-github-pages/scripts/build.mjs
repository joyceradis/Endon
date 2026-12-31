import {mkdirSync,cpSync,rmSync} from "node:fs";
rmSync("dist",{recursive:true,force:true});mkdirSync("dist");
for(const p of ["index.html","app","modules","core","ingestion","evidence"])cpSync(p,"dist/"+p,{recursive:true});
