import Icon from '../../../shared/ui/Icon';

export default function AssessmentQuiz({
  assessment,
  question,
  index,
  answers,
  answeredCount,
  secondsLeft,
  draftStatus,
  language,
  text,
  optionText,
  onIndexChange,
  onAnswer,
  onConfirm,
}) {
  const position = text.question
    .replace('{current}', index + 1)
    .replace('{total}', assessment.questions.length);
  const time =
    secondsLeft === null
      ? '--:--'
      : `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`;
  const multiple = question.type === 'multiple_select';
  const textAnswer = question.type === 'short_answer' || question.type === 'fill_in_blank';
  return (
    <section className="assessment-workspace">
      <header>
        <div>
          <span>{position}</span>
          <strong>{text.answered.replace('{count}', answeredCount)}</strong>
          <time className={secondsLeft !== null && secondsLeft < 60 ? 'is-urgent' : ''}>
            <Icon name="clock" size={14} />
            {text.timeLeft}: {time}
          </time>
        </div>
        <div
          className="assessment-track"
          role="progressbar"
          aria-label={position}
          aria-valuenow={index + 1}
          aria-valuemin="1"
          aria-valuemax={assessment.questions.length}
        >
          <span style={{ width: `${((index + 1) / assessment.questions.length) * 100}%` }} />
        </div>
        <small>
          <Icon name="bookmark" size={13} />
          {draftStatus === 'saving' ? text.saving : text.saved}
        </small>
      </header>
      <div className="assessment-layout">
        <nav aria-label={text.questions}>
          {assessment.questions.map((item, questionIndex) => (
            <button
              type="button"
              key={item.id}
              className={`${questionIndex === index ? 'is-current' : ''} ${answers[item.id] !== undefined ? 'is-answered' : ''}`}
              aria-current={questionIndex === index ? 'step' : undefined}
              onClick={() => onIndexChange(questionIndex)}
            >
              {questionIndex + 1}
              <span>{answers[item.id] !== undefined ? '✓' : ''}</span>
            </button>
          ))}
        </nav>
        <article className="assessment-question">
          <span>{language === 'ar' ? question.topicAr : question.topic}</span>
          <h1 id="assessment-title">{language === 'ar' ? question.promptAr : question.prompt}</h1>
          <fieldset>
            <legend className="sr-only">
              {language === 'ar' ? question.promptAr : question.prompt}
            </legend>
            {textAnswer ? (
              <label className="assessment-text-answer">
                <input
                  type="text"
                  value={answers[question.id] || ''}
                  onChange={(event) => onAnswer(question.id, event.target.value, false)}
                  maxLength={1000}
                  autoComplete="off"
                />
              </label>
            ) : question.options.map((_, optionIndex) => (
              <label
                key={optionIndex}
                className={multiple ? ((answers[question.id] || []).includes(optionIndex) ? 'is-selected' : '') : answers[question.id] === optionIndex ? 'is-selected' : ''}
              >
                <input
                  type={multiple ? 'checkbox' : 'radio'}
                  name={question.id}
                  checked={multiple ? (answers[question.id] || []).includes(optionIndex) : answers[question.id] === optionIndex}
                  onChange={() => onAnswer(question.id, optionIndex, multiple)}
                />
                <span>{String.fromCharCode(65 + optionIndex)}</span>
                <strong>{optionText(question, optionIndex)}</strong>
              </label>
            ))}
          </fieldset>
        </article>
      </div>
      <footer>
        <button
          type="button"
          className="button button-secondary"
          disabled={index === 0}
          onClick={() => onIndexChange(index - 1)}
        >
          {text.previous}
        </button>
        {index < assessment.questions.length - 1 ? (
          <button
            type="button"
            className="button button-primary"
            onClick={() => onIndexChange(index + 1)}
          >
            {text.next}
            <Icon name="arrow" size={16} className="directional-icon" />
          </button>
        ) : (
          <button type="button" className="button button-primary" onClick={onConfirm}>
            {text.submit}
            <Icon name="check" size={16} />
          </button>
        )}
      </footer>
    </section>
  );
}
