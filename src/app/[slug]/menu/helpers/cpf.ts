export const removeCpfPunctuation = (cpf: string) => cpf.replace(/\D/g, "");

// Validação oficial do CPF pelos dígitos verificadores.
export const isValidCpf = (value: string): boolean => {
  const cpf = removeCpfPunctuation(value);
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

  const digit = (length: number) => {
    let sum = 0;
    for (let i = 0; i < length; i++) {
      sum += Number(cpf[i]) * (length + 1 - i);
    }
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };

  return digit(9) === Number(cpf[9]) && digit(10) === Number(cpf[10]);
};

// Mostra só o começo e o fim do CPF (ex.: 123.***.***-09).
export const maskCpf = (value: string) => {
  const cpf = removeCpfPunctuation(value);
  return `${cpf.slice(0, 3)}.***.***-${cpf.slice(9)}`;
};
