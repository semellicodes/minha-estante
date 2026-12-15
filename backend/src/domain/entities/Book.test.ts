import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ValidationError } from '../errors/DomainError';
import { Book } from './Book';

const BASE = {
  id: 'book-1',
  userId: 'user-1',
  isbn: '978-85-359-0277-2',
  title: '  Dom Casmurro  ',
  author: 'Machado de Assis',
  totalPages: 256,
};

test('normaliza isbn e remove espacos dos textos', () => {
  const state = Book.create(BASE).toState();
  assert.equal(state.isbn, '9788535902772');
  assert.equal(state.title, 'Dom Casmurro');
  assert.equal(state.status, 'want_to_read');
});

test('marcar como lido completa as paginas', () => {
  const state = Book.create(BASE).withChanges({ status: 'read' }).toState();
  assert.equal(state.pagesRead, 256);
});

test('completar as paginas marca como lido', () => {
  const state = Book.create(BASE).withChanges({ pagesRead: 256 }).toState();
  assert.equal(state.status, 'read');
});

test('comecar a ler sai de quero ler', () => {
  const state = Book.create(BASE).withChanges({ pagesRead: 10 }).toState();
  assert.equal(state.status, 'reading');
});

test('voltar o status para lendo nao e desfeito pelo progresso cheio', () => {
  const read = Book.create(BASE).withChanges({ status: 'read' });
  assert.equal(read.withChanges({ status: 'reading' }).toState().status, 'reading');
});

test('recusa progresso maior que o total de paginas', () => {
  assert.throws(() => Book.create(BASE).withChanges({ pagesRead: 300 }), ValidationError);
});

test('recusa nota fora de 1 a 5', () => {
  assert.throws(() => Book.create(BASE).withChanges({ rating: 6 }), ValidationError);
});

test('recusa isbn com tamanho invalido', () => {
  assert.throws(() => Book.create({ ...BASE, isbn: '12345' }), ValidationError);
});
