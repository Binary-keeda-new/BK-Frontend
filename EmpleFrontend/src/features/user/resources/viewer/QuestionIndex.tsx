"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import type { InterviewQuestion } from "../types/interviewQuestion";
import { searchQuestions } from "./content";
import styles from "./viewer.module.css";

interface Props {
  questions: InterviewQuestion[];
  query: string;
  onQuery: (query: string) => void;
  active: number;
  onSelect: (number: number) => void;
  onClose: () => void;
}

export default function QuestionIndex({ questions, query, onQuery, active, onSelect, onClose }: Props) {
  const list = useRef<HTMLUListElement>(null);
  const matches = searchQuestions(questions, query);

  // Open with the current question in view (without scrolling anything but the list).
  useEffect(() => {
    const element = list.current;
    const item = element?.querySelector<HTMLElement>("[aria-current]");
    if (element && item) element.scrollTop = item.offsetTop - element.offsetTop - element.clientHeight / 3;
  }, []);

  return (
    <nav className={styles.index} aria-label="Question index" onKeyDown={(event) => event.key === "Escape" && onClose()}>
      <div className={styles.indexHead}>
        <input
          type="search"
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && matches[0] && onSelect(matches[0].number)}
          placeholder="Search number or title"
          aria-label="Search questions"
        />
        <button type="button" onClick={onClose} aria-label="Close question index"><X size={16} /></button>
      </div>
      {matches.length ? (
        <ul ref={list} className={styles.indexList}>
          {matches.map((entry) => (
            <li key={entry.number}>
              <button type="button" onClick={() => onSelect(entry.number)} aria-current={entry.number === active ? "true" : undefined}>
                <span>{entry.number}.</span>
                <span>{entry.title}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.indexEmpty}>No question matches “{query}”.</p>
      )}
    </nav>
  );
}
