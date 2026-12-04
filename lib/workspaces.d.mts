export type Row=Record<string,string|number>;
export type Column={key:string;label:string;format:string};
export type Workspace={title:string;description:string;group:string;status:string;measure:string;measureLabel:string;measureFormat:string;columns:Column[];rows:Row[];metrics:(rows:Row[])=>{label:string;value:string;detail:string}[]};
export const workspaces:Record<string,Workspace>;
export function filterRows(rows:Row[],query:string,statusKey:string,status:string):Row[];
export function groupTotals(rows:Row[],group:string,measure:string):{name:string;value:number}[];
export function formatValue(value:string|number|undefined,format?:string):string;
export function exportRows(rows:Row[],columns:Column[]):string;
