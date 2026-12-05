import { useState } from "react";
import QueryBoundary from "../components/molecules/QueryBoundary";
import JobCard from "../components/organisms/JobCard";
import { useJobs, useRejectJob, useSendOffer } from "../hooks/queries";

export default function JobBoardPage() {
  const query = useJobs(); // polling كل 10 ثوانٍ
  const sendOffer = useSendOffer();
  const reject = useRejectJob();
  const [sent, setSent] = useState([]);

  const send = (job) => sendOffer.mutate({ jobId: job.id }, { onSuccess: () => setSent((s) => [...s, job.id]) });

  return (
    <>
      {(sendOffer.isError || reject.isError) && <p className="mb-3 text-danger">{(sendOffer.error || reject.error).message}</p>}
      <QueryBoundary query={query} height={300}>
        {(jobs) => (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {jobs.length ? jobs.map((job) => (
              <JobCard key={job.id} onReject={() => reject.mutate(job.id)} job={job} price={job.suggested} onPriceChange={() => {}}
                onSend={() => send(job)} sending={sendOffer.isPending && sendOffer.variables?.jobId === job.id} sent={sent.includes(job.id)} />
            )) : <p className="col-span-full rounded-2xl bg-white p-8 text-center text-muted">لا توجد طلبات متاحة حالياً.</p>}
          </div>
        )}
      </QueryBoundary>
    </>
  );
}
