export type User = {
  id: string;
  name: string;
  email: string;
};

export type AuthPayload = {
  token: string;
  user: User;
};

export type Category = {
  id: string;
  title: string;
  description?: string | null;
  iconName: string;
  color: string;
};

export interface CategoryInput {
  title: string;
  description: string;
  iconName: string;
  color: string;
}

export type Transaction = {
  id: string;
  type: "INCOME" | "EXPENSE";
  description: string;
  date: string;
  value: number;
  createdAt: string;
  category: Category;
};

export type RegisterMutationData = {
  register: AuthPayload;
};

export type RegisterMutationVariables = {
  input: {
    name: string;
    email: string;
    password: string;
  };
};

export type LoginMutationData = {
  login: AuthPayload;
};

export type LoginMutationVariables = {
  input: {
    email: string;
    password: string;
  };
};

export type CategoriesQueryData = {
  categories: Category[];
};

export type TransactionsQueryData = {
  transactions: Transaction[];
};

export type CreateCategoryMutationData = {
  createCategory: Category;
};

export type CreateCategoryMutationVariables = {
  input: {
    title: string;
    description?: string | null;
    iconName: string;
    color: string;
  };
};

export type DeleteCategoryMutationData = {
  deleteCategory: boolean;
};

export type DeleteCategoryMutationVariables = {
  id: string;
};

export type CreateTransactionMutationData = {
  createTransaction: Transaction;
};

export type CreateTransactionMutationVariables = {
  input: {
    type: "INCOME" | "EXPENSE";
    description: string;
    date: string;
    value: number;
    categoryId: string;
  };
};

export type UpdateTransactionMutationData = {
  updateTransaction: Transaction;
};

export type DeleteTransactionMutationData = {
  deleteTransaction: boolean;
};

export type DeleteTransactionMutationVariables = {
  id: string;
};

export type UpdateUserMutationData = {
  updateUser: User;
};

export type UpdateUserMutationVariables = {
  input: {
    name: string;
  };
};

export type UpdateCategoryMutationData = {
  updateCategory: Category;
};

export type UpdateCategoryMutationVariables = {
  id: string;
  input: {
    title?: string;
    description?: string | null;
    iconName?: string;
    color?: string;
  };
};

export type UpdateTransactionMutationVariables = {
  id: string;
  input: {
    type?: "INCOME" | "EXPENSE";
    description?: string;
    date?: string;
    value?: number;
    categoryId?: string;
  };
};
