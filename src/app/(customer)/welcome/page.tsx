import { redirect } from "next/navigation";

/**
 * Prompt Requirement: There must be NO separate restaurant welcome screen.
 * Any visit to /welcome redirects immediately to the customer menu.
 */
export default function CustomerWelcomePage() {
  redirect("/menu");
}
