import transactionsService from './transactions.service.js';

export const createTransaction = async (req, res, next) => {
  try {
    const transaction = await transactionsService.createTransaction(req.user.id, req.body);
    res.status(201).json({ success: true, data: transaction });
  } catch (error) {
    next(error);
  }
};

export const getAllTransactions = async (req, res, next) => {
  try {
    const result = await transactionsService.getAllTransactions(req.query);
    res.status(200).json({ success: true, ...result });
  } catch (error) {
    next(error);
  }
};

export const getTransactionById = async (req, res, next) => {
  try {
    const transaction = await transactionsService.getTransactionById(req.params.id);
    res.status(200).json({ success: true, data: transaction });
  } catch (error) {
    next(error);
  }
};

export const updateTransaction = async (req, res, next) => {
  try {
    const updatedTransaction = await transactionsService.updateTransaction(req.params.id, req.body);
    res.status(200).json({ success: true, data: updatedTransaction });
  } catch (error) {
    next(error);
  }
};

export const deleteTransaction = async (req, res, next) => {
  try {
    await transactionsService.deleteTransaction(req.params.id);
    res.status(200).json({ success: true, data: { message: 'Transaction deleted successfully' } });
  } catch (error) {
    next(error);
  }
};
