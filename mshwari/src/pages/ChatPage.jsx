import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api";
import Avatar from "../components/atoms/Avatar";
import Button from "../components/atoms/Button";
import Input from "../components/atoms/Input";
import QueryBoundary from "../components/molecules/QueryBoundary";
import Card from "../components/ui/Card";
import { useConversations, useMessages, useSendMessage } from "../hooks/queries";
import { cx, sub } from "../styles";

const bubbleBase = "max-w-[420px] rounded-2xl px-3.5 py-2.5 text-[14.5px]";

function Bubble({ m }) {
  const [info, setInfo] = useState("");
  const show = () => api.getMessage(m.id).then((d) => setInfo(new Date(d.createdAt ?? Date.now()).toLocaleString("ar"))).catch((e) => setInfo(e.message));
  return (
    <button type="button" onClick={show} className={cx(bubbleBase, "text-start", m.from === "me" ? "rounded-ee-sm bg-primary text-white" : "rounded-es-sm bg-mist")}>
      {m.text}<small className="block text-[11px] opacity-70">{info || m.time}</small>
    </button>
  );
}

export default function ChatPage() {
  const conversations = useConversations();
  const [activeId, setActiveId] = useState(null);
  const [text, setText] = useState("");
  const bottom = useRef(null);

  const currentId = activeId ?? conversations.data?.[0]?.id;
  const messages = useMessages(currentId);
  const conversation = useQuery({ queryKey: ["conversation", currentId], queryFn: () => api.getConversation(currentId), enabled: !!currentId });
  const send = useSendMessage(currentId);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.data?.length]);

  const submit = (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    send.mutate({ text: value }, { onSuccess: () => setText("") });
  };

  if (conversations.isPending) return <div className="h-40 animate-pulse rounded-2xl bg-line" />;
  if (!conversations.data?.length) return <Card><Card.Body className="py-12 text-center text-muted">لا توجد محادثات حالياً. ستظهر المحادثة بعد قبول كابتن لأحد طلباتك.</Card.Body></Card>;

  return (
    <div className="grid min-w-0 grid-cols-1 items-start gap-3 sm:gap-4 md:grid-cols-[minmax(240px,300px)_minmax(0,1fr)]">
      <Card>
        <Card.Title>المحادثات المباشرة</Card.Title>
        <Card.Body className="flex flex-col gap-2">
          <QueryBoundary query={conversations} height={140}>
            {(list) => list.map((c) => (
              <button key={c.id} onClick={() => setActiveId(c.id)} className={cx("flex w-full items-center gap-2.5 rounded-xl p-2.5 text-start", c.id === currentId ? "bg-soft" : "bg-mist")}>
                <Avatar initials={c.initials} size={38} tone={c.id === currentId ? "primary" : "soft"} />
                <span><b className="block text-sm">{c.name}</b><small className={sub}>{c.last}</small></span>
              </button>
            ))}
          </QueryBoundary>
        </Card.Body>
      </Card>

      <Card className="flex min-h-[min(68dvh,560px)] min-w-0 flex-col">
        <Card.Title>{conversations.data?.find((c) => c.id === currentId)?.name ?? "المحادثة"}</Card.Title>
        <div className="flex max-h-[min(52dvh,440px)] min-h-[220px] flex-1 flex-col gap-2.5 overflow-y-auto px-3 py-3 sm:px-5 sm:py-4">
          <QueryBoundary query={messages} height={240}>
            {(list) => list.map((m) => <div key={m.id} className={cx("flex", m.from === "me" ? "justify-start" : "justify-end")}><Bubble m={m} /></div>)}
          </QueryBoundary>
          <div ref={bottom} />
        </div>
        {conversation.isError && <p className="px-6 text-sm text-danger">{conversation.error.message}</p>}
        {send.isError && <p role="alert" className="px-6 text-sm text-danger">{send.error.message}</p>}
        <form onSubmit={submit} className="flex gap-2 px-3 pb-4 pt-3 sm:gap-2.5 sm:px-5 sm:pb-5">
          <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="اكتب رسالتك الفورية هنا..." />
          <Button type="submit" disabled={send.isPending || !text.trim()}><Send size={16} /> إرسال</Button>
        </form>
      </Card>
    </div>
  );
}
