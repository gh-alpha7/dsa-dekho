import {makeProject} from '@motion-canvas/core';
import scene from './ep/scene?scene';
import {Stream} from './stream';
export default makeProject({name:'dsa-dekho',scenes:[scene],plugins:[{name:'stream',exporters:()=>[Stream]} as any]});
