import { redirect } from "next/navigation";

// La landing vive en fazseller.com. Aquí entramos directo a la app.
export default function Home() {
  redirect("/dashboard");
}
