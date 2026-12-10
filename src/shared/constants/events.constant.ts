export const CONSULTATION_SUMMARY = (userName: string) => {
  return `Consulta - ${userName}`;
};

export const CONSULTATION_DESCRIPTION = (phoneNumber: string) => {
  return [
    `Contato: ${phoneNumber}`,
    `Data de nascimento: ''`,
    `Endereço: ''`,
  ].join('\n\n');
};
