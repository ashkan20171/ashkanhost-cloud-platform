'use client';
export default function ErrorPage({reset}:{error:Error & {digest?:string};reset:()=>void}){return <main className="error-page"><div className="error-card"><span className="error-code">!</span><h1>خطایی رخ داد</h1><p>در پردازش این صفحه مشکلی پیش آمد. دوباره تلاش کنید.</p><button className="btn btn-primary" onClick={()=>reset()}>تلاش دوباره</button></div></main>}
