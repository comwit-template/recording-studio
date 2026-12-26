import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import GearPage from "@/services/app/page/gear";

export const metadata = buildMetadata({ title: "장비", description: "녹음실별 기본 마이크 수량과 마이크·카메라 추가 요금을 확인하세요.", path: "/gear" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <GearPage />
    </Suspense>
  );
}
