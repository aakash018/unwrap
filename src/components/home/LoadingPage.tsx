// What Home and a gift's or invitation's own page show while their data
// loads: the lantern band right away (the glass bar is the (account)
// layout's, so it stays), and soft grey shapes where the cards will be.

import Banner from "./Banner";
import { CARD } from "./styles";

const BAR = "animate-pulse rounded-md bg-line";

export default function LoadingPage() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <Banner />
      <main className="mx-auto max-w-[1200px] px-5 pt-9 pb-24 sm:px-8 sm:pt-11">
        <div className="h-4 w-32 rounded-md bg-white/15" />
        <div className="mt-3 h-10 w-64 max-w-full rounded-lg bg-white/15" />
        <div className="mt-8 flex flex-wrap items-start gap-6 sm:mt-16">
          <div className={`${CARD} min-w-0 flex-[999_1_600px] p-6`}>
            <div className="flex gap-7">
              <div className={`${BAR} hidden h-[210px] w-[150px] rounded-xl sm:block`} />
              <div className="flex-1 space-y-3 pt-2">
                <div className={`${BAR} h-3 w-28`} />
                <div className={`${BAR} h-7 w-2/3`} />
                <div className={`${BAR} h-3 w-1/2`} />
                <div className={`${BAR} mt-6 h-16 w-full rounded-[14px]`} />
              </div>
            </div>
          </div>
          <div className={`${CARD} min-w-0 flex-[1_1_300px] space-y-4 p-6`}>
            <div className={`${BAR} h-4 w-24`} />
            <div className={`${BAR} h-12 w-full`} />
            <div className={`${BAR} h-12 w-full`} />
          </div>
        </div>
      </main>
    </div>
  );
}
