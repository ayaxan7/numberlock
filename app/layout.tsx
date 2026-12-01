sed: --: No such file or directory
import type { Metadata } from 'next'; import './globals.css';
export const metadata:Metadata={title:'NumberLock Ledger',description:'Voice-operated ledger for small businesses'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
