"use client";

import { useEffect } from "react";
import { Button } from "@/components/button";
import { MessagePage } from "@/components/message-page";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <MessagePage
      title="This page did not load"
      text="Check your internet and try again."
    >
      <Button onClick={() => retry()}>Try again</Button>
    </MessagePage>
  );
}
