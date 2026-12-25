import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Reserve from "@/services/app/page/reserve";

export const metadata = buildMetadata({ title: "예약", description: "손잡이로 사람과 시간, 마이크를 맞추면 들어갈 수 있는 방과 총액이 나와요. 비어 있는 시각에 바로 신청하세요.", path: "/reserve" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Reserve />
    </Suspense>
  );
}
