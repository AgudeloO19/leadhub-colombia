import type { Proposal } from "@/lib/types";
import styles from "./lead.module.css";

interface ProposalViewProps {
  readonly proposal: Proposal;
  readonly businessName: string;
}

export function ProposalView({ proposal, businessName }: ProposalViewProps) {
  return (
    <article className={styles.proposalDoc}>
      <p className="eyebrow">Propuesta para {businessName}</p>
      <p className={styles.summary}>{proposal.summary}</p>

      <h3 className={styles.subTitle}>Lo que encontramos</h3>
      <ul className={styles.reasons}>
        {proposal.diagnosis.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <h3 className={styles.subTitle}>Qué proponemos</h3>
      <ol className={styles.solutions}>
        {proposal.solutions.map((solution) => (
          <li key={solution.title} className={styles.solution}>
            <h4>{solution.title}</h4>
            <p>{solution.description}</p>
            <p className={styles.price}>
              <strong>{solution.price}</strong> · {solution.timeline}
            </p>
          </li>
        ))}
      </ol>

      <p className={styles.nextStep}>{proposal.nextStep}</p>
      <p className="muted no-print" style={{ fontSize: "0.75rem" }}>
        Generada con {proposal.generatedBy === "claude" ? "Claude" : "plantilla"} el{" "}
        {new Date(proposal.generatedAt).toLocaleString("es-CO")}
      </p>
    </article>
  );
}
