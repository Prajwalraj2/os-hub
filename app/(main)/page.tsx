/**
 * Root route
 *
 * There is no separate marketing home page — landing on "/" takes the user
 * straight to the Projects explorer.
 */

import { redirect } from "next/navigation";

export default function HomePage() {
  redirect("/explore");
}
