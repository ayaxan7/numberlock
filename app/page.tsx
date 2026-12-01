import { currentUser } from '@/lib/auth'; import AuthScreen from '@/components/auth-screen'; import Dashboard from '@/components/dashboard';
export const dynamic='force-dynamic';
export default async function Page(){const user=await currentUser();return user?<Dashboard user={user}/>:<AuthScreen/>}
sed: --: No such file or directory
