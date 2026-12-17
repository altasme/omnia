import { parseMarkdown } from "../../lib/markdown";
export function Prose({ markdown }: { markdown: string }) {
  const blocks = parseMarkdown(markdown).filter((b) => b.type !== "h1");
  return (
    <div className="max-w-3xl space-y-4 text-[1.0625rem]">
      {blocks.map((b, i) =>
        b.type === "h2" ? <h2 key={i} className="!mt-10 text-3xl md:text-3xl">{b.text}</h2>
        : b.type === "li" ? <li key={i} className="ml-5 list-disc">{b.text}</li>
        : <p key={i}>{b.text}</p>)}
    </div>
  );
}
