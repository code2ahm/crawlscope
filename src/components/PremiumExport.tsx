"use client";

import { useRef } from "react";
import {
  Crown,
  LockKeyhole,
  FileText,
  FileJson,
  FileCode2,
  Printer,
  X,
} from "lucide-react";
import styles from "./PremiumExport.module.css";

export function PremiumExport() {
  const modal = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        aria-haspopup="dialog"
        aria-label="Export report, Premium coming soon"
        onClick={() => modal.current?.showModal()}
      >
        <LockKeyhole size={15} />
        Export
      </button>
      <dialog
        ref={modal}
        className={styles.dialog}
        aria-labelledby="premium-title"
        aria-describedby="premium-description"
        onClick={(event) => {
          if (event.target === event.currentTarget) modal.current?.close();
        }}
      >
        <div className={styles.content}>
          <button
            type="button"
            aria-label="Close"
            className={styles.close}
            onClick={() => modal.current?.close()}
          >
            <X size={17} />
          </button>
          <div className={styles.banner}>
            <span>
              <Crown size={27} />
            </span>
          </div>
          <div className={styles.copy}>
            <strong>
              Premium <i /> Coming soon
            </strong>
            <h2 id="premium-title">Report exports</h2>
            <p id="premium-description">
              Downloadable reports are coming to CrawlScope Premium. You can
              still explore every finding and recommended fix for free.
            </p>
            <ul>
              {(
                [
                  [Printer, "Print / PDF"],
                  [FileText, "Markdown"],
                  [FileCode2, "HTML"],
                  [FileJson, "JSON"],
                ] as const
              ).map(([Icon, name]) => (
                <li key={name}>
                  <Icon size={16} />
                  {name}
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="primary"
              onClick={() => modal.current?.close()}
            >
              Back to report
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
