import { useState } from "react";
import QueryBoundary from "../components/molecules/QueryBoundary";
import JobCard from "../components/organisms/JobCard";
import { useJobs, useSendOffer } from "../hooks/queries";

export default function JobBoardPage() {
  const query = useJobs(); // polling كل 10 ثوانٍ
  const sendOffer = useSendOffer();
  const [sent, setSent] = useState([]);

  const send = (job) => sendOffer.mutate({ jobId: job.id }, { onSuccess: () => setSent((s) => [...s, job.id]) });

  return (
    <>
      <div className="mb-5 flex items-center gap-2.5 rounded-2xl bg-accent px-4.5 py-3 font-extrabold">
        <span className="size-2.5 rounded-full bg-green-600 shadow-[0_0_0_4px_rgba(22,163,74,.25)]" />
        الحساب متصل ونشط الآن{query.data && ` • يوجد ${query.data.length} طلبات قريبة في نطاق 3 كم`}
      </div>
      <QueryBoundary query={query} height={300}>
        {(jobs) => (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {jobs.length ? jobs.map((job) => (
              <JobCard key={job.id} job={job} price={job.suggested} onPriceChange={() => {}}
                onSend={() => send(job)} sending={sendOffer.isPending && sendOffer.variables?.jobId === job.id} sent={sent.includes(job.id)} />
            )) : <p className="col-span-full rounded-2xl bg-white p-8 text-center text-muted">لا توجد طلبات متاحة حالياً.</p>}
          </div>
        )}
      </QueryBoundary>
    </>
  );
}
