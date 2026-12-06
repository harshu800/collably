import { LoadingState } from "@/components/states/LoadingState";

export default function MediaKitLoading() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <LoadingState label="Loading creator media kit" />
    </main>
  );
}
