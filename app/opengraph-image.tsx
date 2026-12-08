import { ImageResponse } from 'next/og';
export const alt = 'Open Dashboard Kit, reusable React dashboards and visual builder';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default function OpenGraph() {
  return new ImageResponse(<div style={{display:'flex', width:'100%', height:'100%', background:'#18152a', color:'#fff', padding:80, flexDirection:'column', justifyContent:'center', gap:20}}>
    <div style={{color:'#c5b6ff',fontSize:31,fontWeight:700}}>OPEN DASHBOARD KIT</div>
    <div style={{fontSize:73,fontWeight:750,lineHeight:1.05,maxWidth:900}}>Build dashboards you can make your own.</div>
    <div style={{fontSize:31,color:'#e0daef'}}>React templates · Visual builder · Data integrations</div>
  </div>, size);
}
