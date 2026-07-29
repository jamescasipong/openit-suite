// import 'server-only'
"use server"
import apiInstance from "@/lib/api/axios";
import { cookies } from "next/headers";
import { cache } from "react";

export const getUser = cache(async () => {
  const cookie = (await cookies()).toString();
  // const session = await decrypt(cookie)
  try {
    const session = await apiInstance.get("/auth/session", {
      headers: {
        Cookie: cookie,
      },
    });

    console.log("session", session.data);

    return session.data;
  } catch (e) {
    console.log(e);

    return null;
  }
});




// import { cookies } from 'next/headers'
// // import { decrypt } from '@/app/lib/session'
// import { redirect } from 'next/navigation'
// import { cache } from 'react'

// export const verifySession = cache(async () => {
//   const cookie = (await cookies()).get('session')?.value
// //   const session = await decrypt(cookie)

//   if (!session?.userId) {
//     redirect('/login')
//   }

//   return { isAuth: true, userId: session.userId }
// })
