"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolvers = void 0;
const auth_resolver_1 = require("./auth.resolver");
const category_resolver_1 = require("./category.resolver");
const transaction_resolver_1 = require("./transaction.resolver");
exports.resolvers = {
    Query: {
        ...auth_resolver_1.authResolvers.Query,
        ...category_resolver_1.categoryResolvers.Query,
        ...transaction_resolver_1.transactionResolvers.Query,
    },
    Mutation: {
        ...auth_resolver_1.authResolvers.Mutation,
        ...category_resolver_1.categoryResolvers.Mutation,
        ...transaction_resolver_1.transactionResolvers.Mutation,
    },
};
