import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Location from "@/services/app/page/files";

export const metadata = buildMetadata({ title: "파일 받기", description: "편집 방식과 보관 기간에 따른 녹음 파일 발송일과 삭제일을 확인하세요.", path: "/files" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Location />
    </Suspense>
  );
}
