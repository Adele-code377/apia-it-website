// src/components/Quiz/Quiz.jsx
import { useEffect, useRef, useState } from "react";
import { QUIZ_QUESTIONS } from "../../utils/constants";
import "./Quiz.css";

const RESULTS = [
  { min: 4, text: "Sans faute. Venez nous aider à transmettre ces réflexes !" },
  { min: 2, text: "Bon début. L’esprit critique, ça s’entraîne." },
  { min: 0, text: "Ces idées reçues piègent beaucoup de monde. Vous les connaissez maintenant." },
];

export const Quiz = () => {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const statementRef = useRef(null);
  const hasMoved = useRef(false);

  const isDone = index === QUIZ_QUESTIONS.length;
  const question = QUIZ_QUESTIONS[index];
  const isCorrect = answer !== null && answer === question?.answer;

  // Le bouton cliqué disparaît : le focus passe à la question suivante.
  useEffect(() => {
    if (hasMoved.current) statementRef.current?.focus();
  }, [index]);

  const reply = (value) => {
    setAnswer(value);
    if (value === question.answer) setScore((current) => current + 1);
  };

  const goTo = (nextIndex) => {
    hasMoved.current = true;
    setAnswer(null);
    setIndex(nextIndex);
    if (nextIndex === 0) setScore(0);
  };

  if (isDone) {
    return (
      <div className="quiz">
        <p className="quiz__statement" ref={statementRef} tabIndex={-1}>
          {score} sur {QUIZ_QUESTIONS.length}
        </p>
        <p className="quiz__explanation">
          {RESULTS.find((result) => score >= result.min).text}
        </p>
        <button type="button" className="quiz__choice" onClick={() => goTo(0)}>
          Recommencer
        </button>
      </div>
    );
  }

  return (
    <div className="quiz">
      <p className="quiz__progress">
        Question {index + 1} sur {QUIZ_QUESTIONS.length}
      </p>
      <p className="quiz__statement" ref={statementRef} tabIndex={-1}>
        {question.statement}
      </p>

      {answer === null && (
        <div className="quiz__choices">
          <button type="button" className="quiz__choice" onClick={() => reply(true)}>
            Vrai
          </button>
          <button type="button" className="quiz__choice" onClick={() => reply(false)}>
            Faux
          </button>
        </div>
      )}

      <div aria-live="polite">
        {answer !== null && (
          <p className="quiz__explanation">
            <strong>
              {isCorrect ? "Bien vu" : "Raté"}, c’est{" "}
              {question.answer ? "vrai" : "faux"}.
            </strong>{" "}
            {question.explanation}
          </p>
        )}
      </div>

      {answer !== null && (
        <button
          type="button"
          className="quiz__choice"
          onClick={() => goTo(index + 1)}
        >
          {index + 1 < QUIZ_QUESTIONS.length
            ? "Question suivante"
            : "Voir mon score"}
        </button>
      )}
    </div>
  );
};
