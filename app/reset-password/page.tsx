"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";

export default function Reset() {
  const router = useRouter(); const [pw, setPw] = useState(""); const [err, setErr] = useState("");
  return (
    <div className="mx-auto max-w-sm">
      <h1 className="text-2xl font-semibold">Choose a new password</h1>
      <form className="mt-4 space-y-3" onSubmit={async (e) => { e.preventDefault(); const { error } = await supabaseBrowser().auth.updateUser({ password: pw }); if (error) setErr(error.message); else router.push("/dashboard"); }}>
        <label className="label" htmlFor="p">New password (min. 8 characters)</label><input id="p" type="password" minLength={8} required className="input" value={pw} onChange={(e) => setPw(e.target.value)} />
        {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
        <button className="btn-primary w-full">Update password</button>
      </form>
    </div>
  );
}
