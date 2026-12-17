export type SurveyCategoryType =
  | 'የሶፍትዌር ፍላጎት ዳሰሳ'
  | 'የስልጠና ፍላጎት ዳሰሳ'
  | 'የዕርካታ ዳሰሳ'
  | 'ሌላ ዳሰሳ';

export type SurveyQuestionType = 'likert_1_5' | 'multiple_choice' | 'text';

export interface SurveyQuestion {
  id: string;
  code: string;
  title: string;
  description?: string;
  questionType: SurveyQuestionType;
  options?: string[];
  targetScore?: number; // default 5.0 for likert_1_5
  isRequired?: boolean;
}

export interface SurveyForm {
  id: string;
  title: string;
  description: string;
  surveyType: SurveyCategoryType;
  dateCreated: string;
  isActive: boolean;
  questions: SurveyQuestion[];
}

export interface SurveySubmission {
  id: string;
  surveyId: string;
  respondentName: string;
  roleLevel: string;
  woredaId: string;
  woredaName: string;
  ratings: Record<string, number>; // questionId -> 1..5
  choices: Record<string, string>; // questionId -> selected option
  textAnswers: Record<string, string>; // questionId -> text
  qualitativeFeedback?: string;
  submittedAt: string;
}
