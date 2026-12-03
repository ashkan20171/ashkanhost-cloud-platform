export type HostingPlan = {
  slug: string; nameFa: string; nameEn: string; categoryFa: string; categoryEn: string;
  price: number; periodFa: string; periodEn: string; popular?: boolean;
  storage: string; bandwidth: string; websites: number; databases: number; mailboxes: number;
  featuresFa: string[]; featuresEn: string[];
};

export const plans: HostingPlan[] = [
  {slug:'start',nameFa:'Start',nameEn:'Start',categoryFa:'هاست وردپرس',categoryEn:'WordPress Hosting',price:199000,periodFa:'ماهانه',periodEn:'monthly',storage:'10 GB NVMe',bandwidth:'100 GB',websites:1,databases:5,mailboxes:10,featuresFa:['SSL رایگان','بکاپ هفتگی','LiteSpeed','مهاجرت رایگان'],featuresEn:['Free SSL','Weekly backup','LiteSpeed','Free migration']},
  {slug:'business',nameFa:'Business',nameEn:'Business',categoryFa:'هاست وردپرس',categoryEn:'WordPress Hosting',price:399000,periodFa:'ماهانه',periodEn:'monthly',popular:true,storage:'30 GB NVMe',bandwidth:'500 GB',websites:5,databases:20,mailboxes:50,featuresFa:['SSL رایگان','بکاپ روزانه','LiteSpeed','مهاجرت رایگان','Object Cache'],featuresEn:['Free SSL','Daily backup','LiteSpeed','Free migration','Object Cache']},
  {slug:'pro',nameFa:'Pro',nameEn:'Pro',categoryFa:'هاست وردپرس',categoryEn:'WordPress Hosting',price:699000,periodFa:'ماهانه',periodEn:'monthly',storage:'80 GB NVMe',bandwidth:'1 TB',websites:20,databases:50,mailboxes:100,featuresFa:['SSL رایگان','بکاپ روزانه','منابع بیشتر','Object Cache','اولویت پشتیبانی'],featuresEn:['Free SSL','Daily backup','More resources','Object Cache','Priority support']},
  {slug:'cloud-vps',nameFa:'Cloud VPS',nameEn:'Cloud VPS',categoryFa:'سرور ابری',categoryEn:'Cloud VPS',price:799000,periodFa:'ماهانه',periodEn:'monthly',storage:'80 GB NVMe',bandwidth:'2 TB',websites:0,databases:0,mailboxes:0,featuresFa:['2 vCPU','4 GB RAM','IPv4 اختصاصی','کنسول مدیریت'],featuresEn:['2 vCPU','4 GB RAM','Dedicated IPv4','Management console']},
];
