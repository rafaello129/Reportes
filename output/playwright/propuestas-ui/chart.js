import {createElement as h} from 'react'
import {createRoot} from 'react-dom/client'
import {BarChart,Bar,AreaChart,Area,CartesianGrid,XAxis,YAxis} from 'recharts'
const locationChart=document.getElementById("vis-months")
const viz=(mob)=>{let x=[6,3,13,10,6,9,40,68,27,31,41,121],y=[8,4,11,4,11,8,12,3,2,4,9,8]
const data=x.map((v,i)=>({month:'Ene Feb Mar Abr May Jun Jul Ago Sep Oct Nov Dic'.split(' ')[i],y:v,old:y[i]}))
const axis={axisLine:false,tickLine:false,tick:{fill:'#576f89',fontSize:mob?12:14},tickMargin:7}
return (h(AreaChart,{width:mob?341:693,height:mob?180:220,data,margin:{left:0,right:14,top:10,bottom:0}},h('defs',{},h('linearGradient',{id:'wave',x1:0,y1:0,x2:0,y2:1},h('stop',{stopColor:'#00b69f',stopOpacity:.35}),h('stop',{offset:1,stopColor:'#00b69f',stopOpacity:.015}))),h(CartesianGrid,{vertical:false,stroke:'#dde6ee',strokeDasharray:'4 4'}),h(XAxis,{...axis,dataKey:'month',padding:{left:7,right:2},minTickGap:4}),h(YAxis,{...axis,width:48,ticks:[0,35,70,105,140],domain:[0,140]}),h(Area,{isAnimationActive:false,dataKey:'y',type:'monotone',stroke:'#00ad9a',fill:'url(#wave)',fillOpacity:1,strokeWidth:3,dot:{r:3.6,fill:'white',stroke:'#00ae9c',strokeWidth:2}}),h(Area,{isAnimationActive:false,dataKey:'old',type:'monotone',fill:'none',stroke:'#9670f1',strokeDasharray:'5 5',strokeWidth:2.4})))}

if(locationChart)createRoot(locationChart).render(viz(document.body.classList.contains('mobile')))
const testSeries=[[6,3,13,10,6,9,40,68,27,31,41,121],[2,3,4,3,2,2,10,14,6,7,8,11],[1,0,2,1,2,1,4,11,3,10,6,13],[2,0,3,2,1,1,7,11,5,6,7,32]]
document.querySelectorAll('.tiny').forEach((node,i)=>{
const tint=['#6588fc','#11b39f','#ffae36','#fb6c72'][i]
createRoot(node).render(h(BarChart,{width:103,height:44,data:testSeries[i].map(v=>({v})),barCategoryGap:1,margin:{top:2,bottom:0,left:0,right:0}},h(Bar,{dataKey:'v',isAnimationActive:false,fill:tint,opacity:.89,radius:[2,2,0,0]})))
})