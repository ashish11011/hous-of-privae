import { getStoreSession } from "@/lib/auth/store-session";
import Link from "next/link";
import React from "react";

const page = async () => {
  const session = await getStoreSession();

  if (!session) {
    return (
      <div className="text-red-500">
        You must be logged in <Link href="/auth/login">Login</Link>
      </div>
    );
  }

  return (
    <div>
      only admin
      <br />
      {JSON.stringify(session.user)}
      <br />
    </div>
  );
};

export default page;
