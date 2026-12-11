import { notFound } from "next/navigation";

/** any unknown path under /ru or /kz → the localized 404 */
export default function Rest() {
  notFound();
}
