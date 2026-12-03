export type SecurityEvent = { id:string; type:string; title:string; detail:string; severity:'low'|'medium'|'high'; time:string; status:string };
export const securityEvents: SecurityEvent[] = [
 {id:'SEC-1042',type:'Authentication',title:'Successful admin sign-in',detail:'Admin session established from a trusted device.',severity:'low',time:'2 min ago',status:'Reviewed'},
 {id:'SEC-1041',type:'Rate limit',title:'Repeated login attempts',detail:'5 failed attempts were blocked within 60 seconds.',severity:'high',time:'18 min ago',status:'Blocked'},
 {id:'SEC-1040',type:'Permission',title:'Role permission changed',detail:'Support Manager permissions were updated.',severity:'medium',time:'1 hour ago',status:'Reviewed'},
 {id:'SEC-1039',type:'Session',title:'Session revoked',detail:'A customer session was revoked by an administrator.',severity:'medium',time:'3 hours ago',status:'Completed'}
];
export const securityStats = { score:92, activeSessions:18, blockedRequests:37, mfaCoverage:74 };
