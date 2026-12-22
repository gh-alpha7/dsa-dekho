import mcp from '@motion-canvas/vite-plugin';const mc=mcp.default??mcp;
export default {plugins:[mc({project:'./src/project.ts'})],server:{port:5199,hmr:false}};
