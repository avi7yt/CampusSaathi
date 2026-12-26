import type { Metadata } from "next";
import Link from "next/link";
import { buttonClass } from "@/components/button";
import { MessagePage } from "@/components/message-page";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <MessagePage
      title="This page is not here"
      text="The link may be old, or we may still be building this part of the site. You can still see every mess."
    >
      <Link href="/messes" className={buttonClass()}>
        See all messes
      </Link>
    </MessagePage>
  );
}
