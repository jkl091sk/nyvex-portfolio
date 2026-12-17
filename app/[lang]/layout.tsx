import {LANGS,Lang} from "../../lib/content";
import FX from "../../components/FX";
import Header from "../../components/Header";
export const dynamicParams=false;
export const generateStaticParams=()=>LANGS.map(lang=>({lang}));
export default async function Layout({children,params}:{children:React.ReactNode;params:Promise<{lang:string}>}){const {lang}=await params;return <><FX/><Header l={lang as Lang}/>{children}</>}