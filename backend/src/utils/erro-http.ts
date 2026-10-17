// Autor: Guilherme Lange Dallora — erros de negócio tratados pelo middleware JSON.
export class ErroHttp extends Error {
  constructor(public readonly status: number, mensagem: string) {
    super(mensagem);
  }
}
