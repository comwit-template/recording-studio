import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Location from "@/services/app/page/files";

export const metadata = buildMetadata({ title: "파일 받기", description: "녹음 파일을 보내는 날과 지우는 날, 받는 방법을 날짜로 보여 드려요.", path: "/files" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Location />
    </Suspense>
  );
}
