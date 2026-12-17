import type {Metadata} from "next";
import "./globals.css";
export const metadata:Metadata={title:{default:"NYVEX — Dmitriy Savva | Desktop & Web Developer",template:"%s | NYVEX"},description:"Dmitriy Savva — Desktop & Web Developer. Creative development, real solutions.",robots:{index:true,follow:true},icons:{icon:"/brand/nyvex-mark.svg"}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}