-- Prevent editing/deleting exam and deck questions from silently erasing
-- student answer and study session history.
ALTER TABLE "attempt_answers" DROP CONSTRAINT "attempt_answers_question_id_fkey";
ALTER TABLE "attempt_answers" ADD CONSTRAINT "attempt_answers_question_id_fkey" FOREIGN KEY ("question_id") REFERENCES "exam_questions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "deck_session_items" DROP CONSTRAINT "deck_session_items_deck_question_id_fkey";
ALTER TABLE "deck_session_items" ADD CONSTRAINT "deck_session_items_deck_question_id_fkey" FOREIGN KEY ("deck_question_id") REFERENCES "study_deck_questions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
