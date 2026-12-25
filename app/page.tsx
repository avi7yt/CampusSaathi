import { siteConfig } from "@/lib/config";

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center px-4">
      <h1 className="text-4xl sm:text-5xl">{siteConfig.name}</h1>
    </main>
  );
}
