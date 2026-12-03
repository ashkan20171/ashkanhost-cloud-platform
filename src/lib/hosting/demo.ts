export type HostingService = { id:string; name:string; type:string; domain:string; status:'active'|'pending'|'suspended'; plan:string; renews:string; price:string; disk:number; bandwidth:number; cpu:number; databases:number; emails:number; server:string };
export const hostingServices: HostingService[] = [
{id:'srv-1001',name:'WordPress Pro',type:'WordPress Hosting',domain:'example.ir',status:'active',plan:'Pro 20 GB',renews:'1405/10/18',price:'۱۹۹٬۰۰۰ تومان',disk:64,bandwidth:42,cpu:28,databases:8,emails:14,server:'TEH-WP-02'},
{id:'srv-1002',name:'Business Cloud',type:'Cloud Hosting',domain:'ashkan.dev',status:'active',plan:'Business 50 GB',renews:'1405/11/02',price:'۴۹۹٬۰۰۰ تومان',disk:37,bandwidth:61,cpu:44,databases:16,emails:30,server:'TEH-CLOUD-04'},
{id:'srv-1003',name:'Starter Hosting',type:'Linux Hosting',domain:'portfolio.me',status:'pending',plan:'Starter 10 GB',renews:'1405/09/28',price:'۹۹٬۰۰۰ تومان',disk:18,bandwidth:11,cpu:9,databases:3,emails:5,server:'TEH-LNX-07'}];
export const getService=(id:string)=>hostingServices.find(s=>s.id===id);
