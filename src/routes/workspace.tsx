import {createFileRoute} from '@tanstack/react-router';
import {TeacherWorkspace} from '@/components/TeacherWorkspace';
export const Route=createFileRoute('/workspace')({head:()=>({meta:[
 {title:'Teacher Workspace — EduPlan AI'},
 {name:'description',content:'Organize NCERT teaching plans, lessons and classroom materials in your private EduPlan workspace.'},
 {property:'og:title',content:'Teacher Workspace — EduPlan AI'},
 {property:'og:description',content:'Organize NCERT teaching plans, lessons and classroom materials in your private EduPlan workspace.'},
 {property:'og:type',content:'website'},
 {name:'twitter:card',content:'summary'},
 {name:'robots',content:'noindex,nofollow'},
]}),component:TeacherWorkspace});
