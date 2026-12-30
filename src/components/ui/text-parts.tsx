export type TextPart = { text: string; isEmphasized: boolean };

/** Texto montado pela API, com os trechos em destaque. */
export function TextParts({ parts }: { parts: TextPart[] }) {
  return parts.map((part, index) =>
    part.isEmphasized ? (
      <strong key={index} className="text-sand">
        {part.text}
      </strong>
    ) : (
      <span key={index}>{part.text}</span>
    ),
  );
}
