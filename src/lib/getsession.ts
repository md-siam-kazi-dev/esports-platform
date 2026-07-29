import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function  GetSession() {
  const session : any  = await auth.api.getSession({
    headers: await headers(),
  });
  console.log(session)
  if(session.user.role != "admin"){
    redirect('/hfhfh')
  }
}