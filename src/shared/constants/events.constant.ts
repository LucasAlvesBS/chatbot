export const CONSULTATION_SUMMARY = (userName: string) => {
  return `Consulta - ${userName}`;
};

export const CONSULTATION_DESCRIPTION = (
  phoneNumber: string,
  dateOfBirth: string,
  address: string,
) => {
  return [
    `Contato: ${phoneNumber}`,
    `Data de nascimento: ${dateOfBirth}`,
    `Endereço: ${address}`,
  ].join('\n\n');
};
