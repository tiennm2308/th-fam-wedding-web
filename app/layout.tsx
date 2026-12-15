import type { Metadata } from "next"; import "./globals.css";
export const metadata: Metadata = {title:"Lời Hẹn — Một đời, một người",description:"Thiệp cưới, kỷ niệm và những lời yêu thương.",icons:{icon:"/favicon.svg"}};
export default function RootLayout({children}:{children:React.ReactNode}) {return <html lang="vi"><body>{children}</body></html>}