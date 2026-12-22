import {ObjectMetaField} from '@motion-canvas/core';
export class Stream{static meta(){return new ObjectMetaField('Headless stream',{});}static id='stream';static displayName='Headless stream';
 static async create(){return new Stream();}
 async handleFrame(c:HTMLCanvasElement){await (window as any).__frame(c.toDataURL('image/jpeg',.95).slice(23));}
 async stop(){}}
