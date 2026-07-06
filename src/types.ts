export interface ProposalConfig {
  recipientName: string;
  senderName: string;
  /** Вопросы показываются по очереди, "Да" ведёт к следующему */
  questions: string[];
  intro: string;
  date: string;
  time?: string;
  place: string;
  message: string;
  yesText: string;
  noText: string;
}

export const defaultConfig: ProposalConfig = {
  recipientName: "",
  senderName: "",
  questions: ["Пойдёшь со мной на свидание?"],
  intro: "У меня есть один вопрос, который я давно хотел(а) задать...",
  date: "",
  time: "",
  place: "",
  message: "",
  yesText: "Да",
  noText: "Нет",
};