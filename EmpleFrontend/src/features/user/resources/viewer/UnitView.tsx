import { Fragment } from "react";
import type { Inline, Unit } from "./content";
import imageSizes from "./image-sizes.json";
import styles from "./viewer.module.css";

function Text({ parts }: { parts: Inline[] }) {
  return (
    <>
      {parts.map((part, i) => {
        if (part.kind === "text") return <Fragment key={i}>{part.text}</Fragment>;
        if (part.kind === "code") return <code key={i} className={styles.inlineCode}>{part.text}</code>;
        const Tag = part.kind === "bold" ? "strong" : "em";
        return <Tag key={i}><Text parts={part.children} /></Tag>;
      })}
    </>
  );
}

const indented = (indent: number) => (indent ? { marginLeft: `${Math.min(indent, 8) * 0.6}em` } : undefined);

// Recorded pixel sizes (checked against the files by content.test.ts) reserve each image's space.
const SIZES = imageSizes as unknown as Record<string, [number, number] | undefined>;

function DocumentImage({ src, caption, alt }: { src: string; caption: string; alt: string }) {
  const size = SIZES[src];
  return (
    <figure className={styles.figure}>
      {size ? (
        // eslint-disable-next-line @next/next/no-img-element -- the document keeps the source file
        <img src={src} alt={alt} width={size[0]} height={size[1]} loading="lazy" decoding="async" draggable={false} />
      ) : (
        <div className={styles.missing}>Image unavailable</div>
      )}
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}

export default function UnitView({ unit }: { unit: Unit }) {
  switch (unit.kind) {
    case "note":
      return <p className={styles.note}>{unit.text}</p>;
    case "question":
      return (
        <div className={styles.question}>
          <span className={styles.number}>{unit.number}.</span>
          <div>
            <h2>{unit.text}</h2>
            {unit.companies.length > 0 && <p className={styles.companies}>{unit.companies.join(" · ")}</p>}
          </div>
        </div>
      );
    case "label":
      return <div className={styles.label}>{unit.text}</div>;
    case "heading":
      return <h3 className={styles.heading}><Text parts={unit.inline} /></h3>;
    case "para":
      return <p className={styles.para} style={indented(unit.indent)}><Text parts={unit.inline} /></p>;
    case "item":
      return (
        <div className={styles.item} style={indented(unit.indent)}>
          <span>{unit.marker}</span>
          <div><Text parts={unit.inline} /></div>
        </div>
      );
    case "code":
      return (
        <div className={`${styles.code} ${unit.first ? styles.codeFirst : ""} ${unit.last ? styles.codeLast : ""}`} style={indented(unit.indent)}>
          {unit.first && unit.lang ? <span className={styles.lang}>{unit.lang}</span> : null}
          <pre>{unit.lines.join("\n")}</pre>
        </div>
      );
    case "table":
      return (
        <div style={indented(unit.indent)}>
        <table className={styles.table}>
          <thead>
            <tr>{unit.header.map((cell, i) => <th key={i}><Text parts={cell} /></th>)}</tr>
          </thead>
          <tbody>
            {unit.rows.map((row, i) => (
              <tr key={i}>{row.map((cell, j) => <td key={j}><Text parts={cell} /></td>)}</tr>
            ))}
          </tbody>
        </table>
        </div>
      );
    case "images":
      return (
        <div className={styles.images}>
          {unit.images.map((image) => <DocumentImage key={image.alt} {...image} />)}
        </div>
      );
    case "space":
      return <div className={styles.space} />;
  }
}
