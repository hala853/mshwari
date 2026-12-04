import { useEffect, useRef, useState } from "react";
import { Send, ImagePlus } from "lucide-react";
import Avatar from "../components/atoms/Avatar";
import Button from "../components/atoms/Button";
import Input from "../components/atoms/Input";
import QueryBoundary from "../components/molecules/QueryBoundary";
import Card from "../components/ui/Card";
import { fmt } from "../constants";
import { useConversations, useMessages, useSendMessage } from "../hooks/queries";
import { cx, sub } from "../styles";

const QUICK = ["+ إرسال صورة الفاتورة", "• إرسال رقم الدور"];
const bubbleBase = "max-w-[420px] rounded-2xl px-3.5 py-2.5 text-[14.5px]";

function Bubble({ m }) {
  if (m.type === "image") return <div className={cx(bubbleBase, "bg-mist")}><img src={m.image} alt="مرفق من المحادثة" className="max-h-64 max-w-full rounded-xl object-contain"/>{m.text && <p className="mt-2">{m.text}</p>}<small className="block text-[11px] text-gray-500">{m.time}</small></div>;
  if (m.type === "ticket") return <div className={cx(bubbleBase, "bg-accent font-bold")}>{m.text}</div>;
  if (m.type === "invoice")
    return (
      <div className={cx(bubbleBase, "bg-mist")}>
        <div className="mb-1.5 rounded-xl border-2 border-primary bg-white px-4 py-3.5 text-center">
          <b className="block">{m.text}</b><span className="text-[13px] text-muted">المجموع المعتمد: {fmt(m.total)}</span>
        </div>
        <small className={sub}>تم إرفاق الفاتورة الكتابية للدفع</small>
      </div>
    );
  return (
    <div className={cx(bubbleBase, m.from === "me" ? "rounded-ee-sm bg-primary text-white" : "rounded-es-sm bg-mist")}>
      {m.text}<small className="block text-[11px] opacity-70">{m.time}</small>
    </div>
  );
}

export default function ChatPage() {
  const conversations = useConversations();
  const [activeId, setActiveId] = useState(null);
  const [text, setText] = useState("");
  const [image, setImage] = useState("");
  const bottom = useRef(null);

  const currentId = activeId ?? conversations.data?.[0]?.id;
  const messages = useMessages(currentId);
  const send = useSendMessage(currentId);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.data?.length]);

  const submit = (e) => {
    e.preventDefault();
    const value = text.trim();
    if (!value && !image) return;
    send.mutate({ text: value, image: image || undefined }, { onSuccess: () => { setText(""); setImage(""); } });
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
        <div className="flex flex-wrap gap-2 px-3 pb-2.5 sm:px-5">
          {QUICK.map((q) => <button key={q} type="button" onClick={() => setText(q.replace(/^[+•] /, ""))} className="rounded-full border-[1.5px] border-line bg-mist px-3.5 py-1 text-[13px] font-bold">{q}</button>)}
        </div>
        {send.isError && <p role="alert" className="px-6 text-sm text-danger">{send.error.message}</p>}
        {image && <div className="mx-5 mb-2 flex items-center gap-2 text-xs text-[#6857f5]"><img src={image} alt="معاينة المرفق" className="h-12 w-12 rounded-lg object-cover"/>تم إرفاق صورة <button type="button" onClick={()=>setImage("")} className="font-bold">إزالة</button></div>}
        <form onSubmit={submit} className="flex gap-2 px-3 pb-4 pt-3 sm:gap-2.5 sm:px-5 sm:pb-5">
          <label className="grid shrink-0 cursor-pointer place-items-center rounded-xl border border-line px-3 text-primary" title="إرفاق صورة"><ImagePlus size={19}/><input type="file" accept="image/*" hidden onChange={(e)=>{const file=e.target.files?.[0];if(!file)return;if(file.size>3*1024*1024){alert("حجم الصورة يجب ألا يتجاوز 3MB");return;}const reader=new FileReader();reader.onload=()=>setImage(String(reader.result));reader.readAsDataURL(file);}}/></label>
          <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="اكتب رسالتك الفورية هنا..." />
          <Button type="submit" disabled={send.isPending || (!text.trim() && !image)}><Send size={16} /> إرسال</Button>
        </form>
      </Card>
    </div>
  );
}
