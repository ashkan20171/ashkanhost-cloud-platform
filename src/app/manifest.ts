import type { MetadataRoute } from 'next';
export default function manifest(): MetadataRoute.Manifest {
  return { name:'AshkanHost — Smart Cloud Hosting', short_name:'AshkanHost', description:'Premium hosting, domains, infrastructure, security, billing and AI in one control plane.', start_url:'/fa', display:'standalone', orientation:'portrait-primary', background_color:'#070b16', theme_color:'#0b1020', lang:'fa', dir:'rtl', icons:[{src:'/icons/icon-192.svg',sizes:'192x192',type:'image/svg+xml',purpose:'any maskable'},{src:'/icons/icon-512.svg',sizes:'512x512',type:'image/svg+xml',purpose:'any maskable'}] };
}
